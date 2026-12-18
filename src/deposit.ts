export const paymentPrice = (amount: number, currency: "USD" | "JMD") =>
  currency +
  " " +
  amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const checkoutCurrency = "JMD" as const;
export const depositTerms =
  "Pay in full or pay a 30% deposit now and the remaining 70% later in My Bookings.";
export const refundTerms =
  "If you cancel after paying only the deposit, we refund 50% of the deposit. If you paid in full, upfront or in two payments, we refund 85% of the trip total when you cancel. If Prezzi Tours cancels, we refund 100% of what you paid.";

export function depositLines(
  total: number | null,
  format: (usd: number) => string,
) {
  if (total === null)
    return [{ label: "30% deposit", amount: "After final quote" }];
  const { deposit, balance } = splitDeposit(total, "USD");
  return [
    { label: "Deposit option (30%)", amount: format(deposit) },
    { label: "Balance after deposit", amount: format(balance) },
  ];
}

export const USD_TO_JMD_RATE = 158;
export function splitDeposit(total: number, currency: "USD" | "JMD") {
  const cents = Math.round(total * 100);
  const part = Math.round((cents * 30) / 100);
  const rate = currency === "USD" ? 1 : USD_TO_JMD_RATE;
  return {
    deposit: (part * rate) / 100,
    balance: ((cents - part) * rate) / 100,
  };
}
export function received(p: Payment) {
  return (
    (p.state === "paid" ? p.deposit : 0) +
    (p.settlement?.state === "paid" ? p.settlement.amount : 0)
  );
}
export function customerRefundEstimate(p: Payment) {
  if (p.state !== "paid" || (p.settlement && !["paid", "failed"].includes(p.settlement.state)))
    return null;
  const percent = p.phase === "full" || p.settlement?.state === "paid" ? 85 : 50;
  const cents = Math.round(received(p) * 100);
  return paymentPrice(Math.round((cents * percent) / 100) / 100, p.currency);
}

export type Payment = {
  phase?: "deposit" | "full";
  state: "paid" | "failed" | "review" | "refunded";
  deposit: number;
  balance: number;
  currency: "USD" | "JMD";
  transaction: string;
  updated: string;
  event: string;
  captured: boolean;
  settlement?: {
    state: Payment["state"];
    amount: number;
    transaction: string;
    updated: string;
    event: string;
  };
};
