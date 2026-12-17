import { config } from "dotenv";
if (!process.env.VERCEL) config({ path: ".env.production.local", quiet: true });
const env = process.env;
const site = "https://prezzitours.maxdef.site";
const database = "https://bbxatwncldjnqslwbzpv.supabase.co";
const issuer = "https://clerk.prezzitours.maxdef.site";
const expectedKey =
  "pk_live_" +
  Buffer.from(new URL(issuer).hostname + "$")
    .toString("base64")
    .replace(/=+$/, "");
const checks = {
  APP_URL: env.APP_URL === site,
  SUPABASE_URL: env.SUPABASE_URL === database,
  VITE_CLERK_PUBLISHABLE_KEY:
    env.VITE_CLERK_PUBLISHABLE_KEY?.replace(/=+$/, "") === expectedKey,
  ADMIN_CLERK_ID: /^user_[a-zA-Z0-9]+$/.test(env.ADMIN_CLERK_ID),
  CLERK_SECRET_KEY: env.CLERK_SECRET_KEY?.startsWith("sk_live_"),
  SUPABASE_SECRET_KEY: env.SUPABASE_SECRET_KEY?.startsWith("sb_secret_"),
};
const invalid = Object.keys(checks).filter((k) => !checks[k]);
if (invalid.length)
  throw Error(
    "Missing or incorrect production settings: " + invalid.join(", "),
  );
async function read(name, url, headers) {
  const res = await fetch(url, {
    headers,
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw Error(name + " failed with HTTP " + res.status);
  return res.json();
}
const clerkHeaders = { Authorization: "Bearer " + env.CLERK_SECRET_KEY };
const domains = await read(
  "Clerk domains",
  "https://api.clerk.com/v1/domains",
  clerkHeaders,
);
if (
  !(domains.data ?? domains).some(
    (d) =>
      d.name === new URL(site).hostname &&
      d.frontend_api_url?.replace(/\/$/, "") === issuer,
  )
)
  throw Error("Clerk secret does not match the production instance");
const user = await read(
  "CEO lookup",
  "https://api.clerk.com/v1/users/" + env.ADMIN_CLERK_ID,
  clerkHeaders,
);
if (
  user.banned ||
  user.locked ||
  !user.email_addresses.some(
    (x) =>
      x.id === user.primary_email_address_id &&
      x.verification?.status === "verified",
  )
)
  throw Error("CEO needs an active account with a verified primary email");
const rows = await read(
  "Supabase bookings",
  database +
    "/rest/v1/prezzi_bookings?select=id,service,date,status,amount,version,internal,clerk_user_id,guest_email,trip_details&limit=0",
  { apikey: env.SUPABASE_SECRET_KEY },
);
if (!Array.isArray(rows)) throw Error("Unexpected Supabase response");
console.log(
  "Production Clerk, CEO account and Supabase booking table verified.",
);
