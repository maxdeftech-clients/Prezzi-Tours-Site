import { checkoutCurrency } from "../../src/deposit.ts";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { bookings } from "../../api.ts";
import { ready, db, hostedCheckout, checkoutError } from "../../wipay.ts";

const reply = (body: object, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const input = z
  .object({
    currency: z.literal(checkoutCurrency),
    phase: z.enum(["deposit", "balance"]),
    email: z.email().max(50),
    expected: z.number().positive(),
  })
  .strict();

// WiPay Jamaica minima verified 18 December 2026 via /wapi/transactions/meta.
// Each 10-cent unit contributes exactly 3 cents to the deposit.
export function testPrice(minimumCents: number) {
  const units = Math.ceil(minimumCents / 3);
  return {
    total: (units * 10) / 100,
    deposit: (units * 3) / 100,
    balance: (units * 7) / 100,
  };
}
const prices = { JMD: testPrice(11470) };
export default {
  async fetch(request: Request) {
    const role = await bookings(
      new Request(new URL("/api/bookings?scope=role", request.url), {
        headers: { Authorization: request.headers.get("authorization") ?? "" },
      }),
      process.env,
    );
    if (!role.ok || !(await role.json()).admin) return reply({}, 403);
    if (!ready()) return reply({ error: "Live checkout unavailable." }, 503);
    try {
      const table = "prezzi_test_charges";
      const rows = await db(table + "?state=neq.failed");
      if (request.method === "GET") {
        return reply({
          prices,
          charges: rows.map(
            ({
              currency,
              amount,
              phase,
              state,
              transaction_id,
            }: Record<string, string>) => ({
              currency,
              amount,
              phase,
              state,
              transaction_id,
            }),
          ),
        });
      }
      if (request.method !== "POST") return reply({}, 405);
      const parsed = input.safeParse(await request.json().catch(() => null));
      if (!parsed.success)
        return reply({ error: "Check the payer email and amount." }, 400);
      const { currency, phase, email, expected } = parsed.data;
      const amount = prices[currency][phase];
      const pair = rows.filter(
        (r: { currency: string }) => r.currency === currency,
      );
      const charge = pair.find((r: { phase: string }) => r.phase === phase);
      if (
        expected !== amount ||
        (phase === "balance" &&
          !pair.some(
            (r: { phase: string; state: string }) =>
              r.phase === "deposit" && r.state === "paid",
          ))
      )
        return reply(
          { error: "Refresh the payment status before continuing." },
          409,
        );
      if (charge) {
        if (
          charge.state === "pending" &&
          charge.amount === amount &&
          charge.checkout_url
        )
          return reply({ url: charge.checkout_url });
        return reply(
          { error: "This payment is already recorded or under review." },
          409,
        );
      }
      const id = "T" + randomBytes(7).toString("hex");
      await db(table, "POST", { id, currency, amount, phase });
      const update = (changes: object) =>
        db(table + "?id=eq." + id + "&state=eq.starting", "PATCH", changes);
      const { res, url, data } = await hostedCheckout(
        id,
        currency,
        amount,
        email,
        true,
      );
      if (
        !res?.ok ||
        url?.origin !== "https://jm.wipayfinancial.com" ||
        !data?.transaction_id
      ) {
        await update({ state: "failed" });
        return reply(
          {
            error: checkoutError(data?.message, currency, true),
          },
          502,
        );
      }
      const saved = await update({
        state: "pending",
        transaction_id: data.transaction_id,
        checkout_url: url.href,
      });
      if (saved.length !== 1)
        return reply({ error: "Refresh the payment status." }, 409);
      return reply({ url: url.href });
    } catch {
      return reply(
        { error: "Unable to verify this payment. Refresh before retrying." },
        503,
      );
    }
  },
};
