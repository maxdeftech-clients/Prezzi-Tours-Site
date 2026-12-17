import { Input } from "./ui/input";
import {
  Dialog,
  DialogTrigger,
  DialogTitle,
  DialogPortal,
  DialogOverlay,
} from "./ui/dialog";
import { Content } from "@radix-ui/react-dialog";
import { PanelClose } from "./ui/overlay-panel";
import { Button } from "./ui/button";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import {
  TOURS,
  PORT_HUBS,
  CHARTER_TIERS,
  FAQ_ITEMS,
  PRO_TRAVELER_TIPS,
} from "../data/toursData";
import { TOUR_POLICIES } from "../data/policiesData";
import type { PortId, PolicySectionId, ScreenView, Tour } from "../types/tours";
import "./site-search.css";

export type SearchActions = {
  page: (page: ScreenView) => void;
  port: (id: Exclude<PortId, "all">) => void;
  faq: (id: string) => void;
  tour: (tour: Tour) => void;
  tips: (id: PortId) => void;
  policy: (id: PolicySectionId) => void;
  contact: () => void;
  plan: () => void;
};
function normalize(value: string) {
  return value
    .normalize("NFD")
    .toLowerCase()
    .replace(/[’'\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
function content(value: unknown): string {
  if (value && typeof value === "object")
    return Object.entries(value)
      .filter(
        ([key]) =>
          !["image", "gallery", "imagePosition", "avatar"].includes(key),
      )
      .map(([, v]) => content(v))
      .join(" ");
  return typeof value === "string" || typeof value === "number"
    ? String(value)
    : "";
}
function entry(
  group: string,
  title: string,
  body: unknown,
  run: (a: SearchActions) => void,
) {
  return {
    group,
    title,
    index: normalize([group, title, content(body)].join(" ")),
    run,
  };
}
const index = [
  entry(
    "Page",
    "Excursions",
    "activities tours attractions pricing adventures",
    (a) => a.page("excursions"),
  ),
  entry(
    "Page",
    "Combos & Charters",
    ["private transportation group transfers", CHARTER_TIERS],
    (a) => a.page("charters"),
  ),
  entry(
    "Page",
    "Ports & Pickups",
    "cruise ships hotels resorts map drive times",
    (a) => a.page("ports"),
  ),
  entry(
    "Page",
    "My Bookings",
    "reservations trip wallet itinerary receipt",
    (a) => a.page("bookings"),
  ),
  entry(
    "Help",
    "Contact Prezzi Tours",
    "telephone phone number call whatsapp 18762165284 18767901243 contact form message instagram tiktok social media",
    (a) => a.contact(),
  ),
  entry("Help", "Plan a trip", "concierge custom inquiry quote", (a) =>
    a.plan(),
  ),
  entry(
    "Page",
    "About Us",
    "our story local heart Jamaican business Montego Bay Saint James Jamaica",
    (a) => a.page("about"),
  ),
  entry("Page", "Home", "Prezzi Tours Jamaica lifetime of memories", (a) =>
    a.page("home"),
  ),
  entry("Help", "Frequently asked questions", "FAQ", (a) =>
    a.faq(FAQ_ITEMS[0].id),
  ),
  ...TOURS.map((t) => entry("Excursion", t.title, t, (a) => a.tour(t))),
  ...PORT_HUBS.map((h) => entry("Pickup", h.name, h, (a) => a.port(h.id))),
  ...TOUR_POLICIES.map((p) =>
    entry("Policy", p.title, p, (a) => a.policy(p.id)),
  ),
  ...FAQ_ITEMS.map((f) => entry("FAQ", f.question, f, (a) => a.faq(f.id))),
  ...PRO_TRAVELER_TIPS.map((t) =>
    entry("Travel tips", t.title, t, (a) => a.tips(t.portId)),
  ),
  ...["Sign in", "Sign up"].map((label) =>
    entry("Account", label, "login register account", () =>
      location.assign("/" + label.toLowerCase().replace(" ", "-")),
    ),
  ),
];
export function SiteSearch({ actions }: { actions: SearchActions }) {
  const navigating = useRef(false);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDivElement>(null),
    input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(""),
    [cursor, setCursor] = useState(0);
  const term = normalize(query);
  const score = (title: string) =>
    normalize(title).startsWith(term)
      ? 2
      : normalize(title).includes(term)
        ? 1
        : 0;
  const hits = term
    ? index
        .filter((x) => term.split(" ").every((w) => x.index.includes(w)))
        .sort((a, b) => score(b.title) - score(a.title))
    : index.slice(0, 6);
  function show() {
    navigating.current = false;
    setCursor(0);
    setQuery("");
    setOpen(true);
    dialog.current?.querySelector("ul")?.scrollTo(0, 0);
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector("[role=dialog]")
      ) {
        e.preventDefault();
        show();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  function choose(i: number) {
    if (!hits[i]) return;
    setOpen(false);
    navigating.current = true;
    hits[i].run(actions);
  }
  return (
    <Dialog open={open} onOpenChange={(v) => (v ? show() : setOpen(false))}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="search-site"
          title="Search site (⌘/Ctrl K)"
          aria-label="Search site"
        >
          <Search size={18} />
        </Button>
      </DialogTrigger>
      <DialogPortal>
        <DialogOverlay />
        <Content
          className="island-search"
          aria-describedby={undefined}
          ref={dialog}
          onCloseAutoFocus={(e) => {
            if (navigating.current) {
              e.preventDefault();
              if (
                !document.querySelector('[role="dialog"]:not(.island-search)')
              )
                document
                  .getElementById("main-content")
                  ?.focus({ preventScroll: true });
            }
          }}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            input.current?.focus();
          }}
        >
          <DialogTitle className="sr-only">Search Prezzi Tours</DialogTitle>
          <div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                choose(cursor);
              }}
            >
              <Search size={21} />
              <Input unstyled
                ref={input}
                placeholder="Search Prezzi Tours"
                aria-label="Search Prezzi Tours"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded="true"
                aria-controls="site-results"
                aria-activedescendant={
                  hits.length ? "result-" + cursor : undefined
                }
                value={query}
                maxLength={120}
                onChange={(e) => {
                  setCursor(0);
                  setQuery(e.target.value);
                  dialog.current?.querySelector("ul")?.scrollTo(0, 0);
                }}
                onKeyDown={(e) => {
                  if (!hits.length || !["ArrowDown", "ArrowUp"].includes(e.key))
                    return;
                  e.preventDefault();
                  const next =
                    (cursor + (e.key === "ArrowDown" ? 1 : -1) + hits.length) %
                    hits.length;
                  setCursor(next);
                  document
                    .getElementById("result-" + next)
                    ?.scrollIntoView({ block: "nearest" });
                }}
              />
              <PanelClose label="Close search" />
            </form>
            <p role="status">
              {term
                ? hits.length
                  ? hits.length + " results"
                  : "No matches. Try a destination or activity."
                : "Quick links"}
            </p>
            <ul role="listbox" id="site-results" aria-label="Search results">
              {hits.map(({ title, group }, i) => (
                <li
                  key={group + title}
                  id={"result-" + i}
                  role="option"
                  aria-selected={i === cursor}
                  onClick={() => choose(i)}
                >
                  <span>
                    <small>{group}</small>
                    {title}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Content>
      </DialogPortal>
    </Dialog>
  );
}
