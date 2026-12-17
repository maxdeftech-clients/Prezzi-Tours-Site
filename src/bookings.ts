import { z } from "zod";
export const services = {
  falls: {
    title: "Dunn’s River Falls",
    rate: 200,
    entry: "$25 per person · $17 for ages 4–12",
    image:
      "/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.41.09_PM_6b4192a8.jpeg",
  },
  blue: {
    title: "Blue Hole",
    rate: 240,
    entry: "$25 per person · $15 for ages 10 and under",
    image: "/src/assets/images/hero_jamaica_waterfall_1794811645114.jpg",
  },
  lagoon: {
    title: "Mystic Luminous Lagoon",
    rate: 110,
    entry: "$25 per person",
    image: "/src/assets/images/tour_luminous_lagoon_1794811648006.jpg",
  },
  atv: {
    title: "ATV Adventure",
    rate: 60,
    entry: "$120 per person for the ATV experience",
    image:
      "/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.53.47_PM_f3027268.jpeg",
  },
  raft: {
    title: "Bamboo River Rafting",
    rate: 160,
    entry: "Included",
    image:
      "/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.54.45_PM_4af5991f.jpeg",
  },
  farm: {
    title: "Weed Farm & Bird Aviary",
    rate: 60,
    entry: "$40 per person",
    image: "/src/assets/images/tour_blue_mountains_1794811646876.jpg",
  },
  transfer: { title: "Private Transfers", rate: null, entry: "", image: "" },
};
export type Service = keyof typeof services;
export const keys = Object.keys(services) as Service[];
export const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Jamaica" }).format(
    new Date(),
  );
const field = z.string().trim().min(1).max(180);
export const inquiry = z
  .object({
    id: z.uuid(),
    service: z.enum(keys),
    date: z.iso.date().refine((d) => d >= today()),
    name: field,
    email: z.email().max(254),
    phone: field
      .regex(/^[+() .\d-]{7,35}$/)
      .refine((v) => v.replace(/\D/g, "").length >= 7),
    pickup: field,
    destination: z.string().trim().max(180),
    montego: z.boolean(),
    adults: z.number().int().min(1).max(500),
    ages: z.array(z.number().int().min(0).max(17)).max(100),
    notes: z.string().trim().max(1500),
  })
  .refine((x) => x.service !== "transfer" || x.destination.length > 0);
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
  z.infer<typeof change> & { created_at: string };
export function estimate(service: Service, count: number, montego: boolean) {
  if (count > 4 || !montego || service === "transfer") return null;
  return services[service].rate * (service === "raft" ? count : 1);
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
