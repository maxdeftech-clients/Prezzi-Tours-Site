import { AccountLink, configured } from "./Auth";
import { useState } from "react";
import {
  ArrowUpRight,
  ArrowDown,
  CarFront,
  Gift,
  MessageCircle,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "./components/ui/sheet";
import {
  services,
  keys,
  estimate,
  money,
  today,
  inquiry,
  type Service,
} from "./bookings";
import { TOUR_POLICIES } from "./data/policiesData";
import { AboutScreen } from "./components/AboutScreen";
import "./components/landing.css";
const chat = "https://wa.me/18767901243";
function entry(k: Service) {
  return k === "raft"
    ? "Entry included"
    : k === "transfer"
      ? "Rates depend on location."
      : "Pay separately at entry · " + services[k].entry;
}
export default function Tours() {
  const [service, choose] = useState<Service>(),
    [policy, read] = useState<(typeof TOUR_POLICIES)[number]>();
  const [history] = useState(() => {
    try {
      return ["bookings", "charters"]
        .flatMap((k) =>
          JSON.parse(localStorage.getItem("prezzi_tours_" + k + "_v2") || "[]"),
        )
        .map((x) =>
          [x.reference, x.date, x.tourTitle || x.tierName, x.pickupHub].join(
            " · ",
          ),
        );
    } catch {
      return [];
    }
  });
  const about = location.pathname === "/about";
  return (
    <>
      <nav className="wrap flex items-center gap-3 sm:gap-5 py-2 font-semibold text-sm">
        <a href="/" className="mr-auto shrink-0">
          <img
            className="w-16 sm:w-24 h-20 object-contain"
            src="/assets/prezzi-logo-transparent.png"
            alt="Prezzi Tours"
          />
        </a>
        <a className="hidden sm:block" href="/#tours">
          Excursions
        </a>
        <a className="hidden sm:block" href="/about">
          About
        </a>
        <button onClick={() => choose("transfer")}>Private transfers</button>
        {configured ? <AccountLink /> : <a href="/sign-in">Sign in</a>}
        <a href={chat} className="!hidden md:!flex cta">
          <MessageCircle size={18} /> WhatsApp
        </a>
      </nav>
      {about ? (
        <AboutScreen onNavigate={() => location.assign("/#tours")} />
      ) : (
        <main className="wrap">
          <section className="relative overflow-hidden rounded-[2rem] bg-emerald-950 text-white">
            <img
              src="/src/assets/images/tour_bamboo_rafting_1794811647467.jpg"
              className="absolute inset-0 size-full object-cover"
              alt=""
            />
            <div className="relative bg-gradient-to-r from-[#032f28ed] via-[#032f2888] to-transparent px-7 md:px-16 py-20 md:py-28">
              <p className="text-xs uppercase tracking-[.22em] font-bold mb-6">
                Montego Bay · Jamaica
              </p>
              <h1 className="font-[Lora] text-5xl md:text-7xl tracking-tight">
                Your ride to
                <br />
                <i className="text-amber-200">island life.</i>
              </h1>
              <p className="max-w-sm my-6 text-lg">
                From airport arrivals to waterfall climbs, travel with a local
                driver on your own schedule.
              </p>
              <a className="cta !bg-amber-300 !text-emerald-950" href="#tours">
                Explore excursions <ArrowDown size={18} />
              </a>
            </div>
          </section>
          <section id="tours" className="py-14">
            <h2 className="text-4xl font-[Lora]">Choose your excursion</h2>
            <p className="mt-4 max-w-3xl">
              Every excursion includes round-trip transportation and a driver
              who waits during your visit. Prices are in USD for Montego Bay
              pickups. Ask for a quote from other locations. Groups over four
              require an additional fee. Include all children and their ages
              when you inquire.
            </p>
            <p className="flex gap-2 items-center mt-4 font-semibold">
              <Gift size={19} /> Complimentary stop for souvenir shopping
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              {keys
                .filter((k) => k !== "transfer")
                .map((k) => {
                  const s = services[k];
                  return (
                    <button
                      key={k}
                      className="group flex flex-col bg-white overflow-hidden rounded-3xl shadow-sm text-left"
                      onClick={() => choose(k)}
                    >
                      <div className="overflow-hidden w-full">
                        <img
                          alt=""
                          loading="lazy"
                          src={s.image}
                          className="w-full aspect-[1.6] object-cover motion-safe:transition-transform group-hover:scale-105"
                        />
                      </div>
                      <div className="p-6 flex flex-col grow w-full">
                        <small className="uppercase tracking-widest font-bold text-emerald-700">
                          {k === "farm"
                            ? "Cultural experience"
                            : k === "raft" || k === "lagoon"
                              ? "Montego Bay"
                              : "Round-trip transfer"}
                        </small>
                        <h3 className="text-2xl font-semibold mt-2">
                          {s.title}
                        </h3>
                        <p className="my-3 text-sm grow">{entry(k)}</p>
                        <div className="border-t border-stone-200 pt-4 flex items-center gap-2">
                          <b className="text-xl">{money(s.rate)}</b>
                          {k === "raft" ? "per person" : "for 1–4 people"}
                          <ArrowUpRight className="ml-auto" />
                        </div>
                      </div>
                    </button>
                  );
                })}
            </div>
          </section>
          <section className="bg-[#e4efdf] rounded-3xl p-8 md:p-12">
            <CarFront size={36} />
            <h2 className="font-[Lora] text-3xl mt-4">Private transfers</h2>
            <p className="my-4">
              Airport to hotel, hotel to hotel or hotel to airport. Tell us your
              route for a personalized price.
            </p>
            <button className="cta" onClick={() => choose("transfer")}>
              Request a quote <ArrowUpRight size={16} />
            </button>
          </section>
        </main>
      )}
      {history.length > 0 && (
        <details className="wrap py-6">
          <summary className="cursor-pointer">
            Earlier trips saved on this device
          </summary>
          <p>
            These older records are stored only in this browser. Contact us to
            verify availability.
          </p>
          {history.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </details>
      )}
      <footer className="wrap flex flex-wrap gap-5 py-12 text-sm">
        <a href={chat}>WhatsApp +1 876-790-1243</a>
        {TOUR_POLICIES.map((p) => (
          <button key={p.id} onClick={() => read(p)}>
            {p.shortLabel}
          </button>
        ))}
        <a href="/about">About</a>
        <a href="/admin">Admin</a>
      </footer>
      {policy && (
        <Sheet open onOpenChange={() => read(undefined)}>
          <SheetContent className="overflow-auto !w-full sm:!max-w-xl">
            <SheetTitle>{policy.title}</SheetTitle>
            <SheetDescription>{policy.summary}</SheetDescription>
            {policy.clauses.map((c) => (
              <section key={c.heading}>
                <h3 className="font-bold mt-5">{c.heading}</h3>
                {c.body}
              </section>
            ))}
          </SheetContent>
        </Sheet>
      )}
      {service && (
        <RequestForm service={service} close={() => choose(undefined)} />
      )}
    </>
  );
}
function RequestForm({
  service,
  close,
}: {
  service: Service;
  close: () => void;
}) {
  const [id] = useState(() => crypto.randomUUID()),
    [done, finish] = useState(false),
    [busy, set] = useState(false),
    [error, fail] = useState("");
  const [adults, count] = useState("1"),
    [kids, children] = useState("0"),
    [bay, location] = useState(true);
  const n = Number(adults) + Number(kids);
  return (
    <Sheet
      open
      onOpenChange={() => {
        if (!busy) close();
      }}
    >
      <SheetContent className="!w-full sm:!max-w-lg overflow-auto">
        <SheetTitle>{services[service].title}</SheetTitle>
        <SheetDescription>{entry(service)}</SheetDescription>
        {done ? (
          <div className="mt-8 break-words">
            <h2 className="font-bold text-xl">Request received</h2>
            <p className="my-4">
              Save your reference. Prezzi Tours will contact you to confirm
              availability and pricing.
            </p>
            {id}
          </div>
        ) : (
          <form
            className="space-y-4 mt-5"
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const data = inquiry.safeParse({
                ...Object.fromEntries(f),
                id,
                service,
                adults: Number(adults),
                ages: f.getAll("age").map(Number),
                montego: bay,
                destination: f.get("destination") || "",
              });
              if (!data.success) {
                fail(
                  "Check your " +
                    data.error.issues[0].path.join(" ") +
                    " and try again.",
                );
                return;
              }
              set(true);
              fail("");
              try {
                const r = await fetch("/api/bookings", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(data.data),
                });
                if (!r.ok || (await r.json()).id !== id) throw Error();
                finish(true);
                document.querySelector("[role=dialog]")?.scrollTo(0, 0);
              } catch {
                fail(
                  "We could not verify receipt. Retry or contact us on WhatsApp.",
                );
              } finally {
                set(false);
              }
            }}
          >
            <label>
              Travel date
              <input required name="date" type="date" min={today()} />
            </label>
            <label>
              Pickup area
              <select
                value={bay ? "bay" : "other"}
                onChange={(e) => location(e.target.value === "bay")}
              >
                <option value="bay">Montego Bay</option>
                <option value="other">Other location</option>
              </select>
            </label>
            <label>
              Pickup hotel, airport or address
              <input required name="pickup" maxLength={180} />
            </label>
            {service === "transfer" && (
              <label>
                Destination
                <input required name="destination" maxLength={180} />
              </label>
            )}
            <div className="grid grid-cols-2 gap-3">
              <label>
                Adults
                <input
                  required
                  type="number"
                  min={1}
                  max={500}
                  value={adults}
                  onChange={(e) => count(e.target.value)}
                />
              </label>
              <label>
                Children
                <input
                  required
                  type="number"
                  min={0}
                  max={100}
                  value={kids}
                  onChange={(e) => children(e.target.value)}
                />
              </label>
              {Array.from({ length: Math.min(100, Number(kids)) }, (_, i) => (
                <label key={i}>
                  Child {i + 1} age
                  <input required type="number" min="0" max="17" name="age" />
                </label>
              ))}
            </div>
            <label>
              Full name
              <input required name="name" autoComplete="name" maxLength={180} />
            </label>
            <label>
              Email
              <input required type="email" name="email" maxLength={254} />
            </label>
            <label>
              Phone or WhatsApp
              <input required type="tel" name="phone" maxLength={35} />
            </label>
            <label>
              Pickup time, flight details or special requests
              <textarea name="notes" maxLength={1500} />
            </label>
            <div className="rounded-xl bg-emerald-50 p-4">
              <b>Prezzi estimate · {money(estimate(service, n, bay))}</b>
              <p>
                {n > 4 ? "Additional group fee applies. " : ""}We’ll confirm
                your price and availability before booking.
              </p>
            </div>
            <p className="text-xs">
              We store these details to coordinate your trip. No payment is
              taken here.
            </p>
            {error && (
              <p role="alert">
                {error}{" "}
                <a className="underline" href={chat}>
                  WhatsApp
                </a>
              </p>
            )}
            <button className="cta" disabled={busy}>
              {busy ? "Sending…" : "Send request"}
            </button>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}
