import { depositLines, depositTerms, refundTerms } from "../deposit";
import { useCurrency } from "../context/CurrencyContext";

export function DepositSummary({total}: {total: number | null}) {
  const { formatPrice } = useCurrency();
  return (
    <div className="space-y-2 text-sm text-[#063b21]">
      {depositLines(total, value => formatPrice(value, {includeCode: true})).map(line => (
        <div key={line.label} className="flex flex-wrap justify-between gap-x-2">
          <span>{line.label}</span>
          <strong className="tabular-nums">{line.amount}</strong>
        </div>
      ))}
      <p className="text-xs leading-relaxed text-[#505b52]">{depositTerms} {refundTerms}</p>
    </div>
  );
}
