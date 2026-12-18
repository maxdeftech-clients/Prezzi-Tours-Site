import { PaymentReceipt } from "./components/TripPayment";
import { PortalHeader } from "./components/PortalHeader";
import { useAuth, useUser, useClerk, UserButton } from "@clerk/react";
import { useEffect, useState } from "react";
import {
  MapPin,
  MessageCircle,
  Compass,
  UserRound,
  Users,
  Mail,
} from "lucide-react";
import { SlidingNumber } from "@animate-ui/react/primitives/texts/sliding-number";
import { useReducedMotion } from "motion/react";
import { BookingsScreen } from "./components/BookingsScreen";
import { Button } from "./components/ui/button";
import { Card, CardContent } from "./components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { OptimizedImage } from "./components/OptimizedImage";
import { Calendar } from "./components/ui/calendar-icon";
import { useTrips, type Session } from "./useTrips";
import { useCurrency } from "./context/CurrencyContext";
import { CONTACT_LINES, TOURS } from "./data/toursData";
import { today } from "./bookings";
import "./customer.css";

export default function Customer() {
  const auth = useAuth();
  if (!auth.isLoaded)
    return (
      <p role="status" className="p-10 text-center">
        Loading your account…
      </p>
    );
  return <Gate key={auth.userId ?? "guest"} session={auth} />;
}
function Gate({ session }: { session: Session }) {
  const [status, set] = useState("checking");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!session.userId) {
      location.replace("/sign-in?view=customer");
      return;
    }
    let alive = true;
    async function check() {
      const token = await session.getToken();
      if (!token) throw Error();
      const res = await fetch("/api/bookings?scope=role", {
        headers: { Authorization: "Bearer " + token },
        cache: "no-store",
      });
      if (!res.ok) throw Error();
      const data = await res.json();
      if (typeof data.admin !== "boolean") throw Error();
      if (!alive) return;
      if (data.admin) location.replace("/admin");
      else set("customer");
    }
    void check().catch(() => {
      if (alive) set("error");
    });
    return () => {
      alive = false;
    };
  }, [session.userId, attempt]);
  if (status === "customer") return <Portal session={session} />;
  return (
    <div className="p-10 text-center space-y-4" role="status">
      {status === "error" ? (
        <>
          <p>We couldn’t open your dashboard.</p>
          <Button
            onClick={() => {
              set("checking");
              retry((n) => n + 1);
            }}
          >
            Try again
          </Button>{" "}
          <a href="/">Return home</a>
        </>
      ) : (
        "Opening your dashboard…"
      )}
    </div>
  );
}
const dateLabel = (date: string) =>
  new Date(date + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "America/Jamaica",
  });
function Portal({ session }: { session: Session }) {
  const { user } = useUser();
  const clerk = useClerk();
  const trips = useTrips(session, true);
  const { currency, setCurrency } = useCurrency();
  const reduced = useReducedMotion();
  const [filter, setFilter] = useState("All bookings");
  const [tab, select] = useState("overview");
  const records = [...trips.tours, ...trips.combos].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  const next = records.find(
    (r) => r.status === "Confirmed" && r.date >= today(),
  );
  const pending = records.filter((r) =>
    ["New", "Quoted", "Contacted"].includes(r.status ?? ""),
  );
  const upcoming = records.filter(
    (r) => r.status === "Confirmed" && r.date >= today(),
  );
  const reviews = records.filter(
    (r) =>
      r.cancellation?.state!=="Requested" && r.status === "Quoted" &&
      r.quote?.state === "sent" &&
      Date.parse(r.quote.expires) > Date.now(),
  );
  const balances = records.filter(
    (r) =>
      r.cancellation?.state!=="Requested" && r.payment?.state === "paid" && r.payment.balance>0 &&
      (!r.payment.settlement || r.payment.settlement.state === "failed") &&
      r.status !== "Cancelled",
  );
  const filtered =
    filter === "Upcoming"
      ? upcoming
      : filter === "Quotes to review"
        ? reviews
        : filter === "Balances due"
          ? balances
          : filter === "Pending requests"
            ? pending
            : records;
  const title = next
    ? "tourTitle" in next
      ? next.tourTitle
      : next.tierName
    : "Find your next excursion";
  const image =
    next &&
    ("tourId" in next
      ? (next.tourImage ?? TOURS.find((t) => t.id === next.tourId)?.image)
      : "stops" in next
        ? TOURS.find((t) => t.title === next.stops[0])?.image
        : null);
  const count =
    next &&
    ("passengers" in next
      ? next.passengers
      : next.adults + next.children + (next.underFiveCount ?? 0));
  function change(value: string, scope = "All bookings") {
    setFilter(scope);
    select(value);
    window.scrollTo(0, 0);
  }
  const explore = "/?view=excursions";
  return (
    <Tabs value={tab} onValueChange={change} className="customer trip-planner">
      <PortalHeader account={<UserButton />}>
        <TabsList aria-label="Customer portal">
          {["Overview", "My bookings", "Profile"].map((label, i) => (
            <TabsTrigger
              key={label}
              value={["overview", "bookings", "profile"][i]}
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </PortalHeader>
      <main className="mx-auto max-w-[1200px]">
        <TabsContent value="overview" className="customer-pane">
          <span className="planner-label">Customer portal</span>
          <h1>Welcome{user?.firstName ? ", " + user.firstName : ""}</h1>
          {trips.loading ? (
            <p role="status">Loading trips…</p>
          ) : trips.error ? (
            <div role="alert">
              Unable to refresh your trips.{" "}
              <Button onClick={trips.refresh}>Try again</Button>
            </div>
          ) : (
            <div className="customer-grid">
              <Card className="p-0 gap-0">
                <OptimizedImage
                  src={
                    image ||
                    "/src/assets/images/tour_bamboo_rafting_1794811647467.jpg"
                  }
                  alt=""
                  loading="eager"
                  sizes="(max-width:800px) 100vw, 730px"
                  className="w-full aspect-[2.3] object-cover object-[center_30%]"
                />
                <CardContent className="p-6 space-y-4">
                  <span className="planner-label">
                    {next ? "Next confirmed trip" : "Explore Jamaica"}
                  </span>
                  <h2>{title}</h2>
                  {next?.payment && <PaymentReceipt payment={next.payment} />}
                  {next ? (
                    <>
                      <div className="flex gap-4 flex-wrap">
                        <span>
                          <Calendar size={17} />
                          {dateLabel(next.date)}
                        </span>
                        <span>
                          <Users />
                          {count} {count === 1 ? "guest" : "guests"}
                        </span>
                        <span>
                          <MapPin />
                          {next.pickupHub}
                        </span>
                      </div>
                      <Button onClick={() => change("bookings")}>
                        View bookings and PDFs
                      </Button>
                    </>
                  ) : (
                    <>
                      <p>
                        {pending.length
                          ? "You have requests awaiting confirmation. Check My bookings for the latest details."
                          : "Browse island tours or combine your favourite activities into a private trip."}
                      </p>
                      <div className="flex gap-2 flex-wrap">
                        <Button asChild>
                          <a href={explore}>
                            <Compass />
                            Excursions
                          </a>
                        </Button>
                        <Button variant="outline" asChild>
                          <a href="/?view=charters">Build a combo</a>
                        </Button>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
              <div className="grid gap-5">
                <Card>
                  <CardContent>
                    <h2>My trips</h2>
                    {[
                      ["Upcoming", upcoming.length],
                      ["Pending requests", pending.length],
                      ["Quotes to review", reviews.length],
                      ["Balances due", balances.length],
                      ["All bookings", records.length],
                    ].map(([label, n]) => (
                      <button
                        key={label}
                        className="flex w-full items-center justify-between border-b py-4 last:border-0"
                        onClick={() => change("bookings", String(label))}
                      >
                        <span>{label}</span>
                        <strong>
                          {reduced ? (
                            n
                          ) : (
                            <SlidingNumber initiallyStable number={Number(n)} />
                          )}
                        </strong>
                      </button>
                    ))}
                  </CardContent>
                </Card>
                <Card className="trip-support">
                  <CardContent className="space-y-4">
                    <h2>Trip support</h2>
                    <p>Ask about pickups, dates or a change to your plans.</p>
                    {CONTACT_LINES.map((l) => (
                      <a
                        key={l.number}
                        className="flex gap-2 items-center hover:underline"
                        href={"https://wa.me/" + l.number}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MessageCircle />
                        {l.label} · {l.display}
                      </a>
                    ))}
                    <Button
                      asChild
                      variant="outline"
                      className="text-[#124636]"
                    >
                      <a href="/?view=contact">
                        <Mail />
                        Contact us
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </TabsContent>
        <TabsContent value="bookings">
          {filter !== "All bookings" && (
            <div className="px-5 pt-6 flex items-center gap-4">
              <strong>{filter}</strong>
              <Button
                variant="outline"
                onClick={() => setFilter("All bookings")}
              >
                Show all
              </Button>
            </div>
          )}
          <BookingsScreen
            account
            bookings={trips.tours.filter((x) => filtered.includes(x))}
            charters={trips.combos.filter((x) => filtered.includes(x))}
            loading={trips.loading}
            error={trips.error}
            refresh={trips.refresh}
            onCancelBooking={() => {}}
            onExploreExcursions={() => location.assign(explore)}
          />
        </TabsContent>
        <TabsContent value="profile" className="customer-pane">
          <span className="planner-label">Customer portal</span>
          <h1>Profile</h1>
          <div className="customer-grid">
            <Card>
              <CardContent className="space-y-4">
                <h2>{user?.fullName || "Your account"}</h2>
                <p>{user?.primaryEmailAddress?.emailAddress}</p>
                <p>
                  Use your verified primary email to see matching guest
                  bookings.
                </p>
                <Button onClick={() => clerk.openUserProfile()}>
                  <UserRound />
                  Manage account
                </Button>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-4">
                <h2>Display currency</h2>
                <p>Choose how prices appear on this device.</p>
                <div className="flex gap-3">
                  {(["USD", "JMD"] as const).map((c) => (
                    <Button
                      key={c}
                      aria-pressed={currency === c}
                      variant={currency === c ? "default" : "outline"}
                      onClick={() => setCurrency(c)}
                    >
                      {c}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </main>
    </Tabs>
  );
}
