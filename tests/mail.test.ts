import { test } from "node:test";
import assert from "node:assert/strict";
import { deliver, renderMail } from "../mail.ts";
import { inquiry, type Booking } from "../src/bookings.ts";

const booking: Booking = {
  ...inquiry.parse({
    id: crypto.randomUUID(),
    reference: "PT-1248",
    date: "2027-01-28",
    tourId: "dunns-river-falls",
    guestName: "Guest",
    guestEmail: "guest@example.org",
    guestPhone: "12345678",
    pickupHub: "Montego Bay",
    adults: 2,
    children: 0,
  }),
  status: "New",
  created_at: "2026-12-17",
  internal: "sensitive memo",
  version: 1,
};
const job = {
  id: crypto.randomUUID(),
  attempts: 0,
  kind: "receipt" as const,
  booking,
  contact: null,
};
test("customer receipts and confirmations are distinct and private", () => {
  const receipt = renderMail(job);
  assert.match(receipt.text, /pending confirmation/);
  assert.doesNotMatch(receipt.html, /sensitive memo|\/admin/);
  assert.match(
    renderMail({ ...job, kind: "confirmed" }).subject,
    /trip is confirmed/,
  );
  assert.match(renderMail({ ...job, kind: "booking" }).html, /\/admin/);
  const contact = renderMail({
    ...job,
    kind: "message",
    booking: null,
    contact: {
      name: "Example",
      email: "someone@example.org",
      phone: "",
      message: "<img src=x>",
    },
  });
  assert.match(contact.html, /&lt;img src=x&gt;/);
});
test("only claimed jobs send, routing is separate and retries reuse provider keys", async (t) => {
  const sent: string[] = [];
  let marked = 0;
  t.mock.method(globalThis, "fetch", async (url: string, opts: RequestInit) => {
    if (url.includes("api.resend.com")) {
      const body = JSON.parse(String(opts.body));
      sent.push(body.to[0]);
      assert.equal(
        (opts.headers as Record<string, string>)["Idempotency-Key"],
        "prezzi/" + (sent.length === 1 ? job.id : "second"),
      );
      return Response.json({ id: "ok" });
    }
    if (opts.method === "GET")
      return Response.json([
        job,
        { ...job, id: "second", kind: "booking" },
        { ...job, id: "locked" },
      ]);
    if (url.includes("locked")) return Response.json([]);
    if (JSON.parse(String(opts.body)).sent_at) marked++;
    return Response.json([{}]);
  });
  await deliver({
    VERCEL_ENV: "production",
    EMAIL_FROM: "trips@example.org",
    ADMIN_NOTIFICATION_EMAIL: "team@example.org",
    SUPABASE_SECRET_KEY: "test",
    SUPABASE_URL: "https://db.example.org",
    RESEND_API_KEY: "test",
  });
  assert.deepEqual(sent, ["guest@example.org", "team@example.org"]);
  assert.equal(marked, 2);
});

test("USD display preference still produces a JMD deposit notice", () => {
  const receipt = renderMail({
    ...job,
    booking: { ...booking, trip_details: { ...booking.trip_details, preferredCurrency: "USD" } },
  });
  assert.match(receipt.text, /JMD only/);
  assert.match(receipt.text, /JMD 9480\.00/);
  assert.doesNotMatch(receipt.text, /Preferred payment currency/);
});
