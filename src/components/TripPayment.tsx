import { QuoteCard } from "./Quote";
import { quoteLabel, type Quote } from "../quotes";
import { paymentPrice as price, received } from "../deposit";
import { Textarea } from "./ui/input";
import { useEffect, useState } from "react";
import { CreditCard, ReceiptText } from "lucide-react";
import type {
  BookingRecord,
  CharterInquiry,
  CurrencyCode,
} from "../types/tours";
import {
  checkoutCurrency,
  USD_TO_JMD_RATE,
  splitDeposit,
  type Payment,
  refundTerms,
} from "../deposit";
import { today } from "../bookings";
import { Button } from "./ui/button";
import { DepositSummary } from "./DepositSummary";

export function paymentLabel(p?: Payment | null) {
  if (!p) return "Unpaid";
  if (p.state === "review" || p.settlement?.state === "review")
    return "Payment under review";
  if (p.state === "refunded" || p.settlement?.state === "refunded")
    return "Refund processed";
  if (p.state === "failed") return "Payment declined";
  if (p.settlement?.state === "paid") return "Paid in full";
  return "Deposit paid";
}
export function PaymentReceipt({ payment: p }: { payment: Payment }) {
  return (
    <div className="rounded-xl border border-[#d8e4dc] bg-[#f4f9f5] p-4 text-sm text-[#123f30] space-y-1">
      <div className="flex items-center gap-2 font-semibold">
        <ReceiptText size={17} />
        {paymentLabel(p)}
      </div>
      {p.state === "paid" &&
        (!p.settlement || ["paid", "failed"].includes(p.settlement.state)) && (
          <>
            <div className="flex justify-between flex-wrap gap-1">
              <span>Trip total</span>
              <strong>{price(p.deposit + p.balance, p.currency)}</strong>
            </div>
            <div className="flex justify-between flex-wrap gap-1">
              <span>Received</span>
              <strong>{price(received(p), p.currency)}</strong>
            </div>
            <div className="flex justify-between flex-wrap gap-1">
              <span>Balance</span>
              <strong>
                {price(
                  p.settlement?.state === "paid" ? 0 : p.balance,
                  p.currency,
                )}
              </strong>
            </div>
          </>
        )}
      <div className="text-xs break-all">
        Deposit · {price(p.deposit, p.currency)} · {p.transaction}
      </div>
      {p.settlement && (
        <div className="text-xs break-all">
          Balance · {price(p.settlement.amount, p.currency)} ·{" "}
          {p.settlement.state} · {p.settlement.transaction}
        </div>
      )}
      <div className="text-xs">
        {new Date(p.settlement?.updated ?? p.updated).toLocaleString()}
      </div>
    </div>
  );
}

export type Summary = {
  quote?: Quote | null;
  version?: number;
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
  const currency = checkoutCurrency;
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [decision, decide] = useState<"changes" | "decline" | null>(null);
  const [note, write] = useState("");
  useEffect(() => {
    if (
      !onSync ||
      !id ||
      !payToken ||
      trip.payment?.settlement?.state === "paid"
    )
      return;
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
            currency: checkoutCurrency,
          }),
        });
        if (!res.ok) return;
        const data: Summary = await res.json();
        if (controller.signal.aborted) return;
        setCurrent(data);
        if (data.status) onSync!(id!, data);

        if (
          data.active &&
          ++checks < 12 &&
          data.payment?.settlement?.state !== "paid" &&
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
  }, [onSync, id, payToken, trip.version, trip.payment?.settlement?.state]);
  const latest =
    (trip.version ?? 0) > (current?.version ?? 0) ? undefined : current;
  const payment = latest?.payment ?? trip.payment;
  const q = latest?.quote ?? trip.quote;
  const status = latest?.status ?? trip.status;
  const active = latest?.active;
  const due =
    payment?.state === "paid" &&
    (!payment.settlement || payment.settlement.state === "failed");
  const amount = latest
    ? latest.amount
    : "tourId" in trip
      ? trip.pricingType === "fixed"
        ? trip.totalPrice
        : null
      : trip.quoted || !trip.inquiryStops?.length
        ? trip.estimatedTotal
        : null;
  const balancePhase = !!due;
  const { deposit, balance } = splitDeposit(amount ?? 0, currency);
  const charge = balancePhase ? payment!.balance : deposit;
  const canPay =
    !!id &&
    !!payToken &&
    !!amount &&
    !busy &&
    (!q || q.state === "accepted") &&
    (balancePhase
      ? payment?.currency === currency &&
        (status === "Confirmed" || status === "Completed")
      : (!payment || payment.state === "failed") &&
        !["Confirmed", "Completed", "Cancelled"].includes(status ?? "") &&
        trip.date >= today());
  async function pay(action: "pay" | "changes" | "accept" | "decline") {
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
          phase: balancePhase ? "balance" : "deposit",
          quoteId: q?.id,
          note: action === "changes" ? note : undefined,
          expected: charge,
          action,
        }),
      });
      const data = await r.json();
      if (r.ok && action !== "pay") {
        setCurrent(data);
        if (id) onSync?.(id, data);
        decide(null);
        setBusy(false);
        return;
      }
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
      {q && <QuoteCard q={q} />}
      {payment ? (
        <PaymentReceipt payment={payment} />
      ) : (
        <p className="font-semibold">Payment · Unpaid</p>
      )}
      {payment?.settlement?.state === "failed" && (
        <p>Balance payment declined. You can try again.</p>
      )}
      {q?.state === "sent" &&
        status === "Quoted" &&
        id &&
        payToken &&
        (quoteLabel(q) === "Expired" || q.date < today() ? (
          <p>Contact Prezzi Tours for an updated quote.</p>
        ) : decision ? (
          <div className="space-y-2">
            {decision === "changes" ? (
              <Textarea
                aria-label="Requested changes"
                placeholder="What would you like to change?"
                value={note}
                maxLength={500}
                onChange={(e) => write(e.target.value)}
              />
            ) : (
              <p>Declining closes this booking request.</p>
            )}
            <Button
              type="button"
              disabled={busy || (decision === "changes" && !note.trim())}
              onClick={() => pay(decision)}
            >
              {decision === "changes" ? "Send request" : "Confirm decline"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={() => decide(null)}
            >
              Back
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs">
              {refundTerms} Accepting does not charge your card.
            </p>
            <Button
              type="button"
              className="prezzi-primary w-full min-h-11"
              disabled={busy}
              onClick={() => pay("accept")}
            >
              Accept quote
            </Button>
            <div className="flex gap-1 flex-wrap">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => decide("changes")}
              >
                Request changes
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => decide("decline")}
              >
                Decline
              </Button>
            </div>
          </div>
        ))}
      {q?.state === "changes" && (
        <p>We received your request. Watch your email for an updated quote.</p>
      )}
      {!q && !payment && !amount && <DepositSummary total={null} />}
      {canPay &&
        (active && active !== currency ? (
          <p>Contact us to check the previous payment.</p>
        ) : (
          <>
            <p className="text-xs">
              WiPay charges in JMD only. US$1 = J${USD_TO_JMD_RATE}.
            </p>
            {active && (
              <p>
                Checkout started. If you just paid, wait for confirmation before
                continuing.
              </p>
            )}
            {!balancePhase && (
              <>
                <div className="flex justify-between flex-wrap">
                  <span>Trip total</span>
                  <strong>{price(deposit + balance, currency)}</strong>
                </div>
                <div className="flex justify-between flex-wrap border-t border-[#dce6de] pt-3">
                  <span>30% deposit</span>
                  <strong>{price(deposit, currency)}</strong>
                </div>
                <div className="flex justify-between flex-wrap">
                  <span>Balance after deposit</span>
                  <strong>{price(balance, currency)}</strong>
                </div>
              </>
            )}
            <Button
              type="button"
              className="prezzi-primary min-h-11 w-full h-auto whitespace-normal"
              onClick={() => pay("pay")}
            >
              <CreditCard size={17} />
              {active
                ? "Resume WiPay checkout"
                : balancePhase
                  ? `Pay balance · ${price(charge, currency)}`
                  : `Pay ${price(charge, currency)} with WiPay`}
            </Button>
            <p className="text-xs leading-relaxed">{refundTerms}</p>
          </>
        ))}
      {busy && <p role="status">Please wait…</p>}
      {error && (
        <p role="alert" className="text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}
