import { useState } from "react";
import type { Booking } from "./bookings";
import { locked, refund, refundLabel } from "./cancellation";
import { paymentPrice } from "./deposit";
import { Button } from "./components/ui/button";
import { Select, Input, Textarea } from "./components/ui/input";
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "./components/ui/table";
import { Breakdown, CaseStatus } from "./components/Cancellation";
export function Refunds({
  rows,
  open,
}: {
  rows: Booking[];
  open: (b: Booking) => void;
}) {
  const [filter, set] = useState("All");
  const cases = rows
    .filter(
      (
        b,
      ): b is Booking & {
        cancellation: NonNullable<Booking["cancellation"]>;
      } => !!b.cancellation,
    )
    .sort((a, b) =>
      b.cancellation.updated.localeCompare(a.cancellation.updated),
    );
  const stages = [...new Set(cases.map((b) => b.cancellation.state))];
  const visible = cases.filter(
    (b) => filter === "All" || b.cancellation.state === filter,
  );
  return (
    <section className="paper p-5 space-y-5">
      <h2>Cancellations &amp; refunds</h2>
      <div className="flex flex-wrap gap-6 text-sm">
        <p>
          Awaiting approval{" "}
          <strong>
            {cases.filter((b) => b.cancellation.state === "Requested").length}
          </strong>
        </p>
        {(["JMD", "USD"] as const).map((code) => {
          const group = cases
            .map((b) => b.cancellation)
            .filter((c) => c.currency === code && c.amount);
          const sum = (paid: boolean) =>
            paymentPrice(
              group
                .filter((c) =>
                  paid
                    ? c.state === "Refunded"
                    : [
                        "Approved",
                        "Processing",
                        "Failed",
                        "Manual review",
                      ].includes(c.state),
                )
                .reduce((s, c) => s + (c.amount ?? 0), 0),
              code,
            );
          return group.length ? (
            <div key={code}>
              <p>
                Outstanding <strong>{sum(false)}</strong>
              </p>
              <p>
                Recorded refunds <strong>{sum(true)}</strong>
              </p>
            </div>
          ) : null;
        })}
      </div>
      <Select
        aria-label="Cancellation status"
        value={filter}
        onChange={(e) => set(e.target.value)}
      >
        {["All", ...stages].map((s) => (
          <option key={s}>{s}</option>
        ))}
      </Select>
      <Table>
        <TableHeader>
          <TableRow>
            {["Guest / trip", "Status", "Refund", "Updated", ""].map((h) => (
              <TableHead key={h}>{h}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map((b) => (
            <TableRow key={b.id}>
              <TableCell>
                <button className="text-left" onClick={() => open(b)}>
                  <strong>{b.name}</strong>
                  <br />
                  {b.notes.split("\n")[0]} · {b.date}
                </button>
              </TableCell>
              <TableCell>{b.cancellation.state}</TableCell>
              <TableCell>
                {b.cancellation.state === "Declined"
                  ? "N/A"
                  : refundLabel(
                      b.cancellation.state === "Requested"
                        ? refund(b.payment)
                        : b.cancellation,
                    )}
              </TableCell>
              <TableCell>
                {new Date(b.cancellation.updated).toLocaleDateString()}
              </TableCell>
              <TableCell>
                <Button variant="outline" onClick={() => open(b)}>
                  Review
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {!visible.length && <p>No cancellation requests in this view.</p>}
    </section>
  );
}
export function Manage({
  b,
  submit,
  busy,
}: {
  b: Booking;
  submit: (body: object) => Promise<void>;
  busy: boolean;
}) {
  const [action, set] = useState(""),
    [error, fail] = useState("");
  const c = b.cancellation;
  const options: Record<string, string> = {};
  if (c?.state === "Requested") {
    options.approve = "Approve cancellation";
    options.decline = "Decline request";
  }
  if (
    (!locked(c) || c?.state === "Requested") &&
    !["Cancelled", "Completed"].includes(b.status)
  )
    options.company = "Cancel as Prezzi Tours";
  if (
    c &&
    ["Approved", "Processing", "Failed", "Manual review"].includes(c.state)
  ) {
    if (c.state === "Manual review" && c.amount === null && b.payment)
      options.verify = "Reconcile payment records";
    if (
      c.state !== "Processing" &&
      c.amount &&
      b.payment?.state !== "refunded" &&
      b.payment?.settlement?.state !== "refunded"
    )
      options.process = "Start manual processing";
    if (c.state === "Processing") options.fail = "Report failure";
    if (c.state !== "Manual review") options.review = "Flag for review";
    if (["Processing", "Manual review"].includes(c.state) && c.amount)
      options.record = "Record issued refund";
  }
  if (!c && !Object.keys(options).length) return null;
  return (
    <section className="rounded-xl border border-[#d8e4dc] p-4 space-y-3 text-sm">
      {c ? (
        <CaseStatus c={c} payment={b.payment} />
      ) : (
        <strong>Cancellation management</strong>
      )}
      {!!b.cancellation_log?.length && (
        <details>
          <summary className="cursor-pointer">Activity history</summary>
          {b.cancellation_log.map((e, i) => (
            <div key={i} className="border-t py-2 break-all">
              <strong>
                {e.state} · {new Date(e.updated).toLocaleString()}
              </strong>
              <p>{refundLabel(e)}</p>
              <p>
                {e.actor} · {e.reason}
              </p>
              <p>{e.message}</p>
              <p>{e.note}</p>
              {e.reference && <p>Reference · {e.reference}</p>}
            </div>
          ))}
        </details>
      )}
      {Object.keys(options).length > 0 && (
        <>
          <p>
            No funds move here. Verify each original transaction in WiPay before
            issuing a manual refund. Never refund the same payment twice.
          </p>
          <Select
            aria-label="Cancellation action"
            disabled={busy}
            value={action}
            onChange={(e) => {
              set(e.target.value);
              fail("");
            }}
          >
            <option value="">Choose an action</option>
            {Object.entries(options).map(([a, label]) => (
              <option key={a} value={a}>
                {label}
              </option>
            ))}
          </Select>
          {action && (
            <form
              key={action}
              className="space-y-3"
              onSubmit={async (e) => {
                e.preventDefault();
                if (busy) return;
                const fields = Object.fromEntries(
                  new FormData(e.currentTarget),
                );
                try {
                  await submit({
                    ...fields,
                    id: b.id,
                    version: b.version,
                    cancellation: action,
                    ack: true,
                  });
                } catch {
                  fail(
                    "Update blocked. Refresh and check for a pending checkout or a newer decision before retrying.",
                  );
                }
              }}
            >
              {action === "company" && (
                <Breakdown terms={refund(b.payment, true)} />
              )}
              {action === "verify" && (
                <label>
                  Verified payments before refunds
                  <Select name="verified" required defaultValue="">
                    <option value="" disabled>
                      Select verified charges
                    </option>
                    {!b.payment?.captured &&
                      b.payment?.state !== "paid" &&
                      b.payment?.settlement?.state !== "paid" && (
                        <option value="none">No successful charge</option>
                      )}
                    {b.payment?.settlement?.state !== "paid" && (
                      <option value="initial">Initial payment only</option>
                    )}
                    {b.payment?.settlement && (
                      <option value="both">Deposit and balance</option>
                    )}
                  </Select>
                  Check the original transactions and any refunds in WiPay. Add
                  verification evidence in the internal note.
                </label>
              )}
              {action === "record" && (
                <label>
                  Manual refund reference(s)
                  <Input
                    required
                    minLength={3}
                    maxLength={120}
                    name="reference"
                  />
                </label>
              )}
              <label>
                Message to guest
                <Textarea
                  name="message"
                  maxLength={600}
                  required={["decline", "company"].includes(action)}
                />
              </label>
              <label>
                Internal note
                <Textarea
                  name="note"
                  required={action === "verify"}
                  maxLength={1000}
                />
              </label>
              <label className="flex items-start gap-2">
                <input type="checkbox" required />
                {action === "record" && c
                  ? "I verified that " +
                    refundLabel(c) +
                    " has already been refunded in full across the relevant transactions."
                  : "I confirm this action and the email update to the guest."}
              </label>
              <Button disabled={busy} type="submit">
                {options[action]}
              </Button>
              {error && <p role="alert">{error}</p>}
            </form>
          )}
        </>
      )}
    </section>
  );
}
