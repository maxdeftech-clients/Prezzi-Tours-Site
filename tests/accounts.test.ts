import { test } from "node:test";
import assert from "node:assert/strict";
const url = "https://example.org/api/bookings";
const request = {
  id: crypto.randomUUID(),
  reference: "PT-1234",
  tourId: "dunns-river-falls",
  date: "2099-01-01",
  guestName: "Guest",
  guestEmail: "guest@example.org",
  guestPhone: "18765555555",
  pickupHub: "Hotel",
  adults: 2,
  children: 2,
};
import { generateKeyPairSync, sign } from "node:crypto";

test("Clerk account isolation, verified guest history and admin access", async (t) => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });
  const env = {
    APP_URL: "https://example.org",
    CLERK_SECRET_KEY: "sk_live_dummy",
    ADMIN_CLERK_ID: "user_ceo",
    SUPABASE_URL: "https://db.example.org",
    SUPABASE_SECRET_KEY: "sb_secret_dummy",
  };
  const rows: Record<string, unknown>[] = [];
  const encode = (x: object) =>
    Buffer.from(JSON.stringify(x)).toString("base64url");
  async function call(
    sub: string,
    method = "GET",
    mine: boolean | "role" | "messages" | "cancel" = true,
    body?: object,
  ) {
    const now = Math.floor(Date.now() / 1000);
    const data =
      encode({
        alg: "RS256",
        typ: "JWT",
        cat: "cl_B7d4PD111AAA",
        kid: "test",
      }) +
      "." +
      encode({
        sub,
        sid: "sess_test",
        azp: env.APP_URL,
        iss: "https://clerk.example.org",
        iat: now,
        nbf: now - 1,
        exp: now + 60,
      });
    const token =
      data +
      "." +
      sign("RSA-SHA256", Buffer.from(data), privateKey).toString("base64url");
    return bookings(
      new Request(
        url +
          (typeof mine === "string"
            ? "?scope=" + mine
            : mine
              ? "?scope=mine"
              : ""),
        {
          method,
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        },
      ),
      env,
    );
  }
  t.mock.method(
    globalThis,
    "fetch",
    async (input: RequestInfo | URL, options: RequestInit = {}) => {
      const u = new URL(input instanceof Request ? input.url : String(input));
      if (u.pathname.includes("jwks"))
        return Response.json({
          keys: [
            {
              ...publicKey.export({ format: "jwk" }),
              kid: "test",
              alg: "RS256",
              use: "sig",
            },
          ],
        });
      if (u.pathname.includes("/users/"))
        return Response.json({
          object: "user",
          id: u.pathname.split("/").pop(),
          primary_email_address_id: "email1",
          email_addresses: [
            {
              linked_to: [],
              id: "email1",
              email_address: "Guest@example.org",
              verification: {
                status: u.pathname.endsWith("unverified")
                  ? "unverified"
                  : "verified",
              },
            },
          ],
        });
      assert.equal(u.hostname, "db.example.org");
      if (options.method === "POST") {
        rows.push({
          ...JSON.parse(String(options.body)),
          created_at: "2026-10-02",
          internal: "staff only",
          status: "New",
        });
        return new Response(null, { status: 201 });
      }
      const params = u.searchParams;
      if (params.has("id")) {
        const row = rows.find((x) => "eq." + x.id === params.get("id"));
        if (
          options.method === "PATCH" &&
          row &&
          "eq." + row.version === params.get("version")
        )
          Object.assign(row, JSON.parse(String(options.body)));
        return Response.json(row ? [row] : []);
      }
      if (Number(params.get("offset"))) return Response.json([]);
      return Response.json(
        rows.filter((r) =>
          params.has("guest_email")
            ? r.clerk_user_id === null &&
              params.get("guest_email") === "eq." + r.email
            : !params.has("clerk_user_id") ||
              params.get("clerk_user_id") === "eq." + r.clerk_user_id,
        ),
      );
    },
  );
  const { bookings } = await import("../api.ts");
  assert.equal(
    (
      await call("user_one", "POST", false, {
        ...request,
        clerk_user_id: "user_other",
      })
    ).status,
    201,
  );
  assert.deepEqual(await (await call("user_ceo", "GET", "role")).json(), {
    admin: true,
  });
  assert.deepEqual(await (await call("user_two", "GET", "role")).json(), {
    admin: false,
  });
  assert.equal((await call("user_two", "GET", "messages")).status, 403);
  assert.equal((await call("user_two", "PATCH", "messages")).status, 403);
  assert.equal(rows[0].clerk_user_id, "user_one");
  assert.equal(
    (
      await call("user_two", "POST", false, {
        ...request,
        id: crypto.randomUUID(),
        stops: ["Dunn's River Falls"],
        tierName: "Combo",
      })
    ).status,
    201,
  );
  rows.push({
    ...rows[0],
    id: crypto.randomUUID(),
    clerk_user_id: null,
    trip_details: null,
  });
  const result = await call("user_two");
  assert.equal(result.status, 200);
  const trips = await result.json();
  assert.equal(trips.length, 2);
  assert.deepEqual(trips[0].stops, ["Dunn's River Falls"]);
  assert.equal(trips[1].children, 2);
  assert.ok(
    trips.every(
      (r: Record<string, unknown>) =>
        r.id !== request.id && !("internal" in r) && !("clerk_user_id" in r),
    ),
  );
  assert.deepEqual(await (await call("user_unverified")).json(), []);
  assert.equal((await call("user_two", "GET", false)).status, 403);
  assert.equal((await call("user_two", "PATCH")).status, 403);
  assert.equal((await (await call("user_ceo", "GET", false)).json()).length, 3);
  rows.forEach((r) => (r.version = 1));
  const input = {
    id: request.id,
    version: 1,
    cancellation: "request",
    message: "Plans changed",
    ack: true,
  };
  assert.equal((await call("user_two", "PATCH", "cancel", input)).status, 404);
  const guest = { ...input, id: rows[2].id };
  assert.equal(
    (await call("user_unverified", "PATCH", "cancel", guest)).status,
    404,
  );
  assert.equal((await call("user_two", "PATCH", "cancel", guest)).status, 200);
  const result2 = await call("user_one", "PATCH", "cancel", input);
  assert.equal(result2.status, 200);
  assert.ok(!("cancellation_log" in (await result2.json())));
  assert.equal((await call("user_one", "PATCH", "cancel", input)).status, 409);
  const approval = { ...input, version: 2, cancellation: "approve" };
  assert.equal(
    (await call("user_one", "PATCH", "cancel", approval)).status,
    403,
  );
  assert.equal((await call("user_one", "PATCH", false, approval)).status, 403);
  assert.equal((await call("user_ceo", "PATCH", false, approval)).status, 200);
  assert.equal(rows[0].status, "Cancelled");
});
