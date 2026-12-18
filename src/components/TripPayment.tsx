import { useEffect, useState } from "react";
import { CreditCard, ReceiptText } from "lucide-react";
import type {
  BookingRecord,
  CharterInquiry,
  CurrencyCode,
} from "../types/tours";
import { splitDeposit, type Payment, refundTerms } from "../deposit";
import { today } from "../bookings";
import { Button } from "./ui/button";
import { DepositSummary } from "./DepositSummary";

export const paymentLabel = (p: Payment) =>
  ({
    paid: "Deposit paid",
    review: "Payment under review",
    failed: "Payment declined",
    refunded: "Refund processed",
  })[p.state];
const price = (amount: number, currency: CurrencyCode) =>
  currency + " " + amount.toLocaleString("en-US", { minimumFractionDigits: 2 });

export function PaymentReceipt({ payment: p }: { payment: Payment }) {
  return (
    <div className="rounded-xl border border-[#d8e4dc] bg-[#f4f9f5] p-4 text-sm text-[#123f30] space-y-1">
      <div className="flex items-center gap-2 font-semibold">
        <ReceiptText size={17} />
        {paymentLabel(p)}
      </div>
      {p.state === "paid" && (
        <>
          <div className="flex justify-between flex-wrap gap-1">
            <span>Received</span>
            <strong>{price(p.deposit, p.currency)}</strong>
          </div>
          <div className="flex justify-between flex-wrap gap-1">
            <span>Balance</span>
            <strong>{price(p.balance, p.currency)}</strong>
          </div>
        </>
      )}
      <div className="text-xs break-all">WiPay · {p.transaction}</div>
      <div className="text-xs">{new Date(p.updated).toLocaleString()}</div>
    </div>
  );
}

export type Summary = {
  payment?: Payment | null;
  status: BookingRecord["status"];
  amount: number | null;
  active?: CurrencyCode;
};
export function TripPayment({
  trip,
  onSync,
}: {
  trip: BookingRecord | CharterInquiry;
  onSync?: (id: string, data: Summary) => void;
}) {
  const { id, payToken } = trip;
  const [current, setCurrent] = useState<Summary>();
  const [currency, choose] = useState<CurrencyCode>(
    trip.preferredCurrency ?? "USD",
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!onSync || !id || !payToken || trip.payment?.state === "paid") return;
    const controller = new AbortController();
    let timer: number;
    let checks = 0;
    async function check() {
      try {
        const res = await fetch("/api/wipay/checkout", {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "status",
            id,
            token: payToken,
            currency: "USD",
          }),
        });
        if (!res.ok) return;
        const data: Summary = await res.json();
        if (controller.signal.aborted) return;
        setCurrent(data);
        if (data.status) onSync!(id!, data);
        if (data.active) choose(data.active);
        if (
          data.active &&
          ++checks < 12 &&
          !data.payment?.captured &&
          data.payment?.state !== "review"
        )
          timer = window.setTimeout(check, 5000);
      } catch {
        /* Keep the existing booking details if offline. */
      }
    }
    void check();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [onSync, id, payToken, trip.payment?.state]);
  const payment = trip.payment?.captured
    ? trip.payment
    : (current?.payment ?? trip.payment);
  if (payment && payment.state !== "failed")
    return <PaymentReceipt payment={payment} />;
  const amount = current
    ? current.amount
    : "tourId" in trip
      ? trip.pricingType === "fixed"
        ? trip.totalPrice
        : null
      : trip.quoted || !trip.inquiryStops?.length
        ? trip.estimatedTotal
        : null;
  if (
    ["Cancelled", "Completed", "Confirmed"].includes(
      current?.status ?? trip.status ?? "",
    ) ||
    trip.date < today()
  )
    return null;
  if (!amount || !id || !payToken) return <DepositSummary total={amount} />;
  const { deposit, balance } = splitDeposit(amount, currency);
  async function pay() {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/wipay/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          token: payToken,
          currency,
          expected: deposit,
          action: "pay",
        }),
      });
      const data = await r.json();
      if (!r.ok || !data.url)
        throw new Error(
          data.error ||
            "Please refresh My Bookings and check your payment status.",
        );
      window.location.assign(data.url);
    } catch (e) {
      setBusy(false);
      setError(
        e instanceof Error
          ? e.message
          : "Checkout unavailable. Please contact us.",
      );
    }
  }
  return (
    <div className="space-y-3 text-sm">
      {payment && !current?.active && <PaymentReceipt payment={payment} />}
      {current?.active ? (
        <p>
          Checkout started. If you just paid, wait for confirmation before
          continuing.
        </p>
      ) : (
        <div className="flex gap-2">
          {(["USD", "JMD"] as const).map((c) => (
            <Button
              key={c}
              type="button"
              variant="outline"
              disabled={busy}
              aria-pressed={currency === c}
              className="flex-1 min-h-11 aria-pressed:bg-[#063b21] aria-pressed:text-white"
              onClick={() => { choose(c); setError(""); }}
            >
              {c}
            </Button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap justify-between gap-1">
        <span>30% deposit</span>
        <strong>{price(deposit, currency)}</strong>
      </div>
      <div className="flex flex-wrap justify-between gap-1">
        <span>Balance after deposit</span>
        <strong>{price(balance, currency)}</strong>
      </div>
      <Button
        type="button"
        className="prezzi-primary min-h-11 w-full"
        disabled={busy}
        onClick={pay}
      >
        <CreditCard size={17} />
        {busy
          ? "Opening WiPay…"
          : current?.active
            ? "Resume WiPay checkout"
            : "Pay deposit with WiPay"}
      </Button>
      {error && (
        <p role="alert" className="text-red-800">
          {error}
        </p>
      )}
      <p className="text-xs leading-relaxed">{refundTerms}</p>
    </div>
  );
}
