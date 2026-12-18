import { z } from "zod";
const price = z.number().min(0).max(9999999).multipleOf(0.01);
export const proposal = z.object({
  items: z
    .array(
      z.object({ label: z.string().trim().min(1).max(120), amount: price }),
    )
    .min(1)
    .max(20),
  discount: price,
  message: z.string().trim().max(800),
  included: z.string().trim().max(800),
  excluded: z.string().trim().max(800),
  hours: z.number().int().min(1).max(720),
  date: z.iso.date(),
  pickup: z.string().trim().min(1).max(180),
  adults: z.number().int().min(1).max(500),
  children: z.number().int().min(0).max(500),
});
export type Proposal = z.infer<typeof proposal>;
export type Quote = Proposal & {
  id: string;
  state: "sent" | "accepted" | "changes" | "declined";
  expires: string;
  response?: string;
  responded?: string;
};
export function quoteTotal(q: Proposal) {
  return (
    (q.items.reduce((n, x) => n + Math.round(x.amount * 100), 0) -
      Math.round(q.discount * 100)) /
    100
  );
}
export const quoteLabel = (q: Quote) =>
  q.state === "sent" && Date.parse(q.expires) <= Date.now()
    ? "Expired"
    : {
        sent: "Awaiting approval",
        changes: "Changes requested",
        declined: "Declined",
        accepted: "Accepted",
      }[q.state];
