import {Manage,Refunds} from "./Refunds";
import {locked} from "./cancellation";
import { QuoteEditor, QuoteCard } from "./components/Quote";
import { quoteLabel } from "./quotes";
import { received } from "./deposit";
import { AdminPaymentTest } from "./AdminPaymentTest";
import { refundTerms } from "./deposit";
import { PaymentReceipt, paymentLabel } from "./components/TripPayment";

import { Input, Select, Textarea } from "./components/ui/input";
import { Button } from "./components/ui/button";
import { Label } from "./components/ui/label";
import "./admin.css";
import { UserButton, useAuth } from "@clerk/react";
import Auth from "./Auth";
import { useEffect, useState } from "react";
import {
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  Search,
  CalendarDays,
} from "lucide-react";
import {
  childCount,
  services,
  keys,
  statuses,
  money,
  today,
  type Booking,
} from "./bookings";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "./components/ui/sheet";
import { UsageMeter } from "./Charts";

import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "./components/ui/table";
import { Analytics } from "./Analytics";
import { PortalHeader } from "./components/PortalHeader";
import { Inbox } from "./Inbox";
export default function Admin() {
  const auth = useAuth();
  if (!auth.isLoaded) return <p className="wrap py-10">Loading sign-in…</p>;
  if (!auth.isSignedIn) return <Auth admin />;
  return <Gate />;
}
function Gate() {
  const auth = useAuth();
  if (!auth.isSignedIn) return null;
  return (
    <Dashboard
      key={auth.userId}
      account={<UserButton />}
      request={async (update, messages) => {
        const token = await auth.getToken();
        const r = await fetch(
          messages ? "/api/bookings?scope=messages" : "/api/bookings",
          {
            method: update ? "PATCH" : "GET",
            headers: {
              Authorization: "Bearer " + token,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(update),
          },
        );
        if (!r.ok)
          throw Error(
            (
              {
                403: "Access restricted to the designated administrator.",
                409: "Booking updated or checkout in progress. Refresh before editing. Active checkouts cannot be repriced.",
                401: "Session unavailable. Sign in again.",
                503: "Server configuration incomplete.",
              } as Record<number, string>
            )[r.status] || "Could not access bookings. Try again.",
          );
        return r.json();
      }}
    />
  );
}
type RequestFn = (update?: object, messages?: boolean) => Promise<any>;
export function Dashboard({
  request,
  account,
}: {
  request: RequestFn;
  account: React.ReactNode;
}) {
  const [tab, switchTab] = useState(new URLSearchParams(window.location.search).get("view")==="refunds"?"Refunds":"Overview");
  const [notice, notify] = useState("");
  const [rows, set] = useState<Booking[]>(),
    [busy, loading] = useState(false),
    [error, fail] = useState("");
  const [from, start] = useState(""),
    [to, end] = useState(""),
    [service, choose] = useState(""),
    [status, filter] = useState(""),
    [paymentFilter, filterPayments] = useState(""),
    [q, search] = useState(""),
    [selected, open] = useState<Booking>(),
    [sort, order] = useState("Newest");
  async function refresh() {
    loading(true);
    fail("");
    try {
      set(await request());
    } catch (e) {
      fail((e as Error).message);
      set(undefined);
    } finally {
      loading(false);
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  useEffect(() => {
    if (!rows || selected || busy || tab === "Inbox") return;
    const sync = () => {
      if (!document.hidden) void refresh();
    };
    const timer = window.setInterval(sync, 60000);
    window.addEventListener("focus", sync);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", sync);
    };
  }, [rows, selected, busy, tab]);
  const range = (rows || []).filter(
    (x) =>
      (!from || x.date >= from) &&
      (!to || x.date <= to) &&
      (!service || x.service === service),
  );
  const active = range.filter((x) => x.status !== "Cancelled");
  const booked = active.filter((x) =>
    ["Confirmed", "Completed"].includes(x.status),
  );
  const sum = (list: Booking[]) =>
    money(list.reduce((n, x) => n + (x.amount ?? 0), 0));
  const pending = active.filter((x) => x.amount === null);
  const day = today();
  const pickups = booked.filter(
    (x) => x.status === "Confirmed" && x.date === day,
  );
  const results = range.filter(
    (x) =>
      (!paymentFilter || paymentLabel(x.payment) === paymentFilter) &&
      (!status ||
        (status === "Priced"
          ? x.status !== "Cancelled" && x.amount !== null
          : status === "Needs pricing"
            ? pending.includes(x)
            : status === "Booked"
              ? booked.includes(x)
              : status === "Active"
                ? active.includes(x)
                : status === "Today’s pickups"
                  ? pickups.includes(x)
                  : status === x.status)) &&
      [x.name, x.phone, x.email, x.id, x.notes, x.pickup]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  const [page, go] = useState(0),
    [reverse, flip] = useState(false);
  useEffect(
    () => go(0),
    [q, status, paymentFilter, from, to, service, sort, reverse, tab],
  );
  const sortFields = ["Guest", "Experience", "Trip date", "Status", "Amount"];
  const title = (x: Booking) => services[x.service]?.title ?? x.service;
  const value = (x: Booking) =>
    sort === "Guest"
      ? x.name
      : sort === "Experience"
        ? title(x)
        : sort === "Trip date"
          ? x.date
          : sort === "Status"
            ? x.status
            : sort === "Amount"
              ? (x.amount ?? -1)
              : x.created_at;
  results.sort((a, b) => {
    const left = value(a),
      right = value(b);
    const diff =
      typeof left === "number" && typeof right === "number"
        ? left - right
        : String(left).localeCompare(String(right), "en", { numeric: true });
    return (
      diff *
      (reverse ? -1 : 1) *
      (sort === "Newest" || sort === "Amount" ? -1 : 1)
    );
  });
  const pages = Math.max(1, Math.ceil(results.length / 8)),
    current = Math.min(page, pages - 1);
  function drill(s: string) {
    filter(s);
    search("");
    filterPayments("");
    switchTab("Bookings");
    go(0);
    window.scrollTo(0, 0);
  }
  const dates = range.map((x) => x.date).sort();
  const first = from || dates[0] || day,
    last = to || dates.at(-1) || day;
  const span = Math.max(
    1,
    1 + (Date.parse(last) - Date.parse(first)) / 86400000,
  );
  const step = Math.ceil(span / 12);
  const formatDate = (d: string) =>
    new Date(d + "T12:00:00Z").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
      ...(span > 365 ? { year: "2-digit" } : {}),
    });
  const trend = active.length
    ? Array.from({ length: Math.ceil(span / step) }, (_, i) => {
        const date = new Date(Date.parse(first) + i * step * 86400000)
          .toISOString()
          .slice(0, 10);
        const inBucket = (x: Booking) =>
          x.date >= date &&
          Date.parse(x.date) < Date.parse(date) + step * 86400000;
        const total = (list: Booking[]) =>
          list.filter(inBucket).reduce((n, x) => n + (x.amount ?? 0), 0);
        return {
          date: formatDate(date),
          estimated: total(active),
          confirmed: total(booked),
        };
      })
    : [];
  const metrics = [
    [
      "Estimated revenue",
      sum(active),
      active.length - pending.length + " priced trips",
      "Priced",
    ],
    [
      "Confirmed revenue",
      sum(booked),
      booked.length + " confirmed or completed",
      "Booked",
    ],
    [
      "Booking requests",
      String(range.length),
      active.reduce((n, x) => n + x.adults + childCount(x), 0) +
        " active guests",
      "",
    ],
    [
      "Today’s pickups",
      String(pickups.length),
      "Montego Bay time",
      "Today’s pickups",
    ],
  ];
  const overview = tab === "Overview";
  return (
    <div className="admin-area office">
      <PortalHeader account={account}>
        <nav aria-label="Administration">
          {["Overview", "Bookings", "Refunds", "Analytics", "Inbox"].map((name) => (
            <Button
              key={name}
              variant="ghost"
              className="island-nav-link"
              aria-current={tab === name ? "page" : undefined}
              onClick={() => {
                notify("");
                switchTab(name);
                filter("");
                filterPayments("");
                search("");
                window.scrollTo(0, 0);
              }}
            >
              {name}
            </Button>
          ))}
        </nav>
      </PortalHeader>
      <main className="frame">
        {tab === "Inbox" && rows ? (
          <Inbox request={(update) => request(update, true)} />
        ) : (
          <>
            <div className="headline">
              <h1>{tab}</h1>
              <div className="dates" style={tab==="Refunds"?{display:"none"}:undefined}>
                <CalendarDays size={16} />
                <span>Trip dates</span>
                <label>
                  <span>From</span>
                  <input
                    aria-label="From"
                    type="date"
                    value={from}
                    max={to}
                    onChange={(e) => start(e.target.value)}
                  />
                </label>
                <span className="range-divider">–</span>
                <label>
                  <span>Until</span>
                  <input
                    aria-label="Until"
                    type="date"
                    min={from}
                    value={to}
                    onChange={(e) => end(e.target.value)}
                  />
                </label>
                {(from || to) && (
                  <button
                    onClick={() => {
                      start("");
                      end("");
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>
              <button
                className="reload"
                aria-label="Refresh bookings"
                disabled={busy}
                onClick={refresh}
              >
                <RefreshCw size={16} className={busy ? "animate-spin" : ""} />
              </button>
            </div>
            {error && <p role="alert">{error}</p>}
            {!rows && !error && <p>Loading bookings…</p>}
            {notice && (
              <p
                role="status"
                className="rounded-xl border border-[#cddfd3] bg-white p-4 my-3"
              >
                {notice}
              </p>
            )}
            {rows && tab==="Refunds" ? <Refunds rows={rows} open={open}/> : rows && (
              <>
                <div className="tools">
                  <select
                    aria-label="Experience"
                    value={service}
                    onChange={(e) => choose(e.target.value)}
                  >
                    <option value="">All experiences</option>
                    {keys.map((k) => (
                      <option value={k} key={k}>
                        {services[k].title}
                      </option>
                    ))}
                  </select>
                  {tab === "Bookings" ? (
                    <select
                      aria-label="Payment status"
                      value={paymentFilter}
                      onChange={(e) => filterPayments(e.target.value)}
                    >
                      <option value="">All payment statuses</option>
                      {[
                        "Unpaid",
                        "Deposit paid",
                        "Paid in full",
                        "Payment declined",
                        "Payment under review",
                        "Refund processed",
                      ].map((label) => (
                        <option key={label}>{label}</option>
                      ))}
                    </select>
                  ) : (
                    <span>USD · Jamaica</span>
                  )}
                </div>
                {tab === "Overview" && <AdminPaymentTest />}
                {tab !== "Inbox" && range.some((x) => x.payment) && (
                  <section className="paper mb-4 p-5 flex flex-wrap items-center gap-x-8 gap-y-3">
                    <h2>Customer payments</h2>
                    {(["USD", "JMD"] as const).map((code) => {
                      const paid = range.filter(
                        (x) =>
                          x.payment?.state === "paid" &&
                          x.payment.currency === code,
                      );
                      const cents = paid.reduce(
                        (sum, x) =>
                          sum + Math.round(received(x.payment!) * 100),
                        0,
                      );
                      return (
                        <div key={code} className="tabular-nums">
                          <strong>
                            {code}{" "}
                            {(cents / 100).toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                            })}
                          </strong>
                          <span className="ml-2 text-xs">
                            {paid.length} paid
                          </span>
                        </div>
                      );
                    })}
                    <div className="basis-full flex flex-wrap gap-2 border-t border-[#dce5dc] pt-3">
                      <span>WiPay credits in JMD</span>
                      <strong>
                        {(() => {
                          const credits = range
                            .flatMap((r) =>
                              Object.values(r.merchant_credits ?? {}),
                            )
                            .filter((c) => c.currency === "JMD");
                          return credits.length
                            ? (
                                credits.reduce(
                                  (sum, c) => sum + Math.round(c.amount * 100),
                                  0,
                                ) / 100
                              ).toLocaleString("en-US", {
                                minimumFractionDigits: 2,
                              })
                            : "Not reported";
                        })()}
                      </strong>
                      <span className="text-xs self-center">
                        As reported at payment, before later refunds or
                        adjustments
                      </span>
                    </div>
                  </section>
                )}
                {tab !== "Bookings" && (
                  <Analytics
                    metrics={metrics}
                    rows={range}
                    trend={trend}
                    select={drill}
                    interval={
                      step > 1
                        ? step + "-day intervals from " + formatDate(first)
                        : "Daily totals"
                    }
                  />
                )}
                {tab === "Analytics" ? (
                  <section className="paper">
                    <h2>Experience performance</h2>
                    <p>Ranked by estimated revenue · Active requests only</p>
                    {keys
                      .map((k) => ({
                        k,
                        list: active.filter((x) => x.service === k),
                      }))
                      .filter((a) => a.list.length)
                      .map((a) => ({
                        ...a,
                        total: a.list.reduce((n, x) => n + (x.amount ?? 0), 0),
                      }))
                      .sort((a, b) => b.total - a.total)
                      .map(({ k, list }) => (
                        <button
                          className="rank"
                          key={k}
                          onClick={() => {
                            choose(k);
                            drill("Active");
                          }}
                        >
                          <span>
                            {services[k].title}
                            <UsageMeter
                              value={list.length}
                              max={active.length}
                            />
                          </span>
                          <span>{list.length} requests</span>
                          <b>{sum(list)}</b>
                        </button>
                      ))}
                    {!active.length && <p>No active bookings.</p>}
                  </section>
                ) : (
                  <section className="paper ledger">
                    <div className="bar">
                      <h2>
                        {overview ? "Recent bookings" : "Booking register"}
                      </h2>
                      <label>
                        <Search size={16} />
                        <input
                          type="search"
                          aria-label="Search bookings"
                          placeholder="Guest, phone or reference"
                          value={q}
                          onChange={(e) => search(e.target.value)}
                        />
                      </label>
                      <select
                        aria-label="Booking status"
                        value={status}
                        onChange={(e) => filter(e.target.value)}
                      >
                        <option value="">All booking statuses</option>
                        {[
                          ...statuses,
                          "Needs pricing",
                          "Priced",
                          "Today’s pickups",
                          "Booked",
                          "Active",
                        ].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div className="compact-sort">
                      <select
                        aria-label="Sort bookings"
                        value={sort}
                        onChange={(e) => {
                          order(e.target.value);
                          flip(false);
                        }}
                      >
                        {["Newest", ...sortFields].map((field) => (
                          <option key={field} value={field}>
                            Sort by {field.toLowerCase()}
                          </option>
                        ))}
                      </select>
                      <Button
                        variant="outline"
                        aria-label="Reverse sort direction"
                        onClick={() => flip(!reverse)}
                      >
                        {reverse !== (sort === "Newest" || sort === "Amount")
                          ? "Descending"
                          : "Ascending"}
                      </Button>
                    </div>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {sortFields.map((s) => (
                            <TableHead
                              key={s}
                              aria-sort={
                                sort === s
                                  ? reverse !== (s === "Amount")
                                    ? "descending"
                                    : "ascending"
                                  : "none"
                              }
                            >
                              <button
                                onClick={() => {
                                  flip(sort === s ? !reverse : false);
                                  order(s);
                                }}
                              >
                                {s}
                                {sort === s && (
                                  <span className="sort-direction">
                                    {reverse !== (s === "Amount")
                                      ? "Desc"
                                      : "Asc"}
                                  </span>
                                )}
                              </button>
                            </TableHead>
                          ))}
                          <TableHead>
                            <span className="sr-only">Open</span>
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {results
                          .slice(current * 8, current * 8 + 8)
                          .map((x) => (
                            <TableRow key={x.id} onClick={() => open(x)}>
                              <TableCell>
                                <button onClick={() => open(x)}>
                                  <b>{x.name}</b>
                                  <small>
                                    {x.notes.match(/^PT-(?:CB-)?\d{4}/)?.[0] ||
                                      x.email}
                                  </small>
                                </button>
                              </TableCell>
                              <TableCell>
                                {title(x)}
                                <small>{x.adults + childCount(x)} guests</small>
                              </TableCell>
                              <TableCell>
                                {new Date(
                                  x.date + "T12:00Z",
                                ).toLocaleDateString("en-GB", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                  timeZone: "UTC",
                                })}
                              </TableCell>
                              <TableCell>
                                <span className="badge" data-state={x.status}>
                                  {x.status}
                                </span>
                                {x.quote && (
                                  <small>{quoteLabel(x.quote)}</small>
                                )}
                              </TableCell>
                              <TableCell>
                                <b>{money(x.amount)}</b>
                                <div className="text-xs mt-1">
                                  Payment · {paymentLabel(x.payment)}
                                </div>
                              </TableCell>
                              <TableCell>
                                <span className="open-booking">View</span>
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                    {!results.length && (
                      <div className="single">
                        {rows.length
                          ? "No bookings match these filters."
                          : "New requests will appear here."}
                      </div>
                    )}
                    <footer>
                      {results.length} bookings{" "}
                      {sort !== "Newest" && (
                        <button
                          onClick={() => {
                            order("Newest");
                            flip(false);
                          }}
                        >
                          Reset sort
                        </button>
                      )}
                      <button
                        aria-label="Previous page"
                        disabled={!current}
                        onClick={() => go(current - 1)}
                      >
                        <ChevronLeft size={16} />
                      </button>
                      {current + 1} / {pages}
                      <button
                        aria-label="Next page"
                        disabled={current + 1 >= pages}
                        onClick={() => go(current + 1)}
                      >
                        <ChevronRight size={16} />
                      </button>
                    </footer>
                  </section>
                )}
              </>
            )}
            {selected && (
              <Editor
                x={selected}
                request={request}
                close={() => open(undefined)}
                saved={(updated) => {
                  notify(
                    updated.quote && updated.quote.id !== selected.quote?.id
                      ? "Quote saved and queued for email to " + updated.email
                      : "Booking updated.",
                  );
                  set(rows?.map((x) => (x.id === updated.id ? updated : x)));
                  open(undefined);
                }}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
function Editor({
  x,
  request,
  close,
  saved,
}: {
  x: Booking;
  request: RequestFn;
  close: () => void;
  saved: (x: Booking) => void;
}) {
  const [writing, compose] = useState(false);
  const [error, fail] = useState(""),
    [busy, set] = useState(false),
    [status, choose] = useState<string>(x.status);
  return (
    <Sheet
      open
      onOpenChange={() => {
        if (!busy) close();
      }}
    >
      <SheetContent className="admin-area !w-full sm:!max-w-lg overflow-auto space-y-4 break-words">
        <SheetTitle>{x.name}</SheetTitle>
        {x.payment ? (
          <PaymentReceipt cancelled={x.status==="Cancelled"} payment={x.payment} completed={x.status === "Completed" || x.status==="Cancelled"} />
        ) : (
          <p className="text-sm leading-relaxed">{refundTerms}</p>
        )}
        <Manage b={x} busy={busy} submit={async body=>{
          set(true)
          try{saved(await request(body))}finally{set(false)}
        }}/>
        {x.merchant_credits && (
          <section className="rounded-xl border border-[#dce5dc] p-4 space-y-2">
            <h3 className="font-semibold">Credited by WiPay</h3>
            {Object.entries(x.merchant_credits).map(([phase, credit]) => (
              <div key={phase} className="flex flex-wrap justify-between gap-2">
                <span>
                  {phase === "full"
                    ? "Full payment"
                    : phase === "balance"
                      ? "Balance"
                      : "Deposit"}
                </span>
                <strong>
                  {credit.currency}{" "}
                  {credit.amount.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                  })}
                </strong>
              </div>
            ))}
          </section>
        )}
        <SheetDescription>
          {services[x.service]?.title ?? x.service} · {x.date}
        </SheetDescription>
        <p>
          {x.id}
          <br />
          Received {new Date(x.created_at).toLocaleString()}
        </p>
        <p>
          <a className="underline" href={"mailto:" + x.email}>
            {x.email}
          </a>
          <br />
          <a className="underline" href={"tel:" + x.phone}>
            {x.phone}
          </a>
        </p>
        <p>
          Pickup · {x.pickup}
          <br />
          {x.destination && "To " + x.destination}
        </p>
        <p>
          {x.adults} adults · {childCount(x)} children{" "}
          {x.ages.length > 0 && "(ages " + x.ages.join(", ") + ")"}
        </p>
        <p className="whitespace-pre-wrap">{x.notes}</p>
        {x.quote && !writing && <QuoteCard q={x.quote} />}
        {!x.payment && <p>Payment · Unpaid</p>}
        {!locked(x.cancellation) && ["New", "Contacted", "Quoted"].includes(x.status) &&
          !x.payment?.captured && (
            <Button
              type="button"
              disabled={busy}
              variant="outline"
              className="w-full"
              onClick={() => compose(!writing)}
            >
              {writing
                ? "Back to booking"
                : x.quote
                  ? "Revise quote"
                  : "Create quote"}
            </Button>
          )}
        {writing ? (
          <>
            <QuoteEditor
              booking={x}
              busy={busy}
              send={async (proposal) => {
                set(true);
                fail("");
                try {
                  saved(
                    await request({
                      id: x.id,
                      version: x.version,
                      internal: x.internal,
                      proposal,
                    }),
                  );
                } catch (err) {
                  fail((err as Error).message);
                } finally {
                  set(false);
                }
              }}
            />
            {error && <p role="alert">{error}</p>}
          </>
        ) : (
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              set(true);
              fail("");
              const data = new FormData(e.currentTarget);
              try {
                saved(
                  await request({
                    id: x.id,
                    version: x.version,
                    status,
                    internal: data.get("internal"),
                    amount: x.amount,
                  }),
                );
              } catch (err) {
                fail((err as Error).message);
              } finally {
                set(false);
              }
            }}
          >
            <Label>
              Booking status
              <Select value={status} onChange={(e) => choose(e.target.value)}>
                {statuses.filter(s=>locked(x.cancellation)||x.status==="Cancelled"?s===x.status:s!=="Cancelled")
                  .filter((s) =>
                    !x.quote
                      ? s !== "Quoted" || x.status === "Quoted"
                      : x.payment?.captured
                        ? ["Confirmed", "Completed", "Cancelled"].includes(s)
                        : [x.status, "Cancelled"].includes(s),
                  )
                  .map((s) => (
                    <option key={s}>{s}</option>
                  ))}
              </Select>
            </Label>
            <div>Trip total · {money(x.amount)}</div>
            <Label>
              Internal notes
              <Textarea
                rows={5}
                name="internal"
                defaultValue={x.internal}
                maxLength={3000}
              />
            </Label>
            {error && <p role="alert">{error}</p>}
            <Button type="submit" className="cta h-auto" disabled={busy}>
              Save changes
            </Button>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}
