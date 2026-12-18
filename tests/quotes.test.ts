import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { checkout, paymentToken } from "../wipay.ts";
import { proposal, quoteTotal, quoteLabel } from "../src/quotes.ts";
import { received } from "../src/deposit.ts";
const draft = {
  date: "2099-10-01",
  adults: 2,
  children: 0,
  pickup: "Lobby",
  hours: 48,
  items: [
    { label: "Pickup", amount: 100.45 },
    { label: "Tour", amount: 109.55 },
  ],
  discount: 10,
  included: "Tickets",
  excluded: "Lunch",
  message: "Welcome",
};
test("quote uses item cents and a single discount", () => {
  assert.equal(quoteTotal(proposal.parse(draft)), 200);
  assert.equal(proposal.safeParse({ ...draft, discount: -1 }).success, false);
  assert.equal(proposal.safeParse({ ...draft, items: [] }).success, false);
  assert.equal(
    quoteLabel({
      ...draft,
      id: randomUUID(),
      state: "sent",
      expires: "2020-01-01",
    }),
    "Expired",
  );
});
test("customer quote decisions and the two independent payments", async (t) => {
  const before = process.env;
  t.after(() => {
    process.env = before;
  });
  process.env = {
    ...before,
    VERCEL_ENV: "production",
    WIPAY_ENVIRONMENT: "live",
    WIPAY_ACCOUNT_NUMBER: "8719354791",
    WIPAY_API_KEY: "mock",
    WIPAY_WEBHOOK_SECRET: "mock",
    SUPABASE_URL: "https://example.org",
    SUPABASE_SECRET_KEY: "secret",
  };
  const id = randomUUID(),
    quoteId = randomUUID(),
    token = paymentToken(id, "secret");
  const booking = {
    status: "Quoted",
    date: draft.date,
    version: 3,
    amount: 200,
    email: "guest@example.org",
    quote: { ...draft, id: quoteId, state: "sent", expires: "2099-09-10" },
  };
  const calls: string[] = [];
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    const body = init.body && JSON.parse(String(init.body));
    if (url.includes("prezzi_bookings?")) {
      if (body) Object.assign(booking, body);
      return Response.json([booking]);
    }
    if (url.includes("prezzi_orders")) return Response.json(body ? [body] : []);
    if (url === "https://jm.wipayfinancial.com/plugins/payments/request") {
      calls.push(body.total);
      return Response.json({
        url: "https://jm.wipayfinancial.com/checkout/payment",
        transaction_id: "TX" + calls.length,
      });
    }
    throw Error("Unexpected request");
  });
  const act = async (params: object) =>
    (
      await checkout(
        new Request("https://example.org", {
          method: "POST",
          body: JSON.stringify({
            id,
            token,
            quoteId,
            currency: "JMD",
            action: "pay",
            expected: 9480,
            ...params,
          }),
        }),
      )
    ).status;
  assert.equal(await act({}), 409);
  assert.equal(await act({ action: "accept", quoteId: randomUUID() }), 409);
  booking.quote.expires = "2020-01-01";
  assert.equal(await act({ action: "accept" }), 409);
  booking.quote.expires = "2099-09-10";
  assert.equal(await act({ action: "changes", note: "Change pickup" }), 200);
  assert.equal(booking.status, "Contacted");
  assert.equal(await act({ action: "accept" }), 409);
  booking.status = "Quoted";
  booking.quote.state = "sent";
  assert.equal(await act({ action: "decline" }), 200);
  assert.equal(booking.status, "Cancelled");
  booking.status = "Quoted";
  booking.quote.state = "sent";
  assert.equal(await act({ action: "accept" }), 200);
  assert.equal(await act({ phase: "balance", expected: 22120 }), 409);
  assert.equal(await act({}), 200);
  booking.status = "Confirmed";
  const payment = {
    state: "paid",
    deposit: 9480,
    balance: 22120,
    currency: "JMD",
    captured: true,
    transaction: "TX1",
    event: "payment.success",
    updated: "2027-01-01",
  } as const;
  Object.assign(booking, { payment });
  assert.equal(await act({}), 409);
  assert.equal(await act({ phase: "balance", expected: 1 }), 409);
  assert.equal(await act({ phase: "balance", expected: 22120 }), 200);
  const full = {
    ...payment,
    settlement: {
      state: "paid" as const,
      transaction: "TX2",
      amount: 22120,
      updated: "2027-01-02",
      event: "payment.success",
    },
  };
  Object.assign(booking, { payment: full });
  assert.equal(await act({ phase: "balance", expected: 22120 }), 409);
  assert.equal(received(full), 31600);
  const upfront = {
    ...payment,
    phase: "full" as const,
    deposit: 31600,
    balance: 0,
  };
  Object.assign(booking, { payment: upfront });
  assert.equal(received(upfront), 31600);
  assert.equal(await act({ phase: "balance", expected: 22120 }), 409);
  assert.equal(await act({ phase: "full", expected: 31600 }), 409);
  assert.deepEqual(calls, ["9480.00", "22120.00"]);
});
