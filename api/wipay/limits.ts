// Return only the platform's published minimums, never merchant details.
export default {
  async fetch() {
    const key = process.env.WIPAY_WAPI_KEY?.trim();
    if (!key?.startsWith("wapi_live_")) return new Response(null,{status:503});
    const response = await fetch("https://jm.wipayfinancial.com/wapi/transactions/meta", {
      headers: {"X-WAPI-Key": key, Accept:"application/json"},
      redirect:"error",signal:AbortSignal.timeout(6000)
    });
    if (!response.ok) return new Response(null,{status:response.status});
    const {totals} = (await response.json()).data;
    return Response.json({USD:Number(totals.USD.minimum),JMD:Number(totals.JMD.minimum)},
      {headers:{"Cache-Control":"public, s-maxage=3600"}});
  },
};
