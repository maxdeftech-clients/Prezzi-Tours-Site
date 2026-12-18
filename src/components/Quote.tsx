import { useState } from "react";
import { Plus, Trash2, Send, FileText } from "lucide-react";
import {
  type Proposal,
  type Quote,
  quoteLabel,
  quoteTotal,
  proposal,
} from "../quotes";
import { money, services, childCount, today, type Booking } from "../bookings";
import { paymentPrice, splitDeposit } from "../deposit";
import { Button } from "./ui/button";
import { Input, Textarea } from "./ui/input";
import { Label } from "./ui/label";

export function QuoteCard({ q }: { q: Proposal | Quote }) {
  const total = quoteTotal(q);
  const parts = splitDeposit(total, "JMD");
  return (
    <section className="rounded-xl border border-[#cddfd3] bg-[#f4f8f3] p-4 space-y-3 text-sm text-[#133c32] break-words">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <span className="flex items-center gap-2 font-semibold">
          <FileText size={16} />
          Your quote
        </span>
        {"id" in q && (
          <span className="text-xs font-semibold">{quoteLabel(q)}</span>
        )}
      </div>
      <p>
        {q.date} · {q.pickup} · {q.adults + q.children} guests
      </p>
      {q.message && <p className="whitespace-pre-wrap">{q.message}</p>}
      <div className="divide-y divide-[#dce6de]">
        {q.items.map((item, i) => (
          <div key={i} className="flex justify-between gap-3 py-2">
            <span className="min-w-0">{item.label}</span>
            <span>{money(item.amount)}</span>
          </div>
        ))}
        {q.discount > 0 && (
          <div className="flex justify-between py-2">
            <span>Discount</span>−{money(q.discount)}
          </div>
        )}
        <div className="flex flex-wrap justify-between font-semibold py-2">
          <span>Total</span>
          <span className="ml-auto text-right tabular-nums">
            USD {money(total)}
            <span className="block">
              {paymentPrice(parts.deposit + parts.balance, "JMD")}
            </span>
          </span>
        </div>
      </div>
      {(["included", "excluded"] as const).map(
        (k) =>
          q[k] && (
            <p key={k} className="whitespace-pre-wrap">
              <b>{k === "included" ? "Included" : "Excluded"}</b> · {q[k]}
            </p>
          ),
      )}
      {(!("state" in q) || q.state === "sent") && (
        <div className="text-xs space-y-1">
          <p>Pay in full or split the payment</p>
          <p>30% deposit · {paymentPrice(parts.deposit, "JMD")}</p>
          <p>Remaining 70% · {paymentPrice(parts.balance, "JMD")}</p>
        </div>
      )}
      {"expires" in q && q.state === "sent" && (
        <p className="text-xs">
          Valid until {new Date(q.expires).toLocaleString()}
        </p>
      )}
      {"response" in q && q.response && (
        <p className="whitespace-pre-wrap">Guest feedback · {q.response}</p>
      )}
    </section>
  );
}

export function QuoteEditor({
  booking: b,
  send,
  busy,
}: {
  booking: Booking;
  send: (p: Proposal) => void;
  busy: boolean;
}) {
  const [preview, show] = useState(false);
  const [q, set] = useState<Proposal>(
    b.quote ?? {
      date: b.date,
      pickup: b.pickup,
      adults: b.adults,
      children: childCount(b),
      hours: 48,
      message: "",
      included: "",
      excluded: "",
      discount: 0,
      items: b.trip_details?.stops?.length
        ? b.trip_details.stops.map((label) => ({ label, amount: 0 }))
        : [
            {
              label: services[b.service]?.title ?? b.service,
              amount: b.amount ?? 0,
            },
          ],
    },
  );
  const update = (fields: Partial<Proposal>) => set({ ...q, ...fields });
  const total = quoteTotal(q);
  const valid =
    proposal.safeParse(q).success &&
    q.date >= today() &&
    total >= 2.45 &&
    total <= 9999999;
  return (
    <section className="quote-editor space-y-4">
      {preview ? (
        <QuoteCard q={proposal.parse(q)} />
      ) : (
        <>
          <Label>
            Trip date
            <Input
              type="date"
              min={today()}
              value={q.date}
              onChange={(e) => update({ date: e.target.value })}
            />
          </Label>
          <Label>
            Pickup location
            <Input
              value={q.pickup}
              maxLength={180}
              onChange={(e) => update({ pickup: e.target.value })}
            />
          </Label>
          <div className="grid grid-cols-2 gap-3">
            {(["adults", "children"] as const).map((k) => (
              <Label key={k}>
                {k === "adults" ? "Adults" : "Children"}
                <Input
                  type="number"
                  min={k === "adults" ? 1 : 0}
                  value={q[k]}
                  onChange={(e) => update({ [k]: Number(e.target.value) })}
                />
              </Label>
            ))}
          </div>
          <h3 className="font-semibold">Activities and services · USD</h3>
          {q.items.map((item, i) => {
            const edit = (fields: Partial<typeof item>) =>
              update({
                items: q.items.map((row, j) =>
                  i === j ? { ...row, ...fields } : row,
                ),
              });
            return (
              <div
                key={i}
                className="grid grid-cols-[minmax(0,1fr)_90px_32px] items-center gap-1"
              >
                <Input
                  aria-label={`Service ${i + 1}`}
                  value={item.label}
                  maxLength={120}
                  placeholder="Activity"
                  onChange={(e) => edit({ label: e.target.value })}
                />
                <Input
                  aria-label={`Price ${i + 1}`}
                  type="number"
                  step=".01"
                  min="0"
                  placeholder="0.00"
                  defaultValue={item.amount || ""}
                  key={q.items.length}
                  onChange={(e) => edit({ amount: Number(e.target.value) })}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  disabled={q.items.length === 1}
                  aria-label="Remove item"
                  onClick={() =>
                    update({ items: q.items.filter((_, j) => i !== j) })
                  }
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            );
          })}
          <Button
            variant="outline"
            type="button"
            disabled={q.items.length >= 20}
            onClick={() =>
              update({ items: [...q.items, { label: "", amount: 0 }] })
            }
          >
            <Plus size={15} /> Add item
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Label>
              Discount (USD)
              <Input
                type="number"
                min="0"
                step=".01"
                defaultValue={q.discount}
                onChange={(e) => update({ discount: Number(e.target.value) })}
              />
            </Label>
            <Label>
              Valid for (hours)
              <Input
                type="number"
                defaultValue={q.hours}
                min={1}
                max={720}
                onChange={(e) => update({ hours: Number(e.target.value) })}
              />
            </Label>
          </div>
          {(["included", "excluded", "message"] as const).map((k) => (
            <Label key={k}>
              {k === "message"
                ? "Note to guest"
                : k === "included"
                  ? "Included"
                  : "Excluded"}
              <Textarea
                rows={2}
                maxLength={800}
                value={q[k]}
                onChange={(e) => update({ [k]: e.target.value })}
              />
            </Label>
          ))}
          <div className="flex justify-between font-semibold">
            <span>Quote total</span>USD {money(total)}
          </div>
          {!valid && (
            <p className="text-xs">
              Check the trip details, line items and expiry. The minimum trip
              total is US$2.45.
            </p>
          )}
        </>
      )}
      <Button
        type="button"
        variant="outline"
        className="w-full"
        disabled={busy || !valid}
        onClick={() => show(!preview)}
      >
        {preview ? "Edit quote" : "Preview quote"}
      </Button>
      {preview && (
        <>
          <p className="text-xs">
            Email to {b.email} · Valid for {q.hours} hours
          </p>
          <Button
            type="button"
            disabled={busy}
            className="cta"
            onClick={() => send(proposal.parse(q))}
          >
            <Send size={16} /> Send quote
          </Button>
        </>
      )}
    </section>
  );
}
