import { waitUntil } from "@vercel/functions";
import { deliver } from "../../mail.ts";
import { checkout } from "../../wipay.ts";
export default {
  async fetch(req: Request) {
    const response = await checkout(req);
    if (response.headers.has("X-Quote-Response"))
      waitUntil(deliver(process.env));
    return response;
  },
};
