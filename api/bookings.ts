import { waitUntil } from "@vercel/functions";
import { deliver } from "../mail.ts";
import { bookings } from "../api.ts";

export default {
  async fetch(request: Request) {
    const response = await bookings(request, {
      APP_URL: process.env.APP_URL,
      ADMIN_CLERK_ID: process.env.ADMIN_CLERK_ID,
      CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY,
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
    });
    if (
      response.ok &&
      new URL(request.url).searchParams.get("scope") !== "role"
    )
      waitUntil(deliver(process.env));
    return response;
  },
};
