import test from "node:test";
import assert from "node:assert/strict";
import { depositLines, customerRefundEstimate, type Payment } from "../src/deposit.ts";

test("split the trip total in cents without losing the rounding remainder", () => {
  for (const [total, deposit, balance] of [[200,60,140],[75,22.5,52.5],[117,35.1,81.9],[100.05,30.02,70.03]]) {
    assert.deepEqual(depositLines(total, String).map(line => Number(line.amount)), [deposit, balance]);
  }
});

test("unpriced trips never show a zero deposit", () => {
  assert.equal(depositLines(null, String)[0].amount, "After final quote");
});

test("refund estimates use confirmed payments and round to cents", () => {
  const deposit: Payment = {
    state: "paid", currency: "USD", deposit: 60, balance: 140, captured: true,
    transaction: "D", event: "deposit", updated: "2026-12-18",
  };
  const balance = { ...deposit, amount: 140 };
  assert.equal(customerRefundEstimate(deposit), "USD 30.00");
  assert.equal(customerRefundEstimate({ ...deposit, settlement: balance }), "USD 170.00");
  assert.equal(customerRefundEstimate({ ...deposit, phase: "full", balance: 0, deposit: 31600, currency: "JMD" }), "JMD 26,860.00");
  assert.equal(customerRefundEstimate({ ...deposit, deposit: 60.01 }), "USD 30.01");
  for (const state of ["review", "refunded", "failed"] as const)
    assert.equal(customerRefundEstimate({ ...deposit, state }), null);
  assert.equal(customerRefundEstimate({ ...deposit, settlement: { ...balance, state: "review" } }), null);
});
