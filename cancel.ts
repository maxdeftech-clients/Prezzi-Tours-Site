import { z } from "zod";
import { refund, locked, type Entry, type Stage } from "./src/cancellation.ts";
import type { Booking } from "./src/bookings.ts";
import { today } from "./src/bookings.ts";
export const command = z
  .object({
    id: z.uuid(),
    version: z.number().int().positive(),
    cancellation: z.enum([
      "request",
      "approve",
      "decline",
      "company",
      "process",
      "fail",
      "review",
      "verify",
      "record",
    ]),
    message: z.string().trim().max(600).default(""),
    note: z.string().trim().max(1000).default(""),
    verified: z.enum(["none", "initial", "both"]).optional(),
    reference: z.string().trim().max(120).default(""),
    ack: z.literal(true),
  })
  .strict();
export function transition(
  b: Booking,
  input: z.infer<typeof command>,
  actor: string,
  admin: boolean,
) {
  const { cancellation: a, message, note, reference } = input;
  const prior = b.cancellation;
  const request = a === "request",
    company = a === "company";
  if (
    b.version !== input.version ||
    b.status === "Completed" ||
    (!admin && !request)
  )
    return;
  let state: Stage;
  if (request || company) {
    if (
      (locked(prior) && !(company && prior?.state === "Requested")) ||
      b.status === "Cancelled" ||
      !message ||
      (request && b.date < today())
    )
      return;
    state = request ? "Requested" : "Approved";
  } else if (a === "approve" || a === "decline") {
    if (prior?.state !== "Requested" || (a === "decline" && !message)) return;
    state = a === "approve" ? "Approved" : "Declined";
  } else {
    if (
      !prior ||
      b.status !== "Cancelled" ||
      !["Approved", "Processing", "Manual review", "Failed"].includes(
        prior.state,
      )
    )
      return;
    if (a === "verify") {
      if (
        prior.state !== "Manual review" ||
        prior.amount !== null ||
        !input.verified ||
        !note ||
        !b.payment
      )
        return;
      if (input.verified === "both" && !b.payment.settlement) return;
      if (
        input.verified === "none" &&
        (b.payment.captured ||
          b.payment.state === "paid" ||
          b.payment.settlement?.state === "paid")
      )
        return;
      if (
        input.verified === "initial" &&
        b.payment.settlement?.state === "paid"
      )
        return;
    }
    if (
      a === "record" &&
      (reference.length < 3 ||
        !prior.amount ||
        !["Processing", "Manual review"].includes(prior.state))
    )
      return;
    if (
      a === "process" &&
      (!prior.amount ||
        prior.state === "Processing" ||
        b.payment?.state === "refunded" ||
        b.payment?.settlement?.state === "refunded")
    )
      return;
    if (a === "fail" && prior.state !== "Processing") return;
    if (a === "review" && prior.state === "Manual review") return;
    state = (
      {
        verify: "Manual review",
        process: "Processing",
        fail: "Failed",
        review: "Manual review",
        record: "Refunded",
      } as const
    )[a];
  }
  let terms =
    request || company || prior?.state === "Requested"
      ? refund(b.payment, company)
      : prior!;
  if (a === "verify") {
    const p = b.payment!;
    terms = refund(
      input.verified === "none"
        ? null
        : {
            ...p,
            state: "paid",
            settlement:
              input.verified === "both"
                ? { ...p.settlement!, state: "paid" }
                : undefined,
          },
      prior?.source === "Prezzi Tours",
    );
    if (!terms.amount) state = "No refund due";
  }
  if (state === "Approved")
    state =
      terms.amount === null
        ? "Manual review"
        : terms.amount === 0
          ? "No refund due"
          : "Approved";
  const { amount, currency, rate, paid } = terms;
  const cancellation = {
    amount,
    currency,
    rate,
    paid,
    state,
    source: company
      ? ("Prezzi Tours" as const)
      : prior && !request
        ? prior.source
        : ("Customer" as const),
    reason: request || company ? message : prior!.reason,
    message: request || company ? "" : message,
    updated: new Date().toISOString(),
  };
  const entry: Entry = {
    ...cancellation,
    actor,
    note: request ? "" : note,
    reference: a === "record" ? reference : "",
  };
  return {
    cancellation,
    cancellation_log: [...(b.cancellation_log ?? []), entry],
    version: b.version + 1,
    status:
      state === "Requested" || state === "Declined" ? b.status : "Cancelled",
  };
}
