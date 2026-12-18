import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { today } from "./src/bookings.ts";
import {
  checkoutCurrency,
  splitDeposit,
  USD_TO_JMD_RATE,
} from "./src/deposit.ts";

const site = "https://prezzitours.maxdef.site";
const gateway = "https://jm.wipayfinancial.com";
const answer = (body: object, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export function paymentToken(id: string, secret: string) {
  return createHmac("sha256", secret)
    .update("prezzi:deposit:" + id)
    .digest("hex");
}

export async function db(path: string, method = "GET", body?: object) {
  const r = await fetch(process.env.SUPABASE_URL + "/rest/v1/" + path, {
    method,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: {
      apikey: process.env.SUPABASE_SECRET_KEY!,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: body && JSON.stringify(body),
  });
  if (!r.ok) throw new Error("Payment database unavailable");
  return r.json();
}

const input = z.object({
  id: z.uuid(),
  token: z.string().regex(/^[a-f0-9]{64}$/),
  currency: z.enum(["USD", "JMD"]),
  action: z.enum(["status", "pay", "accept", "changes", "decline"]),
  phase: z.enum(["deposit", "full", "balance"]).default("deposit"),
  quoteId: z.uuid().optional(),
  note: z.string().trim().max(500).optional(),
  expected: z.number().positive().optional(),
});

// Enable only after the merchant account accepts USD checkout requests.
export const usdEnabled = () => process.env.WIPAY_USD_ENABLED === "true";
export function ready() {
  const e = process.env;
  return (
    e.VERCEL_ENV === "production" &&
    e.WIPAY_ENVIRONMENT === "live" &&
    e.WIPAY_ACCOUNT_NUMBER?.trim() === "8719354791" &&
    !!e.WIPAY_API_KEY?.trim() &&
    !!e.WIPAY_WEBHOOK_SECRET?.trim() &&
    !!e.SUPABASE_SECRET_KEY &&
    (e.WIPAY_FEE_STRUCTURE || "merchant_absorb") === "merchant_absorb" &&
    Number(e.USD_TO_JMD_RATE || USD_TO_JMD_RATE) === USD_TO_JMD_RATE &&
    Number(e.BOOKING_DEPOSIT_PERCENT || 30) === 30
  );
}

export async function checkout(request: Request) {
  if (request.method === "GET")
    return answer({ available: ready(), usdEnabled: usdEnabled() });
  if (request.method !== "POST") return answer({}, 405);
  if (!ready())
    return answer(
      {
        error:
          "Online deposits are currently unavailable. Please contact Prezzi Tours.",
      },
      503,
    );
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return answer({}, 400);
  const { id, token, currency, action, expected, phase, quoteId, note } =
    parsed.data;
  if (
    !timingSafeEqual(
      Buffer.from(token),
      Buffer.from(paymentToken(id, process.env.SUPABASE_SECRET_KEY!)),
    )
  )
    return answer({}, 403);
  const problem = (error: string) => answer({ error }, 409);
  if (action === "pay" && currency !== checkoutCurrency && !usdEnabled())
    return problem(
      "Payments are currently in JMD only. Refresh My Bookings to review the JMD amount.",
    );
  try {
    const [b] = await db(
      "prezzi_bookings?id=eq." +
        id +
        "&select=status,cancellation,amount,date,email,payment,version,quote",
    );
    if (!b) return answer({}, 404);
    const p = b.payment;
    const q = b.quote;
    const balanceDue =
      p?.state === "paid" &&
      p.balance > 0 &&
      (!p.settlement || p.settlement.state === "failed");
    const [active] = await db(
      "prezzi_orders?booking_id=eq." + id + "&state=in.(starting,pending)",
    );
    const summary = {
      cancellation:b.cancellation,
      payment: p,
      quote: q,
      version: b.version,
      status: b.status,
      amount: b.amount,
      active: active?.currency,
      activePhase: active?.phase,
      usdEnabled: usdEnabled(),
    };
    if (action === "status") return answer(summary);
    if (b.cancellation && b.cancellation.state!=="Declined") return problem("This booking has a cancellation in progress.");
    if ((q?.id ?? undefined) !== quoteId)
      return problem("Your quote has changed. Refresh My Bookings.");
    if (action !== "pay") {
      if (
        !q ||
        q.state !== "sent" ||
        b.status !== "Quoted" ||
        Date.parse(q.expires) <= Date.now() ||
        b.date < today() ||
        active ||
        (action === "changes" && !note)
      )
        return problem("This quote is closed or needs a change request.");
      const quote = {
        ...q,
        state:
          action === "accept"
            ? "accepted"
            : action === "changes"
              ? "changes"
              : "declined",
        response: note,
        responded: new Date().toISOString(),
      };
      const [updated] = await db(
        "prezzi_bookings?id=eq." + id + "&version=eq." + b.version,
        "PATCH",
        {
          quote,
          version: b.version + 1,
          status:
            action === "changes"
              ? "Contacted"
              : action === "decline"
                ? "Cancelled"
                : "Quoted",
        },
      );
      if (!updated) return problem("Please refresh to see the latest quote.");
      const result = answer({
        ...summary,
        quote,
        version: updated.version,
        status: updated.status,
      });
      result.headers.set("X-Quote-Response", "saved");
      return result;
    }
    if (
      !b.amount ||
      (phase === "balance") !== balanceDue ||
      (q && q.state !== "accepted")
    )
      return problem(
        "Review the latest quote and payment status before paying.",
      );
    if (phase === "balance") {
      if (
        !balanceDue ||
        p.currency !== currency ||
        !["Confirmed", "Completed"].includes(b.status) ||
        !(p.balance > 0)
      )
        return problem("This balance cannot be paid online.");
    } else if (
      !["New", "Contacted", "Quoted"].includes(b.status) ||
      b.date < today() ||
      (p && p.state !== "failed")
    )
      return problem(
        "This trip is no longer available for payment. Check My Bookings.",
      );
    const { deposit, balance } =
      phase === "balance"
        ? { deposit: p.balance, balance: 0 }
        : phase === "full"
          ? {
              deposit:
                (Math.round(b.amount * 100) *
                  (currency === "USD" ? 1 : USD_TO_JMD_RATE)) /
                100,
              balance: 0,
            }
          : splitDeposit(b.amount, currency);
    if (expected !== deposit)
      return problem(
        "Your quote changed. Refresh My Bookings to review the new amount.",
      );
    if (active) {
      if (
        active.state === "pending" &&
        active.phase === phase &&
        active.currency === currency &&
        active.deposit === deposit &&
        active.total_usd === b.amount &&
        active.checkout_url
      )
        return answer({ url: active.checkout_url });
      return problem(
        "A checkout is already in progress. Check your booking before trying again.",
      );
    }
    const oid = randomBytes(8).toString("hex");
    await db("prezzi_orders", "POST", {
      id: oid,
      booking_id: id,
      phase,
      quote_id: q?.id ?? null,
      deposit,
      balance,
      currency,
      total_usd: b.amount,
    });
    const update = (changes: object) =>
      db("prezzi_orders?id=eq." + oid + "&state=eq.starting", "PATCH", changes);
    const { res, url, data } = await hostedCheckout(
      oid,
      currency,
      deposit,
      b.email,
      false,
    );
    if (!res?.ok || !url || url.origin !== gateway || !data.transaction_id) {
      // No checkout link has been shared with the customer.
      await update({ state: "failed" });
      return problem(checkoutError(data?.message, currency, false));
    }
    const rows = await update({
      state: "pending",
      transaction_id: data.transaction_id,
      checkout_url: url.href,
    });
    if (rows.length !== 1)
      return problem("Check My Bookings before continuing.");
    return answer({ url: url.href });
  } catch {
    return answer(
      {
        error:
          "Could not verify the checkout. Refresh My Bookings before trying again.",
      },
      503,
    );
  }
}

export async function recordEvent(event: {
  id: string;
  event: string;
  data: Record<string, unknown>;
}) {
  const d = event.data;
  if (
    !event.event.startsWith("payment.") ||
    !d ||
    !z.uuid().safeParse(event.id).success
  )
    return "retry";
  const test =
    typeof d.order_id === "string" && /^T[0-9a-f]{14}$/.test(d.order_id);
  return db(
    test ? "rpc/prezzi_test_event" : "rpc/prezzi_capture_event",
    "POST",
    {
      ...(!test && {
        credited: /^\d+(\.\d{1,2})?$/.test(String(d.total_credited))
          ? Number(d.total_credited)
          : null,
        credited_code:
          typeof d.currency_credited === "string" ? d.currency_credited : null,
      }),
      eid: event.id,
      kind: event.event,
      oid: d.order_id ?? null,
      txn: d.transaction_id ?? null,
      code: d.currency ?? null,
      paid: /^\d+(\.\d{1,2})?$/.test(String(d.total)) ? Number(d.total) : null,
    },
  );
}

export async function hostedCheckout(
  oid: string,
  currency: "USD" | "JMD",
  amount: number,
  email: string,
  admin: boolean,
) {
  if (currency !== checkoutCurrency && !usdEnabled())
    throw new Error("JMD checkout only");
  const res = await fetch(gateway + "/plugins/payments/request", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(12000),
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      account_number: Number(process.env.WIPAY_ACCOUNT_NUMBER),
      country_code: "JM",
      currency,
      environment: "live",
      fee_structure: "merchant_absorb",
      method: "credit_card_co",
      order_id: oid,
      origin: "PrezziTours",
      response_url:
        site + (admin ? "/api/wipay/test-return" : "/api/wipay/return"),
      total: amount.toFixed(2),
      email,
    }),
  }).catch(() => null);
  const data = await res?.json().catch(() => null);
  const url = URL.canParse(data?.url) ? new URL(data.url) : null;
  return { res, url, data };
}

// Never forward arbitrary provider messages, which can contain submitted data.
export function checkoutError(
  message: unknown,
  currency: "USD" | "JMD",
  admin: boolean,
) {
  const reason = typeof message === "string" ? message.trim() : "";
  const alternative = currency === "USD" ? " Select JMD to try again." : "";
  if (
    new RegExp("^Incomplete " + currency + " banking details[.]?$", "i").test(
      reason,
    )
  ) {
    return admin
      ? `WiPay reports incomplete ${currency} banking details for the merchant. Complete them in WiPay.${alternative}`
      : `${currency} checkout is currently unavailable. Contact Prezzi Tours for help.${alternative}`;
  }
  if (/\be-?mail\b/i.test(reason)) {
    return "WiPay rejected the payer email. Check the address and use one different from the merchant email.";
  }
  return "WiPay could not open checkout. Please try again later or contact Prezzi Tours.";
}
