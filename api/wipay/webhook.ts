import { createHmac, timingSafeEqual } from "node:crypto";

export default {
  async fetch(request: Request) {
    if (request.method !== "POST") {
      return new Response(null, { status: 405, headers: { Allow: "POST" } });
    }
    const secret = process.env.WIPAY_WEBHOOK_SECRET?.trim();
    if (!secret) return Response.json({ error: "Webhook unavailable" }, { status: 503 });

    const timestamp = request.headers.get("X-WiPay-Webhook-Timestamp") ?? "";
    const signature = request.headers.get("X-WiPay-Webhook-Signature") ?? "";
    const unauthorized = () => new Response(null, { status: 401 });
    if (
      !/^\d+$/.test(timestamp) ||
      Math.abs(Date.now() / 1000 - Number(timestamp)) > 300 ||
      !/^sha256=[a-fA-F0-9]{64}$/.test(signature)
    ) return unauthorized();

    const raw = Buffer.from(await request.arrayBuffer());
    const expected = createHmac("sha256", secret)
      .update(timestamp + ".")
      .update(raw)
      .digest();
    if (!timingSafeEqual(expected, Buffer.from(signature.slice(7), "hex"))) {
      return unauthorized();
    }

    let event;
    try {
      event = JSON.parse(raw.toString("utf8"));
    } catch {
      return new Response(null, { status: 400 });
    }
    if (
      event?.api_family !== "payments_api" ||
      !event.id || event.id !== request.headers.get("X-WiPay-Webhook-Id") ||
      !event.event || event.event !== request.headers.get("X-WiPay-Webhook-Event")
    ) return new Response(null, { status: 400 });

    if (event.event === "webhook.test") {
      return Response.json({ received: true, id: event.id });
    }
    // Keep real deliveries eligible for retries until durable payment storage is wired in.
    return Response.json({ error: "Payment processing unavailable" }, { status: 503 });
  },
};
