import { verifyToken } from "@clerk/backend";
import { inquiry, change, estimate } from "./src/bookings.ts";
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
  if (method !== "POST") {
    if (!secretKey?.startsWith("sk_live_") || !ADMIN_CLERK_ID || !APP_URL)
      return reply({}, 503);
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
        claims.sub !== ADMIN_CLERK_ID ||
        claims.sts === "pending"
      )
        return reply({}, 403);
    } catch {
      return reply({}, 401);
    }
  }
  if (!SUPABASE_URL?.startsWith("https://") || !key?.startsWith("sb_secret_"))
    return reply({}, 503);
  const url = SUPABASE_URL + "/rest/v1/prezzi_bookings";
  const headers = {
    apikey: key,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
  try {
    if (method === "GET") {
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
      const result = inquiry.safeParse(body);
      if (!result.success) return reply({}, 400);
      const x = result.data;
      const amount = estimate(x.service, x.adults + x.ages.length, x.montego);
      const r = await fetch(url + "?on_conflict=id", {
        method,
        headers: {
          ...headers,
          Prefer: "resolution=ignore-duplicates,return=minimal",
        },
        body: JSON.stringify({ ...x, amount }),
      });
      return r.ok ? reply({ id: x.id }, 201) : reply({}, 502);
    }
    const result = change.safeParse(body);
    if (!result.success) return reply({}, 400);
    const { id, version, ...fields } = result.data;
    const r = await fetch(url + "?id=eq." + id + "&version=eq." + version, {
      method,
      headers,
      body: JSON.stringify({ ...fields, version: version + 1 }),
    });
    if (!r.ok) return reply({}, 502);
    const [updated] = (await r.json()) as unknown[];
    return updated ? reply(updated) : reply({}, 409);
  } catch {
    return reply({}, 502);
  }
}
export default { fetch: bookings };
