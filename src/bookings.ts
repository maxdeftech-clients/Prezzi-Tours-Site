import { z } from "zod";
import { TOURS } from "./data/toursData.ts";
export const services: Record<string, { title: string }> = Object.fromEntries([
  ...TOURS.map((t) => [t.id, { title: t.title }]),
  ["combo", { title: "Private charters & combos" }],
]);
export const keys = Object.keys(services);
export const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Jamaica" }).format(
    new Date(),
  );
const field = z.string().trim().min(1).max(180);
const count = z.number().int().min(0).max(500);
export const inquiry = z
  .object({
    id: z.uuid(),
    reference: z.string().regex(/^PT-(CB-)?[0-9]{4}$/),
    date: z.iso.date(),
    guestName: field,
    preferredCurrency: z.enum(["USD", "JMD"]).optional(),
    guestPhone: field.min(7),
    guestEmail: z.email().max(254),
    pickupHub: field,
    adults: count.min(1),
    children: count,
    underFive: count.default(0),
    underFiveCount: count.default(0),
    notes: z.string().max(8000).default(""),
    resortOrShip: z.string().max(300).default(""),
    tourId: field.optional(),
    stops: z.array(field).min(1).max(TOURS.length).optional(),
    tierName: field.optional(),
  })
  .transform((x, ctx) => {
    const tours = TOURS.filter((t) =>
      x.stops ? x.stops.includes(t.title) : t.id === x.tourId,
    );
    if (tours.length !== (x.stops?.length ?? 1)) {
      ctx.addIssue({ code: "custom", message: "Unknown tour" });
      return z.NEVER;
    }
    const estimate = tours.reduce((total, t) => {
      if (t.pricingType === "inquire") return total;
      const childRate =
        x.stops && t.id !== "dunns-river-falls" ? t.priceAdult : t.priceChild;
      return total + x.adults * t.priceAdult + x.children * childRate;
    }, 0);
    const amount = tours.some((t) => t.pricingType === "inquire")
      ? null
      : estimate;
    const free = x.stops ? x.underFive : x.underFiveCount;
    const notes = [
      x.reference,
      "Children: " + (x.children + free) + " (under five: " + free + ")",
      x.preferredCurrency && "Display currency: " + x.preferredCurrency,
      x.tierName,
      x.stops?.join(" · "),
      x.notes,
    ]
      .filter(Boolean)
      .join("\n");
    return {
      id: x.id,
      trip_details: {
        reference: x.reference,
        ...(x.preferredCurrency ? { preferredCurrency: x.preferredCurrency } : {}),
        children: x.children,
        free,
        tier: x.stops ? (x.tierName ?? "Custom combo") : "",
        stops: x.stops ?? [],
        notes: x.notes,
        estimate,
      },
      service: x.stops ? "combo" : tours[0].id,
      date: x.date,
      name: x.guestName,
      email: x.guestEmail,
      phone: x.guestPhone,
      pickup: x.pickupHub,
      destination: x.resortOrShip,
      montego: /montego bay/i.test(x.pickupHub),
      adults: x.adults,
      ages: [] as number[],
      notes,
      amount,
    };
  });
export const statuses = [
  "New",
  "Contacted",
  "Quoted",
  "Confirmed",
  "Completed",
  "Cancelled",
] as const;
export const change = z
  .object({
    id: z.uuid(),
    version: z.number().int().positive(),
    status: z.enum(statuses),
    amount: z.number().min(0).max(9999999).multipleOf(0.01).nullable(),
    internal: z.string().max(3000),
  })
  .refine(
    (x) =>
      x.amount !== null ||
      !["Quoted", "Confirmed", "Completed"].includes(x.status),
  );
export type Booking = z.infer<typeof inquiry> &
  z.infer<typeof change> & { created_at: string; cancellation?: import("./cancellation").Cancellation | null; cancellation_log?:import("./cancellation").Entry[]; merchant_credits?: Record<string,{amount:number;currency:string}>; quote?: import("./quotes").Quote | null; payment?: import("./deposit").Payment | null };
export function childCount(x: Booking) {
  if(x.quote) return x.quote.children;
  return (
    x.ages.length ||
    Number(/^PT-(?:CB-)?[0-9]{4}\nChildren: (\d+)/.exec(x.notes)?.[1] ?? 0)
  );
}
export const money = (n: number | null) =>
  n === null
    ? "Quote needed"
    : n.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
