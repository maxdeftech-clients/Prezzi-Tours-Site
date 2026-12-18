import { test } from "node:test";
import assert from "node:assert/strict";
import { bookings } from "../api.ts";
import { change, inquiry } from "../src/bookings.ts";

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
test("catalog pricing and combos", () => {
  assert.equal(inquiry.parse(request).amount, 234);
  assert.equal(
    inquiry.parse({
      ...request,
      tourId: undefined,
      stops: ["Dunn's River Falls"],
      underFive: 1,
    }).amount,
    234,
  );
});
test("invalid bookings and unpriced confirmations are rejected", () => {
  for (const data of [
    { tourId: "invalid" },
    { children: -1 },
    { date: "2020-02-31" },
  ])
    assert.equal(inquiry.safeParse({ ...request, ...data }).success, false);
  assert.equal(
    change.safeParse({
      id: request.id,
      status: "Confirmed",
      amount: null,
      internal: "",
      version: 1,
    }).success,
    false,
  );
});
const url = "https://example.org/api/bookings";
test("production authentication required for reads and edits", async () => {
  for (const method of ["GET", "PATCH"]) {
    const env = {
      APP_URL: "https://example.org",
      ADMIN_CLERK_ID: "user_example",
    };
    assert.equal(
      (
        await bookings(new Request(url, { method }), {
          ...env,
          CLERK_SECRET_KEY: "sk_test_dummy",
        })
      ).status,
      503,
    );
    assert.equal(
      (
        await bookings(new Request(url, { method }), {
          ...env,
          CLERK_SECRET_KEY: "sk_live_dummy",
        })
      ).status,
      401,
    );
  }
});
test("public requests cannot set status, notes for staff, or price", async (t) => {
  let written;
  t.mock.method(
    globalThis,
    "fetch",
    async (_url: string, opts: RequestInit) => {
      written = JSON.parse(String(opts.body));
      return new Response(null, { status: 201 });
    },
  );
  const res = await bookings(
    new Request(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...request,
        amount: 1,
        internal: "override",
        status: "Completed",
      }),
    }),
    {
      SUPABASE_URL: "https://example.org",
      SUPABASE_SECRET_KEY: "sb_secret_dummy",
    },
  );
  assert.equal(res.status, 201);
  assert.deepEqual(written, inquiry.parse(request));
});

test("Vercel handler rejects unsigned admin requests before database access", async (t) => {
  const { default: handler } = await import("../api/bookings.ts");
  const original = process.env;
  t.after(() => {
    process.env = original;
  });
  process.env = {
    ...original,
    APP_URL: "https://example.org",
    ADMIN_CLERK_ID: "user_test",
    CLERK_SECRET_KEY: "sk_live_dummy",
  };
  const res = await handler.fetch(new Request(url));
  assert.equal(res.status, 401);
  assert.equal(res.headers.get("cache-control"), "no-store");
});

test("production release rejects staging and validates both services without reading bookings", async (t) => {
  const original = process.env;
  t.after(() => {
    process.env = original;
  });
  const host = "clerk.prezzitours.maxdef.site";
  process.env = {
    ...original,
    VERCEL: "1",
    APP_URL: "https://prezzitours.maxdef.site",
    VITE_CLERK_PUBLISHABLE_KEY:
      "pk_live_" + Buffer.from(host + "$").toString("base64"),
    ADMIN_CLERK_ID: "user_example",
    CLERK_SECRET_KEY: "sk_live_example",
    SUPABASE_SECRET_KEY: "sb_secret_example",
    SUPABASE_URL: "https://wwcgyyxgdgjbbcedsftm.supabase.co",
  };
  const calls: string[] = [];
  t.mock.method(globalThis, "fetch", async (url: string) => {
    calls.push(url);
    if (url.endsWith("/domains"))
      return Response.json({
        data: [
          {
            name: "prezzitours.maxdef.site",
            frontend_api_url: "https://" + host,
          },
        ],
      });
    if (url.endsWith("/users/user_example"))
      return Response.json({
        primary_email_address_id: "test",
        email_addresses: [{ id: "test", verification: { status: "verified" } }],
      });
    assert.equal(new URL(url).searchParams.get("limit"), "0");
    return Response.json([]);
  });
  const check = new URL("../scripts/check-production.mjs", import.meta.url);
  await assert.rejects(import(check.href + "?wrong"), /SUPABASE_URL/);
  assert.equal(calls.length, 0);
  process.env.SUPABASE_URL = "https://bbxatwncldjnqslwbzpv.supabase.co";
  await import(check.href + "?right");
  assert.equal(calls.length, 3);
});

test("contact submissions are validated and separate from reservations", async (t) => {
  const env = {
    SUPABASE_URL: "https://db.example.org",
    SUPABASE_SECRET_KEY: "sb_secret_dummy",
    APP_URL: "https://example.org",
    CLERK_SECRET_KEY: "sk_live_dummy",
  };
  const endpoint = url + "?scope=messages";
  const contact = {
    id: crypto.randomUUID(),
    name: "Guest",
    email: "guest@example.org",
    phone: "+1 876 555 5555",
    message: "Tour availability",
  };
  let writes = 0;
  t.mock.method(
    globalThis,
    "fetch",
    async (path: string, opts: RequestInit) => {
      assert.equal(new URL(path).pathname, "/rest/v1/prezzi_messages");
      assert.deepEqual(JSON.parse(String(opts.body)), contact);
      writes++;
      return new Response(null, { status: 201 });
    },
  );
  const post = (payload: object) =>
    bookings(
      new Request(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...contact, ...payload }),
      }),
      env,
    );
  for (const method of ["GET", "PATCH"])
    assert.equal(
      (await bookings(new Request(endpoint, { method }), env)).status,
      401,
    );
  assert.equal((await post({ message: "   " })).status, 400);
  assert.equal((await post({ email: "invalid" })).status, 400);
  assert.equal(
    (await post({ status: "Resolved", internal: "override", website: "" }))
      .status,
    201,
  );
  assert.equal(writes, 1);
});

test("payment preference preserves USD accounting and rejects unsupported codes", () => {
  const trip = inquiry.parse({ ...request, preferredCurrency: "JMD" });
  assert.equal(trip.amount, 234);
  assert.equal(trip.trip_details.preferredCurrency, "JMD");
  assert.match(trip.notes, /Preferred payment currency: JMD/);
  assert.equal(inquiry.safeParse({ ...request, preferredCurrency: "GBP" }).success, false);
});
