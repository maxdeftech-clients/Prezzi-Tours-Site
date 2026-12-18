import test from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import webhook from "../api/wipay/webhook.ts";

test("WiPay authenticates original bytes and only acknowledges signed test events", async t => {
  const original = process.env.WIPAY_WEBHOOK_SECRET;
  t.after(() => {
    if (original === undefined) delete process.env.WIPAY_WEBHOOK_SECRET;
    else process.env.WIPAY_WEBHOOK_SECRET = original;
  });
  const secret = randomUUID();
  const id = randomUUID();
  const send = async (event = "webhook.test", age = 0, suffix = "") => {
    const timestamp = String(Math.floor(Date.now()/1000) - age);
    const body = JSON.stringify({ id, event, api_family: "payments_api" }, null, 2);
    const digest = createHmac("sha256", secret).update(timestamp + "." + body).digest("hex");
    const response = await webhook.fetch(new Request("https://example.org/api/wipay/webhook", {
      method: "POST", body: body + suffix, headers: {
        "X-WiPay-Webhook-Timestamp": timestamp,
        "X-WiPay-Webhook-Id": id,
        "X-WiPay-Webhook-Event": event,
        "X-WiPay-Webhook-Signature": "sha256=" + digest,
      },
    }));
    return response.status;
  };
  delete process.env.WIPAY_WEBHOOK_SECRET;
  assert.equal(await send(), 503);
  process.env.WIPAY_WEBHOOK_SECRET = secret;
  assert.equal(await send(), 200);
  assert.equal(await send(undefined, 0, " "), 401);
  assert.equal(await send(undefined, 360), 401);
  assert.equal(await send("payment.success"), 503);
});
