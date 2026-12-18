import test from "node:test";
import assert from "node:assert/strict";
import { depositLines } from "../src/deposit.ts";

test("split the trip total in cents without losing the rounding remainder", () => {
  for (const [total, deposit, balance] of [[200,60,140],[75,22.5,52.5],[117,35.1,81.9],[100.05,30.02,70.03]]) {
    assert.deepEqual(depositLines(total, String).map(line => Number(line.amount)), [deposit, balance]);
  }
});

test("unpriced trips never show a zero deposit", () => {
  assert.equal(depositLines(null, String)[0].amount, "After final quote");
});
