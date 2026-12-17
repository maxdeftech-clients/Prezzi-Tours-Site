# Prezzi Tours production launch

The CEO uses https://prezzitours.maxdef.site/admin. Visitors submit booking requests from the home page. The server calculates USD estimates. Quotations and status changes do not send messages or collect payment.

## 1. Verify the website hostname

In [Vercel Domains](https://vercel.com/max-def-clients/prezzi-tours-site/settings/domains), check that prezzitours.maxdef.site belongs to the live project. In Hostinger → maxdef.site → DNS, add the record Vercel shows for the host prezzitours. Preserve the separate clerk.prezzitours and accounts.prezzitours records and email records. Check for a valid configuration and HTTPS on the website.

## 2. Configure Clerk

In [Clerk](https://dashboard.clerk.com), open Prezzi Tours → Production. Verify the domain, SSL and email checks. Use email codes and enable MFA for the CEO where available. Allow public sign-ups for customers. Only the designated CEO user ID can read or edit bookings. Create or invite the intended CEO under Users, complete email verification and copy the user_ ID from this instance. Get both live keys from API Keys. If the original secret cannot be displayed, create a dedicated secret. Keep the existing keys in use by other services.

## 3. Verify Supabase

Open [Prezzi Tours Production](https://supabase.com/dashboard/project/bbxatwncldjnqslwbzpv). The migration was already applied. In Table Editor verify public.prezzi_bookings and RLS. In SQL Editor this read-only query should return true, false, false, true, true, true, false.

```sql
select relrowsecurity,
  has_table_privilege('anon',oid,'select,insert,update,delete') as public_access,
  has_table_privilege('authenticated',oid,'select,insert,update,delete') as direct_user_access,
  has_table_privilege('service_role',oid,'select') as server_read,
  has_table_privilege('service_role',oid,'insert') as server_insert,
  has_table_privilege('service_role',oid,'update') as server_update,
  has_table_privilege('service_role',oid,'delete') as server_delete
from pg_class where oid='public.prezzi_bookings'::regclass;
```

Keep the Data API enabled for public. Leave client policies closed. The Vercel API authenticates Clerk sessions and checks the CEO ID before reading or editing. Public POST only accepts specified inquiry fields. The server uses a Supabase secret key with elevated database access. In [API Keys](https://supabase.com/dashboard/project/bbxatwncldjnqslwbzpv/settings/api-keys) create a dedicated server secret named prezzi_production_bookings. No Supabase Auth provider, JWT template, webhook, database password or public browser key is needed for this design.

## 4. Set the six Production variables

Use [Vercel environment variables](https://vercel.com/max-def-clients/prezzi-tours-site/settings/environment-variables) → Production only. Store CLERK_SECRET_KEY and SUPABASE_SECRET_KEY as secrets. The only browser variable is VITE_CLERK_PUBLISHABLE_KEY. Copy the keys and ID into the corresponding fields from .env.example. APP_URL must have no trailing slash. Optional local checks use .env.production.local, which Git ignores. Do not put credentials in source files.

## 5. Deploy and verify

Run npm ci, npm run lint, npm test and npm run build. With credentials in the private local file, run npm run check:production. The production Vercel build also checks the domain, Clerk user and Supabase access. Use the live project max-def-clients/prezzi-tours-site. Check the linked project before any CLI deploy. The previous local link was for a different project. Publish the current changes through the connected production branch or a verified live project link. Redeploy after changing environment variables. Set a Vercel firewall rate limit for public POST /api/bookings.

Open /admin in a private window. Signed-out GET /api/bookings should return 401. Check that a different signed-in user gets 403 and the CEO sees the dashboard. Use an explicitly labeled test request and cancel it after confirming the quote persists on refresh. Confirm that separately paid entry fees and cancelled requests do not contribute to revenue. Older browser-only requests are not imported.
