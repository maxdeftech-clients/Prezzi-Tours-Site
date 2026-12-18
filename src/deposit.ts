export const depositTerms = "A 30% deposit is required to secure your booking.";
export const refundTerms = "If Prezzi Tours cancels, we refund 100% of what you paid. If you cancel, we refund 50% of your deposit.";

export function depositLines(total: number | null, format: (usd: number) => string) {
  if (total === null) return [{ label: "30% deposit", amount: "After final quote" }];
  const cents = Math.round(total * 100);
  const deposit = Math.round(cents * 30 / 100);
  return [
    { label: "Required deposit (30%)", amount: format(deposit / 100) },
    { label: "Balance after deposit", amount: format((cents - deposit) / 100) },
  ];
}
