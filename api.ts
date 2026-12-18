import { command, transition } from "./cancel.ts";
import { proposal, quoteTotal } from "./src/quotes.ts";
import { today } from "./src/bookings.ts";
import { paymentToken } from "./wipay.ts";
import { z } from "zod";
const contact = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(100),
  email: z.email().max(254),
  phone: z
    .string()
    .trim()
    .max(32)
    .regex(/^(?:[+() .0-9-]{7,32})?$/)
    .refine((v) => !v || /^\d{7,15}$/.test(v.replace(/\D/g, "")))
    .default(""),
  message: z.string().trim().min(1).max(3000),
  website: z.literal("").optional(),
});
const updateMessage = z.object({
  id: z.uuid(),
  status: z.enum(["New", "Read", "Resolved"]),
});
import { createClerkClient, verifyToken } from "@clerk/backend";
import { customerTrip } from "./customerTrip.ts";
import { inquiry, change } from "./src/bookings.ts";
type Env = Partial<
  Record<
    | "CLERK_SECRET_KEY"
    | "ADMIN_CLERK_ID"
    | "APP_URL"
    | "SUPABASE_URL"
    | "SUPABASE_SECRET_KEY",
    string
  >
>;
const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
export async function bookings(req: Request, env: Env) {
  const {
    CLERK_SECRET_KEY: secretKey,
    ADMIN_CLERK_ID,
    APP_URL,
    SUPABASE_URL,
    SUPABASE_SECRET_KEY: key,
  } = env;
  if (new URL(req.url).pathname !== "/api/bookings") return reply({}, 404);
  const method = req.method;
  if (!["POST", "GET", "PATCH"].includes(method)) return reply({}, 405);
  const scope = new URL(req.url).searchParams.get("scope");
  const cancellationRequest = scope === "cancel" && method === "PATCH";
  const messages = scope === "messages";
  const role = scope === "role" && method === "GET";
  const mine =
    method === "GET" && new URL(req.url).searchParams.get("scope") === "mine";
  let owner: string | undefined;
  if (method !== "POST" || req.headers.get("authorization")) {
    if (!secretKey?.startsWith("sk_live_") || !APP_URL) return reply({}, 503);
    const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
    if (!token) return reply({}, 401);
    try {
      const claims = await verifyToken(token, {
        secretKey,
        authorizedParties: [APP_URL],
      });
      if (
        !claims.sid ||
        claims.azp !== APP_URL ||
        !/^user_[a-zA-Z0-9]+$/.test(claims.sub) ||
        (!mine &&
          !cancellationRequest &&
          !role &&
          method !== "POST" &&
          claims.sub !== ADMIN_CLERK_ID) ||
        claims.sts === "pending"
      )
        return reply({}, 403);
      owner = claims.sub;
    } catch {
      return reply({}, 401);
    }
  }
  if (role) return reply({ admin: !!owner && owner === ADMIN_CLERK_ID });
  if (!SUPABASE_URL?.startsWith("https://") || !key?.startsWith("sb_secret_"))
    return reply({}, 503);
  const url =
    SUPABASE_URL +
    (messages ? "/rest/v1/prezzi_messages" : "/rest/v1/prezzi_bookings");
  const headers = {
    apikey: key,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
  try {
    if (method === "GET") {
      if (mine && owner) {
        const clerk = createClerkClient({ secretKey });
        const user = await clerk.users.getUser(owner);
        const primary = user.primaryEmailAddress;
        const email =
          primary?.verification?.status === "verified"
            ? primary.emailAddress.trim().toLowerCase()
            : undefined;
        const select =
          "id,created_at,service,date,name,email,phone,pickup,destination,adults,notes,status,amount,payment,cancellation,quote,version,trip_details,clerk_user_id";
        const trips = [];
        const filters: Record<string, string>[] = [
          { clerk_user_id: "eq." + owner },
        ];
        if (email)
          filters.push({
            clerk_user_id: "is.null",
            guest_email: "eq." + email,
          });
        for (const filter of filters) {
          let offset = 0;
          for (;;) {
            const params = new URLSearchParams({
              ...filter,
              select,
              order: "created_at.desc,id.asc",
              limit: "500",
              offset: String(offset),
            });
            const r = await fetch(url + "?" + params, { headers });
            if (!r.ok) return reply({}, 502);
            const page = await r.json();
            if (!page.length) break;
            for (const row of page) {
              if (
                row.clerk_user_id === owner ||
                (row.clerk_user_id === null &&
                  email &&
                  row.email.trim().toLowerCase() === email)
              )
                trips.push({
                  ...customerTrip(row),
                  payToken: paymentToken(row.id, key),
                });
            }
            offset += page.length;
          }
        }
        return reply(trips);
      }
      const rows = [];
      for (;;) {
        const r = await fetch(
          url + "?order=created_at.desc,id.asc&limit=500&offset=" + rows.length,
          { headers },
        );
        if (!r.ok) return reply({}, 502);
        const page = (await r.json()) as unknown[];
        if (!page.length) return reply(rows);
        rows.push(...page);
      }
    }
    if (!req.headers.get("content-type")?.startsWith("application/json"))
      return reply({}, 415);
    const reader = req.body?.getReader();
    if (!reader) return reply({}, 400);
    let raw = "";
    const decoder = new TextDecoder();
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      raw += decoder.decode(value, { stream: true });
      if (raw.length > 16000) {
        await reader.cancel();
        return reply({}, 413);
      }
    }
    let body: unknown;
    try {
      body = JSON.parse(raw + decoder.decode());
    } catch {
      return reply({}, 400);
    }
    if (method === "POST") {
      const result = (messages ? contact : inquiry).safeParse(body);
      if (!result.success) return reply({}, 400);
      const x = result.data;
      const r = await fetch(url + "?on_conflict=id", {
        method,
        headers: {
          ...headers,
          Prefer: messages
            ? "resolution=ignore-duplicates,return=minimal"
            : "resolution=ignore-duplicates,return=representation",
        },
        body: JSON.stringify(
          messages
            ? { ...x, website: undefined }
            : { ...x, clerk_user_id: owner },
        ),
      });
      if (!r.ok) return reply({}, 502);
      // An ignored duplicate must never grant a caller access to an existing trip.
      const inserted =
        !messages && (await r.json().catch(() => []))[0]?.id === x.id;
      return reply(
        { id: x.id, payToken: inserted ? paymentToken(x.id, key) : undefined },
        201,
      );
    }
    if (
      cancellationRequest ||
      (!messages && body && typeof body === "object" && "cancellation" in body)
    ) {
      const parsed = command.safeParse(body);
      if (!owner || !parsed.success) return reply({}, 400);
      const input = parsed.data;
      if (cancellationRequest !== (input.cancellation === "request"))
        return reply({}, 403);
      const target = url + "?id=eq." + input.id;
      const res = await fetch(target, { headers });
      if (!res.ok) return reply({}, 502);
      const [b] = await res.json();
      if (!b) return reply({}, 404);
      if (cancellationRequest && b.clerk_user_id !== owner) {
        if (b.clerk_user_id !== null) return reply({}, 404);
        const primary = (
          await createClerkClient({ secretKey }).users.getUser(owner)
        ).primaryEmailAddress;
        if (
          !primary ||
          primary.verification?.status !== "verified" ||
          primary.emailAddress.trim().toLowerCase() !==
            b.email.trim().toLowerCase()
        )
          return reply({}, 404);
      }
      const patch = transition(b, input, owner, owner === ADMIN_CLERK_ID);
      if (!patch) return reply({}, 409);
      const result = await fetch(target + "&version=eq." + input.version, {
        method,
        headers,
        body: JSON.stringify(patch),
      });
      if (!result.ok) return reply({}, 409);
      const [updated] = await result.json();
      return updated
        ? reply(cancellationRequest ? customerTrip(updated) : updated)
        : reply({}, 409);
    }
    if (messages) {
      const result = updateMessage.safeParse(body);
      if (!result.success) return reply({}, 400);
      const { id, status } = result.data;
      const r = await fetch(url + "?id=eq." + id, {
        method,
        headers,
        body: JSON.stringify({ status }),
      });
      if (!r.ok) return reply({}, 502);
      const [row] = await r.json();
      return row ? reply(row) : reply({}, 404);
    }
    if (body && typeof body === "object" && "proposal" in body) {
      const result = z
        .object({
          id: z.uuid(),
          version: z.number().int().positive(),
          internal: z.string().max(3000),
          proposal,
        })
        .safeParse(body);
      if (!result.success) return reply({}, 400);
      const { id, version, internal, proposal: q } = result.data;
      const amount = quoteTotal(q);
      if (amount < 2.45 || amount > 9999999 || q.date < today())
        return reply({}, 400);
      const quote = {
        ...q,
        id: crypto.randomUUID(),
        state: "sent",
        expires: new Date(Date.now() + q.hours * 3600000).toISOString(),
      };
      const r = await fetch(
        url +
          "?id=eq." +
          id +
          "&version=eq." +
          version +
          "&status=in.(New,Contacted,Quoted)",
        {
          method,
          headers,
          body: JSON.stringify({
            quote,
            amount,
            internal,
            version: version + 1,
            status: "Quoted",
            date: q.date,
            pickup: q.pickup,
            adults: q.adults,
          }),
        },
      );
      if (!r.ok) return reply({}, 409);
      const [updated] = await r.json();
      return updated ? reply(updated) : reply({}, 409);
    }
    const result = change.safeParse(body);
    if (!result.success) return reply({}, 400);
    const { id, version, ...fields } = result.data;
    const samePrice =
      fields.amount === null ? "is.null" : "eq." + fields.amount;
    const allowed = fields.status === "Quoted" ? "&status=eq.Quoted" : "";
    const r = await fetch(
      url +
        "?id=eq." +
        id +
        "&version=eq." +
        version +
        "&amount=" +
        samePrice +
        allowed,
      {
        method,
        headers,
        body: JSON.stringify({ ...fields, version: version + 1 }),
      },
    );
    if (!r.ok) return reply({}, 502);
    const [updated] = (await r.json()) as unknown[];
    return updated ? reply(updated) : reply({}, 409);
  } catch {
    return reply({}, 502);
  }
}
export default { fetch: bookings };
