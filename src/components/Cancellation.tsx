import { useAuth } from "@clerk/react";
import { useState } from "react";
import { CalendarX2 } from "lucide-react";
import { Button } from "./ui/button";
import { Select, Textarea } from "./ui/input";
import {
  refund,
  refundLabel,
  descriptions,
  locked,
  type Cancellation,
} from "../cancellation";
import { paymentPrice, refundTerms, type Payment } from "../deposit";
import { today } from "../bookings";
import type { BookingRecord, CharterInquiry } from "../types/tours";

export function Breakdown({ terms }: { terms: ReturnType<typeof refund> }) {
  const money = (value: number) => paymentPrice(value, terms.currency);
  return (
    <dl className="space-y-2 text-sm tabular-nums">
      {terms.amount !== null && terms.paid > 0 && (
        <>
          <div className="flex flex-wrap justify-between gap-1">
            <dt>Paid</dt>
            <dd>{money(terms.paid)}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-1">
            <dt>Deduction</dt>
            <dd>{money(terms.paid - terms.amount)}</dd>
          </div>
        </>
      )}
      <div className="flex flex-wrap justify-between gap-1 font-semibold">
        <dt>
          Refund{" "}
          {terms.amount !== null && terms.rate > 0
            ? "· " + terms.rate + "%"
            : ""}
        </dt>
        <dd>{refundLabel(terms)}</dd>
      </div>
    </dl>
  );
}

export function CaseStatus({
  c,
  payment,
}: {
  c: Cancellation;
  payment?: Payment | null;
}) {
  return (
    <div className="space-y-2 text-sm break-words">
      <strong>Cancellation · {c.state}</strong>
      <p>{descriptions[c.state]}</p>
      {c.state !== "Declined" && (
        <Breakdown terms={c.state === "Requested" ? refund(payment) : c} />
      )}
      <p>
        {c.source} · {c.reason}
      </p>
      {c.message && <p>{c.message}</p>}
      <p className="text-xs">{new Date(c.updated).toLocaleString()}</p>
    </div>
  );
}

export function CustomerCancellation({
  trip,
  refresh,
}: {
  trip: BookingRecord | CharterInquiry;
  refresh: () => void;
}) {
  const { getToken } = useAuth();
  const [show, set] = useState(false),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  const [submitted, save] = useState<Cancellation>();
  const c =
    submitted &&
    (!trip.cancellation || submitted.updated > trip.cancellation.updated)
      ? submitted
      : trip.cancellation;
  const eligible =
    !locked(c) &&
    trip.id &&
    trip.version &&
    trip.date >= today() &&
    !["Completed", "Cancelled"].includes(trip.status ?? "");
  if (!eligible && !c) return null;
  return (
    <div className="text-sm space-y-3 border-t border-[#dde6df] pt-3">
      {c && <CaseStatus c={c} payment={trip.payment} />}
      {eligible &&
        (!show ? (
          <Button variant="outline" onClick={() => set(true)}>
            <CalendarX2 size={16} />
            Request cancellation
          </Button>
        ) : (
          <form
            className="space-y-3 rounded-xl bg-[#f3f8f4] p-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (busy) return;
              const data = new FormData(e.currentTarget);
              wait(true);
              fail("");
              try {
                const r = await fetch("/api/bookings?scope=cancel", {
                  method: "PATCH",
                  headers: {
                    Authorization: "Bearer " + (await getToken()),
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    id: trip.id,
                    version: trip.version,
                    cancellation: "request",
                    message: [
                      data.get("reason"),
                      String(data.get("details")).trim(),
                    ]
                      .filter(Boolean)
                      .join(" · "),
                    ack: true,
                  }),
                });
                if (!r.ok) throw Error();
                save((await r.json()).cancellation);
                set(false);
                refresh();
              } catch {
                fail(
                  "Could not confirm the request. Refresh My Bookings to check its status before trying again.",
                );
              } finally {
                wait(false);
              }
            }}
          >
            <strong>Request cancellation · {trip.reference}</strong>
            <p>
              Trip total ·{" "}
              {trip.payment
                ? paymentPrice(
                    trip.payment.deposit + trip.payment.balance,
                    trip.payment.currency,
                  )
                : trip.quote
                  ? "See quote above"
                  : "See booking details above"}
            </p>
            <Breakdown terms={refund(trip.payment)} />
            <p>{refundTerms}</p>
            <label className="block">
              Reason
              <Select required name="reason" defaultValue="">
                <option value="" disabled>
                  Select a reason
                </option>
                {[
                  "Travel plans changed",
                  "Schedule conflict",
                  "Health or personal reasons",
                  "Other",
                ].map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </Select>
            </label>
            <Textarea
              name="details"
              aria-label="Additional details"
              placeholder="Additional details (optional)"
              maxLength={500}
            />
            <label className="flex gap-2 items-start">
              <input
                type="checkbox"
                required
                className="mt-1 accent-green-900"
              />
              I understand the policy and estimated refund. My booking stays
              active until approval.
            </label>
            {error && <p role="alert">{error}</p>}
            <div className="flex flex-wrap gap-2">
              <Button disabled={busy} type="submit">
                Submit request
              </Button>
              <Button
                disabled={busy}
                type="button"
                variant="outline"
                onClick={() => set(false)}
              >
                Keep booking
              </Button>
            </div>
          </form>
        ))}
    </div>
  );
}
