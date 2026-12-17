import { test } from "node:test";
import assert from "node:assert/strict";
import { bookings } from "../api.ts";
import { estimate, change, inquiry, keys } from "../src/bookings.ts";

const request = {
  id: crypto.randomUUID(),
  service: "falls",
  date: "2099-01-01",
  name: "Guest",
  phone: "18765555555",
  email: "guest@example.org",
  montego: true,
  pickup: "Hotel",
  destination: "",
  adults: 2,
  ages: [6, 10],
  notes: "",
};
test("group, per-person, and location pricing", () => {
  assert.deepEqual(
    keys.map((k) => estimate(k, 4, true)),
    [200, 240, 110, 60, 640, 60, null],
  );
  for (const k of keys) {
    assert.equal(estimate(k, 5, true), null);
    assert.equal(estimate(k, 2, false), null);
  }
});
test("missing destinations, invalid ages and unpriced confirmations are rejected", () => {
  for (const data of [
    { service: "transfer" },
    { ages: [18] },
    { date: "2020-01-01" },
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
  assert.deepEqual(written, { ...request, amount: 200 });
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
