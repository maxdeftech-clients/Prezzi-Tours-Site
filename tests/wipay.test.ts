import test from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import webhook from "../api/wipay/webhook.ts";

test("WiPay authenticates original bytes and persists signed payment events before acknowledgement", async (t) => {
  const original = process.env.WIPAY_WEBHOOK_SECRET;
  t.after(() => {
    if (original === undefined) delete process.env.WIPAY_WEBHOOK_SECRET;
    else process.env.WIPAY_WEBHOOK_SECRET = original;
  });
  const secret = randomUUID();
  const id = randomUUID();
  const send = async (event = "webhook.test", age = 0, suffix = "") => {
    const timestamp = String(Math.floor(Date.now() / 1000) - age);
    const body = JSON.stringify(
      {
        id,
        event,
        data: {
          transaction_id: "TX",
          order_id: "abc",
          total: "60.00",
          currency_credited: "JMD",
          total_credited: "9000.50",
          currency: "USD",
        },
        api_family: "payments_api",
      },
      null,
      2,
    );
    const digest = createHmac("sha256", secret)
      .update(timestamp + "." + body)
      .digest("hex");
    const response = await webhook.fetch(
      new Request("https://example.org/api/wipay/webhook", {
        method: "POST",
        body: body + suffix,
        headers: {
          "X-WiPay-Webhook-Timestamp": timestamp,
          "X-WiPay-Webhook-Id": id,
          "X-WiPay-Webhook-Event": event,
          "X-WiPay-Webhook-Signature": "sha256=" + digest,
        },
      }),
    );
    return response.status;
  };
  delete process.env.WIPAY_WEBHOOK_SECRET;
  assert.equal(await send(), 503);
  process.env.WIPAY_WEBHOOK_SECRET = secret;
  assert.equal(await send(), 200);
  assert.equal(await send(undefined, 0, " "), 401);
  assert.equal(await send(undefined, 360), 401);
  t.mock.method(
    globalThis,
    "fetch",
    async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body));
      assert.equal(body.paid, 60);
      assert.equal(body.txn, "TX");
      assert.equal(body.code, "USD");
      assert.equal(body.credited, 9000.5);
      assert.equal(body.credited_code, "JMD");
      return Response.json("duplicate");
    },
  );
  assert.equal(await send("payment.success"), 200);
});

import { checkout, paymentToken } from "../wipay.ts";
import callback from "../api/wipay/return.ts";

test("live checkout uses the stored amount, rejects tampering and resumes the same session", async (t) => {
  const original = process.env;
  t.after(() => {
    process.env = original;
  });
  process.env = {
    ...original,
    VERCEL_ENV: "production",
    WIPAY_ENVIRONMENT: "live",
    WIPAY_USD_ENABLED: "false",
    WIPAY_ACCOUNT_NUMBER: "8719354791",
    WIPAY_API_KEY: "test-only",
    WIPAY_WEBHOOK_SECRET: "mock",
    SUPABASE_URL: "https://example.org",
    SUPABASE_SECRET_KEY: "server-key",
  };
  const id = randomUUID();
  const token = paymentToken(id, "server-key");
  let order: Record<string, unknown> | undefined;
  let calls = 0;
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    const body = init.body && JSON.parse(String(init.body));
    if (url.includes("prezzi_bookings?"))
      return Response.json([
        {
          amount: 200,
          status: "New",
          date: "2099-12-01",
          email: "guest@example.org",
        },
      ]);
    if (url.includes("prezzi_orders")) {
      if (body) order = { ...order, ...body };
      return Response.json(order ? [order] : []);
    }
    assert.equal(url, "https://jm.wipayfinancial.com/plugins/payments/request");
    assert.equal(body.environment, "live");
    assert.equal(body.currency, order?.currency);
    assert.equal(
      body.total,
      calls === 0 ? "9480.00" : calls === 1 ? "31600.00" : "200.00",
    );
    assert.equal(body.order_id, order?.id);
    assert.ok(!String(init.body).includes("server-key"));
    calls++;
    return Response.json({
      url: "https://jm.wipayfinancial.com/checkout/payment?example",
      transaction_id: "TX-1",
    });
  });
  const pay = (
    currency: string,
    expected: number,
    key = token,
    phase = "deposit",
  ) =>
    checkout(
      new Request("https://example.org", {
        method: "POST",
        body: JSON.stringify({
          id,
          token: key,
          currency,
          expected,
          action: "pay",
          amount: 1,
          phase,
        }),
      }),
    );
  assert.equal((await pay("USD", 60, "a".repeat(64))).status, 403);
  assert.equal((await pay("USD", 1)).status, 409);
  assert.equal((await pay("CAD", 60)).status, 400);
  assert.equal((await pay("USD", 60)).status, 409);
  assert.equal((await pay("JMD", 60)).status, 409);
  assert.equal(calls, 0);
  assert.equal((await pay("JMD", 9480)).status, 200);
  assert.equal((await pay("JMD", 9480)).status, 200);
  assert.equal(calls, 1);
  assert.equal((await pay("JMD", 31600, token, "full")).status, 409);
  order = undefined;
  assert.equal((await pay("JMD", 9480, token, "full")).status, 409);
  assert.equal((await pay("JMD", 31600, token, "full")).status, 200);
  assert.equal((await pay("JMD", 31600, token, "full")).status, 200);
  assert.equal((await pay("JMD", 9480)).status, 409);
  assert.equal(calls, 2);
  order = undefined;
  process.env.WIPAY_USD_ENABLED = "true";
  assert.equal((await pay("USD", 200, token, "full")).status, 200);
  assert.equal(calls, 3);
  assert.equal(callback.fetch().status, 303);
});

import adminTest, { testPrice } from "../api/wipay/admin-test.ts";
test("admin test has exact 30/70 amounts above the Jamaican gateway minimums", () => {
  assert.deepEqual(testPrice(74), { total: 2.5, deposit: 0.75, balance: 1.75 });
  assert.deepEqual(testPrice(11470), {
    total: 382.4,
    deposit: 114.72,
    balance: 267.68,
  });
});
test("unauthenticated requests cannot access test payments", async () => {
  for (const method of ["GET", "POST"]) {
    const res = await adminTest.fetch(
      new Request("https://example.org/api/wipay/admin-test", { method }),
    );
    assert.equal(res.status, 403);
  }
});

import { checkoutError } from "../wipay.ts";
test("checkout distinguishes merchant banking errors from payer email errors", () => {
  const reason = "Incomplete USD Banking details.";
  assert.match(checkoutError(reason, "USD", true), /USD banking details.*JMD/);
  const customer = checkoutError(reason, "USD", false);
  assert.match(customer, /USD checkout.*JMD/);
  assert.doesNotMatch(customer, /banking|email/i);
  assert.match(
    checkoutError("Invalid email address", "JMD", true),
    /payer email/,
  );
  assert.doesNotMatch(
    checkoutError("unexpected internal information", "USD", true),
    /internal|email/,
  );
});
