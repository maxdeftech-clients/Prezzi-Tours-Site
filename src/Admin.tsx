import "./admin.css";
import { UserButton, useAuth } from "@clerk/react";
import Auth from "./Auth";
import { useEffect, useState } from "react";
import { RefreshCw, ArrowUpRight, ChevronRight } from "lucide-react";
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
import { DonutChart, UsageMeter } from "./Charts";

export default function Admin() {
  const auth = useAuth();
  if (!auth.isLoaded) return <p className="wrap py-10">Loading sign-in…</p>;
  if (!auth.isSignedIn) return <Auth admin />;
  return (
    <div className="admin-area bg-[#f3f6f4] min-h-screen pb-20 text-sm text-[#153c35]">
      <header className="bg-[#093e35] text-white">
        <div className="wrap flex items-center gap-3 py-4">
          <img src="/assets/prezzi-favicon.png" className="size-10" alt="" />
          <b className="text-lg">Prezzi Tours</b> / Admin{" "}
          <a className="ml-auto flex gap-1" href="/">
            View site <ArrowUpRight size={16} />
          </a>
        </div>
      </header>
      <Gate />
    </div>
  );
}
function Gate() {
  const auth = useAuth();
  if (!auth.isSignedIn) return null;
  return (
    <Dashboard
      key={auth.userId}
      account={<UserButton />}
      request={async (update) => {
        const token = await auth.getToken();
        const r = await fetch("/api/bookings", {
          method: update ? "PATCH" : "GET",
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(update),
        });
        if (!r.ok)
          throw Error(
            (
              {
                403: "Access restricted to the designated administrator.",
                409: "Booking changed. Close and refresh before editing.",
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
type RequestFn = (update?: object) => Promise<any>;
export function Dashboard({
  request,
  account,
}: {
  request: RequestFn;
  account: React.ReactNode;
}) {
  const [rows, set] = useState<Booking[]>(),
    [busy, loading] = useState(false),
    [error, fail] = useState("");
  const [from, start] = useState(""),
    [to, end] = useState(""),
    [service, choose] = useState(""),
    [status, filter] = useState(""),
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
      (!status ||
        (status === "Needs pricing"
          ? pending.includes(x)
          : status === "Today’s pickups"
            ? pickups.includes(x)
            : status === x.status)) &&
      [x.name, x.phone, x.email, x.id, x.notes, x.pickup]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  if (sort === "Trip date")
    results.sort((a, b) => a.date.localeCompare(b.date));
  function drill(s: string) {
    filter(s);
    search("");
    document.getElementById("requests")?.scrollIntoView();
  }
  return (
    <main className="wrap space-y-5 py-8">
      <div className="flex gap-4 items-center">
        <h1 className="mr-auto">Booking overview</h1>
        <button
          className="flex gap-2"
          disabled={busy || !!selected}
          onClick={refresh}
        >
          <RefreshCw size={17} className={busy ? "animate-spin" : ""} />
          Refresh
        </button>
        {account}
      </div>
      {error && <p role="alert">{error}</p>}
      {rows && (
        <>
          <div className="flex flex-wrap items-end gap-3">
            <label>
              Trip from
              <input
                type="date"
                value={from}
                max={to}
                onChange={(e) => start(e.target.value)}
              />
            </label>
            <label>
              Through
              <input
                type="date"
                value={to}
                min={from}
                onChange={(e) => end(e.target.value)}
              />
            </label>
            <select
              aria-label="Service"
              className="max-w-xs"
              value={service}
              onChange={(e) => choose(e.target.value)}
            >
              <option value="">All services</option>
              {keys.map((k) => (
                <option value={k} key={k}>
                  {services[k].title}
                </option>
              ))}
            </select>
            <button
              className="py-3 underline"
              onClick={() => {
                start(today());
                end("");
              }}
            >
              Upcoming
            </button>
            <button
              className="py-3"
              onClick={() => {
                start("");
                end("");
                choose("");
                filter("");
                search("");
              }}
            >
              Reset
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              [
                "Estimated revenue",
                sum(active),
                "All active estimates & quotes",
              ],
              ["Booked revenue", sum(booked), "Confirmed & completed"],
              ["Needs pricing", pending.length, "Excluded from estimates"],
              [
                "Guests",
                active.reduce((n, x) => n + x.adults + childCount(x), 0),
                "Across " + active.length + " active trips",
              ],
            ].map(([title, num, sub], i) => (
              <div
                key={title}
                className={
                  "panel " + (i === 0 ? "!bg-[#09493d] text-white" : "")
                }
              >
                {title}
                <div className="text-3xl font-bold my-2">{num}</div>
                <small className="opacity-75">{sub}</small>
              </div>
            ))}
          </div>
          <p className="text-xs">
            USD · Excludes cancellations and separately paid entry. Amounts
            reflect estimates. Payment collection is outside this dashboard.
          </p>
          <section className="panel">
            <h2>Daily operations</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                [
                  "New",
                  range.filter((x) => x.status === "New").length,
                  "Awaiting first contact",
                ],
                ["Needs pricing", pending.length, "Trips without a quote"],
                ["Today’s pickups", pickups.length, "Confirmed · Jamaica time"],
              ].map(([label, value, hint]) => (
                <button
                  key={label}
                  className="rounded-xl p-3 bg-emerald-50 text-left hover:bg-emerald-100"
                  onClick={() => drill(String(label))}
                >
                  <span className="flex justify-between gap-1">
                    {label}
                    <ArrowUpRight size={16} />
                  </span>
                  <strong className="block text-2xl my-1">{value}</strong>
                  <small>{hint}</small>
                </button>
              ))}
              <div className="p-3">
                Booking conversion
                <strong className="block text-2xl my-1">
                  {range.length
                    ? Math.round((booked.length * 100) / range.length) + "%"
                    : "—"}
                </strong>
                <small>
                  {booked.length} confirmed or completed out of {range.length}{" "}
                  requests
                </small>
              </div>
            </div>
          </section>
          <div className="grid lg:grid-cols-2 gap-4">
            <section className="panel">
              <h2>Booking status</h2>
              <DonutChart rows={range} select={drill} />
            </section>
            <section className="panel">
              <h2>Revenue by service</h2>
              {keys
                .filter((k) => active.some((x) => x.service === k))
                .map((k) => {
                  const list = active.filter((x) => x.service === k);
                  const total = (arr: Booking[]) =>
                    arr.reduce((n, x) => n + (x.amount || 0), 0);
                  return (
                    <button
                      className="block w-full mb-3 text-left"
                      key={k}
                      onClick={() => choose(k)}
                    >
                      <b className="float-right">{sum(list)}</b>
                      {services[k].title} · {list.length}
                      <UsageMeter value={total(list)} max={total(active)} />
                    </button>
                  );
                })}
              {!active.length && <p>No active trips in this period.</p>}
            </section>
          </div>
          <section className="panel" id="requests">
            <h2>Booking requests ({results.length})</h2>
            <div className="flex flex-wrap sm:flex-nowrap gap-2 mb-4">
              <input
                type="search"
                placeholder="Search guest, contact, pickup or reference"
                value={q}
                onChange={(e) => search(e.target.value)}
              />
              <select
                aria-label="Status"
                className="sm:max-w-44"
                value={status}
                onChange={(e) => filter(e.target.value)}
              >
                <option value="">All statuses</option>
                <option>Needs pricing</option>
                <option>Today’s pickups</option>
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <select
                aria-label="Sort"
                className="sm:max-w-40"
                value={sort}
                onChange={(e) => order(e.target.value)}
              >
                <option>Newest</option>
                <option>Trip date</option>
              </select>
            </div>
            {results.map((x) => (
              <button
                key={x.id}
                disabled={busy}
                onClick={() => open(x)}
                className="grid grid-cols-2 lg:grid-cols-[1fr_1.5fr_1fr_1fr_1fr_auto] items-center text-left gap-2 py-4 border-t border-stone-200 w-full hover:bg-emerald-50 break-words"
              >
                <b>{x.name}</b>
                <span>{services[x.service]?.title ?? x.service}</span>
                <span>{x.date}</span>
                <span className="rounded-full bg-stone-100 w-fit px-3 py-1">
                  {x.status}
                </span>
                <b>{money(x.amount)}</b>
                <ChevronRight size={16} />
              </button>
            ))}
            {!results.length && (
              <p className="py-8 text-center">No matching requests.</p>
            )}
          </section>
        </>
      )}
      {selected && (
        <Editor
          x={selected}
          request={request}
          close={() => open(undefined)}
          saved={(updated) => {
            set(rows?.map((x) => (x.id === updated.id ? updated : x)));
            open(undefined);
          }}
        />
      )}
    </main>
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
                  amount:
                    data.get("amount") === ""
                      ? null
                      : Number(data.get("amount")),
                }),
              );
            } catch (err) {
              fail((err as Error).message);
            } finally {
              set(false);
            }
          }}
        >
          <label>
            Status
            <select value={status} onChange={(e) => choose(e.target.value)}>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Prezzi quote (USD)
            <input
              type="number"
              min="0"
              max="9999999"
              step=".01"
              name="amount"
              required={["Quoted", "Confirmed", "Completed"].includes(status)}
              defaultValue={x.amount ?? ""}
            />
          </label>
          <label>
            Internal notes
            <textarea
              rows={5}
              name="internal"
              defaultValue={x.internal}
              maxLength={3000}
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="cta" disabled={busy}>
            Save changes
          </button>
          <p>Contact the guest separately to share a quote or confirmation.</p>
        </form>
      </SheetContent>
    </Sheet>
  );
}
