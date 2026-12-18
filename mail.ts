import {
  paymentPrice,
  USD_TO_JMD_RATE,
  depositLines,
  customerRefundEstimate,
  refundTerms,
} from "./src/deposit.ts";
import { createClerkClient } from "@clerk/backend";
import { customerTrip } from "./customerTrip.ts";
import { money, type Booking } from "./src/bookings.ts";

type Contact = { name: string; email: string; phone: string; message: string };
import {
  descriptions,
  refundLabel,
  type Cancellation,
} from "./src/cancellation.ts";
type Job = {
  cancellation?: Cancellation;
  id: string;
  quote_id?: string;
  kind:
    | "cancel_guest"
    | "cancel_admin"
    | "quote"
    | "response"
    | "balance"
    | "receipt"
    | "confirmed"
    | "booking"
    | "message";
  attempts: number;
  booking: Booking | null;
  contact: Contact | null;
};
const site = "https://prezzitours.maxdef.site";
const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export function renderMail(job: Job) {
  const { kind, booking: b, contact } = job;
  const c = job.cancellation;
  const admin =
    kind === "cancel_admin" ||
    kind === "response" ||
    kind === "booking" ||
    kind === "message";
  const trip = b ? customerTrip(b) : null;
  const ref = trip?.reference ?? "";
  const quote = b?.quote;
  const title = c
    ? "Cancellation · " + c.state
    : kind === "quote"
      ? "Your personalized quote is ready"
      : kind === "balance"
        ? "Your trip is paid in full"
        : kind === "response"
          ? "Guest response · " + quote?.state
          : contact
            ? "New contact message"
            : admin
              ? "New booking request"
              : kind === "confirmed"
                ? "Your trip is confirmed"
                : b?.amount === null
                  ? "Quote request received"
                  : "Booking request received";
  const subject = "Prezzi Tours | " + title + (ref ? " · " + ref : "");
  const intro = c
    ? descriptions[c.state]
    : kind === "quote"
      ? "Review your quote in My Bookings. On another device, sign in with the email used for your booking. Accept and pay in full or pay a 30% deposit to confirm."
      : kind === "balance"
        ? "Thank you. We received the remaining balance for your trip."
        : admin
          ? "Open the admin portal to follow up with this guest."
          : kind === "confirmed"
            ? "We look forward to welcoming you to Jamaica. Keep your reference handy for pickup."
            : "Thanks for choosing Prezzi Tours. We’ll follow up about availability, pricing and pickup. Your trip is pending confirmation.";
  const rows: string[][] = [];
  if (admin) {
    const guest = (contact ?? b)!;
    rows.push(
      ["Guest", guest.name],
      ["Email", guest.email],
      ["Phone", guest.phone || "Not provided"],
    );
  }
  if (contact) rows.push(["Message", contact.message]);
  if (trip && b) {
    const tour = "tourTitle" in trip;
    const count = tour
      ? trip.adults + trip.children + (trip.underFiveCount ?? 0)
      : trip.passengers;
    rows.push(
      ["Reference", ref],
      ["Experience", tour ? trip.tourTitle : trip.stops.join(", ")],
      [
        "Trip date",
        new Date(trip.date + "T12:00:00Z").toLocaleDateString("en-US", {
          dateStyle: "long",
          timeZone: "America/Jamaica",
        }),
      ],
      ["Guests", String(count)],
      ["Pickup", trip.pickupHub],
      [
        kind === "confirmed" || c ? "Trip total (USD)" : "Estimate (USD)",
        money(b.amount),
      ],
    );
    if (c) {
      rows.push(
        ["Initiated by", c.source],
        ["Reason", c.reason],
        [
          c.state === "Requested" ? "Estimated refund" : "Refund",
          c.state === "Declined" ? "Not approved" : refundLabel(c),
        ],
        ["Updated", new Date(c.updated).toUTCString()],
      );
      if (c.message) rows.push(["Update", c.message]);
      if (admin)
        rows.push([
          "Processing",
          "Manual only. Verify the transaction history before issuing a refund.",
        ]);
    } else {
      if (b.amount !== null) {
        const total =
          b.payment?.currency === "JMD"
            ? b.payment.deposit + b.payment.balance
            : b.amount * USD_TO_JMD_RATE;
        rows.push(["Trip total (JMD)", paymentPrice(total, "JMD")]);
      }
      if (quote && (kind === "quote" || kind === "response")) {
        for (const item of quote.items)
          rows.push(["Item", item.label + " · USD " + item.amount.toFixed(2)]);
        if (quote.discount) rows.push(["Discount", money(quote.discount)]);
        for (const [key, val] of [
          ["Included", quote.included],
          ["Excluded", quote.excluded],
          ["Message", quote.message],
          ["Guest response", quote.response ?? ""],
        ])
          if (val) rows.push([key, val]);
        rows.push(["Quote expires", new Date(quote.expires).toUTCString()]);
      }
      if (b.payment?.state === "paid") {
        const p = b.payment;
        rows.push(
          [
            p.phase === "full" ? "Full payment received" : "Deposit received",
            p.currency + " " + p.deposit.toFixed(2),
          ],
          [
            p.phase === "full" ? "Outstanding" : "Balance after deposit",
            p.currency + " " + p.balance.toFixed(2),
          ],
          ["WiPay transaction", p.transaction],
        );
        if (p.settlement?.state === "paid")
          rows.push(
            [
              "Final payment",
              p.currency + " " + p.settlement.amount.toFixed(2),
            ],
            ["Balance transaction", p.settlement.transaction],
            ["Outstanding", p.currency + " 0.00"],
          );
      } else if (!b.payment) {
        rows.push(
          [
            "Payment currency",
            process.env.WIPAY_USD_ENABLED === "true"
              ? "USD or JMD"
              : "JMD only",
          ],
          [
            "Payment options",
            "Pay in full or pay 30% now and 70% later in My Bookings.",
          ],
        );
        for (const line of depositLines(
          b.amount,
          (usd) => "JMD " + (usd * USD_TO_JMD_RATE).toFixed(2),
        ))
          rows.push([line.label, line.amount]);
      }
      const estimate = b.payment && customerRefundEstimate(b.payment);
      if (estimate && b.status !== "Completed")
        rows.push(["Estimated refund if the customer cancels", estimate]);
    }
    rows.push(["Cancellations", refundTerms]);
    if (admin && b.destination) rows.push(["Hotel or ship", b.destination]);
  }
  const url = admin ? site + (c ? "/admin?view=refunds" : "/admin") : site + "/?view=bookings";
  const action =
    kind === "quote"
      ? "Review quote"
      : admin
        ? "Open admin portal"
        : "View My Bookings";
  const footer = "Prezzi Tours · Montego Bay, Jamaica · +1 876-216-5284";
  const text = [
    title,
    intro,
    ...rows.map(([key, val]) => key + ": " + val),
    action + " " + url,
    footer,
  ].join("\n\n");
  const html = `<!doctype html><html lang="en"><body style="margin:0;background:#f6f5ef;color:#143d33;font:16px/1.55 Arial,sans-serif"><div style="max-width:560px;margin:auto;padding:26px 12px"><div style="background:white;border:1px solid #dde5df;border-radius:18px;overflow:hidden">
 <div style="text-align:center;padding:20px"><img width="118" alt="Prezzi Tours" src="${site}/assets/prezzi-tours.png"></div>
 <div style="background:#124636;color:white;padding:24px"><div style="font-size:11px;letter-spacing:2px;color:#ffcf88">MONTEGO BAY · JAMAICA</div><h1 style="font:30px Georgia,serif;margin:8px 0">${title}</h1></div>
 <div style="padding:24px"><p style="margin-top:0">${intro}</p>
 <table width="100%" cellspacing="0" style="font:14px/1.5 Arial;color:#153f35;table-layout:fixed">${rows.map(([key, val]) => `<tr><th align="left" valign="top" width="35%" style="padding:10px 0;border-top:1px solid #e5eae6">${key}</th><td style="padding:10px 0;border-top:1px solid #e5eae6;word-break:break-word;white-space:pre-wrap">${escape(val)}</td></tr>`).join("")}</table>
 <p><a href="${url}" style="display:inline-block;background:#124636;border-radius:9px;padding:12px 18px;color:white;text-decoration:none">${action}</a></p>
 <div style="font-size:13px"><a style="color:#124636" href="https://wa.me/18762165284">WhatsApp business</a> · <a style="color:#124636" href="https://wa.me/18767901243">Dispatch</a></div></div></div><p style="text-align:center;font-size:12px">${footer}</p></div></body></html>`;
  return { subject, html, text };
}

export async function deliver(env: NodeJS.ProcessEnv) {
  const {
    RESEND_API_KEY: key,
    EMAIL_FROM: from,
    SUPABASE_SECRET_KEY: apikey,
    SUPABASE_URL,
    CLERK_SECRET_KEY: secretKey,
    ADMIN_CLERK_ID,
  } = env;
  if (
    !key ||
    !from ||
    !apikey ||
    !SUPABASE_URL ||
    env.VERCEL_ENV !== "production"
  )
    return;
  const base = SUPABASE_URL + "/rest/v1/prezzi_mail";
  async function db(path: string, body?: object) {
    const res = await fetch(base + path, {
      method: body ? "PATCH" : "GET",
      headers: {
        apikey: apikey!,
        Prefer: "return=representation",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw Error();
    return res.json();
  }
  try {
    const now = Date.now();
    const jobs: Job[] = await db(
      "?select=id,kind,cancellation,attempts,quote_id,booking:prezzi_bookings(*),contact:prezzi_messages(*)&sent_at=is.null&attempts=lt.6&retry_at=lte." +
        new Date(now).toISOString() +
        "&created_at=gt." +
        new Date(now - 23 * 3600000).toISOString() +
        "&order=created_at.asc&limit=4",
    );
    let inbox = env.ADMIN_NOTIFICATION_EMAIL;
    for (const job of jobs) {
      const path = "?id=eq." + job.id;
      try {
        const claimed = await db(
          path + "&sent_at=is.null&attempts=eq." + job.attempts,
          {
            attempts: job.attempts + 1,
            retry_at: new Date(
              Date.now() + 60000 * 2 ** job.attempts,
            ).toISOString(),
          },
        );
        if (!claimed.length) continue;
        const admin = [
          "message",
          "booking",
          "response",
          "cancel_admin",
        ].includes(job.kind);
        if (
          (job.quote_id && job.quote_id !== job.booking?.quote?.id) ||
          (job.kind === "quote" &&
            (job.booking?.quote?.state !== "sent" ||
              Date.parse(job.booking.quote.expires) <= Date.now())) ||
          (job.kind === "balance" &&
            job.booking?.payment?.settlement?.state !== "paid") ||
          (!admin &&
            !job.cancellation &&
            (job.booking?.status === "Cancelled" ||
              (job.kind === "confirmed" &&
                job.booking?.status !== "Confirmed") ||
              (job.kind === "receipt" && job.booking?.status !== "New")))
        ) {
          await db(path, { attempts: 6 });
          continue;
        }
        if (admin && !inbox && secretKey && ADMIN_CLERK_ID) {
          const user = await createClerkClient({ secretKey }).users.getUser(
            ADMIN_CLERK_ID,
          );
          const email = user.primaryEmailAddress;
          if (
            !user.banned &&
            !user.locked &&
            email?.verification?.status === "verified"
          )
            inbox = email.emailAddress;
        }
        const guest = (job.contact ?? job.booking)!.email;
        if (admin && !inbox) throw Error();
        const r = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + key,
            "Content-Type": "application/json",
            "Idempotency-Key": "prezzi/" + job.id,
          },
          body: JSON.stringify({
            from: "Prezzi Tours <" + from + ">",
            to: [admin ? inbox : guest],
            reply_to: admin ? guest : from,
            ...renderMail(job),
          }),
          signal: AbortSignal.timeout(6000),
        });
        if (!r.ok) throw Error();
        await db(path, { sent_at: new Date().toISOString() });
      } catch {
        console.error("Prezzi email pending", job.id);
      }
    }
  } catch {
    console.error("Prezzi email queue unavailable");
  }
}
