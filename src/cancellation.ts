import { received, paymentPrice, type Payment } from "./deposit.ts";
export type Stage =
  | "Requested"
  | "Declined"
  | "Approved"
  | "Processing"
  | "Manual review"
  | "Failed"
  | "Refunded"
  | "No refund due";
export type Cancellation = {
  state: Stage;
  source: "Customer" | "Prezzi Tours";
  reason: string;
  message: string;
  updated: string;
  paid: number;
  amount: number | null;
  currency: Payment["currency"];
  rate: number;
};
export type Entry = Cancellation & {
  actor: string;
  note: string;
  reference: string;
};
export function refund(p?: Payment | null, company = false) {
  const currency = p?.currency ?? "USD";
  const paid = p ? Math.round(received(p) * 100) : 0;
  const rate = company
    ? 100
    : p?.phase === "full" || p?.settlement?.state === "paid"
      ? 85
      : 50;
  const uncertain =
    [p?.state, p?.settlement?.state].some(
      (s) => s === "review" || s === "refunded",
    ) ||
    (p?.state === "failed" && p.captured);
  return {
    currency,
    paid: paid / 100,
    rate: paid ? rate : 0,
    amount: uncertain ? null : Math.round((paid * rate) / 100) / 100,
  };
}
export const refundLabel = (c: ReturnType<typeof refund>) =>
  c.amount === null
    ? "Verify transactions"
    : c.amount === 0
      ? "No payment received"
      : paymentPrice(c.amount, c.currency);
export const locked = (c?: Cancellation | null) =>
  !!c && c.state !== "Declined";
export const descriptions: Record<Stage, string> = {
  Requested:
    "The booking remains active while we review the request. Payments are paused.",
  Declined: "The booking remains active. Contact us if you need help.",
  Approved:
    "The booking is cancelled. The refund is awaiting manual processing.",
  Processing:
    "The booking is cancelled. Our team is processing the refund manually.",
  "Manual review":
    "The booking is cancelled. Our team is checking the payment records.",
  Failed:
    "The booking is cancelled. The refund needs further attention from our team.",
  Refunded:
    "Prezzi Tours has recorded the refund as issued. Your bank may take time to post it.",
  "No refund due": "The booking is cancelled. No payment was received.",
};
