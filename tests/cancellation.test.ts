import { test } from "node:test";
import assert from "node:assert/strict";
import { transition, command } from "../cancel.ts";
import { renderMail } from "../mail.ts";
import type { Booking } from "../src/bookings.ts";
const p = {
  transaction: "A",
  state: "paid" as const,
  deposit: 60,
  balance: 140,
  captured: true,
  currency: "USD" as const,
  updated: new Date().toISOString(),
  event: "payment.success",
};
const b = {
  id: crypto.randomUUID(),
  version: 1,
  status: "Confirmed",
  amount: 200,
  date: "2099-12-18",
  notes: "PT-1234\nGuests",
  name: "Example",
  phone: "12345678",
  email: "test@example.org",
  created_at: p.updated,
  adults: 2,
  pickup: "Hotel",
  service: "dunns-river-falls",
  payment: p,
} as Booking;
function change(row: Booking, action: string, fields: object = {}) {
  const patch = transition(
    row,
    command.parse({
      id: b.id,
      version: row.version,
      cancellation: action,
      ack: true,
      message: "Plans changed",
      note: "private memo",
      ...fields,
    }),
    "actor",
    action !== "request",
  );
  assert.ok(patch);
  return { ...row, ...patch } as Booking;
}
test("deposit refund has a separate decision, manual processing, failure, retry and terminal record", () => {
  const requested = change(b, "request");
  assert.equal(requested.status, "Confirmed");
  assert.equal(requested.cancellation?.amount, 30);
  assert.throws(() => change(requested, "request"));
  assert.throws(() => change(requested, "approve", { version: 1 }));
  assert.throws(() => change(requested, "approve", { amount: 200 }));
  const approved = change(requested, "approve");
  assert.equal(approved.status, "Cancelled");
  assert.throws(() => change(approved, "record", { reference: "TEST" }));
  const failed = change(change(approved, "process"), "fail");
  const processing = change(failed, "process");
  assert.throws(() => change(processing, "record"));
  const complete = change(processing, "record", { reference: "manual-ref" });
  assert.equal(complete.payment, p);
  assert.equal(complete.cancellation_log?.length, 6);
  assert.throws(() => change(complete, "record", { reference: "manual-ref" }));
  assert.throws(() => change(complete, "company"));
  for (const kind of ["cancel_guest", "cancel_admin"] as const) {
    const email = renderMail({
      id: "test",
      kind,
      booking: complete,
      cancellation: complete.cancellation!,
      contact: null,
      attempts: 0,
    });
    assert.match(email.text, /Refunded/);
    assert.match(email.html, /USD 30.00/);
    assert.doesNotMatch(
      email.html,
      /private memo|manual-ref|Pay in full or pay/,
    );
  }
});
test("declines preserve the booking, company cancellations refund all payments", () => {
  const declined = change(change(b, "request"), "decline");
  assert.equal(declined.status, b.status);
  assert.equal(change(declined, "company").cancellation?.amount, 60);
  assert.equal(
    change({ ...b, payment: null }, "company").cancellation?.state,
    "No refund due",
  );
  assert.throws(() => change({ ...b, status: "Completed" }, "request"));
  for (const payment of [
    { ...p, phase: "full" as const, deposit: 200, balance: 0 },
    { ...p, settlement: { ...p, amount: 140 } },
  ]) {
    const row = { ...b, payment };
    assert.equal(
      change(change(row, "request"), "approve").cancellation?.amount,
      170,
    );
    assert.equal(change(row, "company").cancellation?.amount, 200);
  }
});
test("uncertain payments require documented reconciliation", () => {
  const review = change(
    { ...b, payment: { ...p, state: "review" } },
    "company",
  );
  assert.equal(review.cancellation?.state, "Manual review");
  assert.throws(() => change(review, "process"));
  assert.throws(() => change(review, "verify", { verified: "none" }));
  assert.equal(
    change(review, "verify", { verified: "initial" }).cancellation?.amount,
    60,
  );
});
