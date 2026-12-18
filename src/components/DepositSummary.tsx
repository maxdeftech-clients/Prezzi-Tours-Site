import { Button } from "./ui/button";
import { paymentPrice, depositLines, depositTerms, refundTerms } from "../deposit";
import { useCurrency } from "../context/CurrencyContext";

export function DepositSummary({total}: {total: number | null}) {
  const { formatPrice, currency, exchangeRate } = useCurrency();
  return (
    <div className="space-y-2 text-sm text-[#063b21]">
      {currency === "USD" && total !== null && (
        <div className="flex flex-wrap justify-between gap-x-2">
          <span>Trip total in JMD</span>
          <strong className="tabular-nums">{paymentPrice(total * exchangeRate, "JMD")}</strong>
        </div>
      )}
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

export function BookingCurrency() {
  const { currency, setCurrency, exchangeRate } = useCurrency();
  return (
    <fieldset className="space-y-2 text-sm text-[#063b21]">
      <legend className="font-semibold">Display currency</legend>
      <div className="flex gap-2">
        {(["USD", "JMD"] as const).map(code => (
          <Button key={code} type="button" aria-pressed={currency === code}
            variant="outline" className="min-h-11 flex-1 aria-pressed:bg-[#063b21] aria-pressed:text-white"
            onClick={() => setCurrency(code)}>
            {code}
          </Button>
        ))}
      </div>
      <p className="text-xs text-[#505b52]">Review the charge currency before paying. US$1 = J${exchangeRate}.</p>
    </fieldset>
  );
}
