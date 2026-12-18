// Never pass payment parameters to the SPA or use a browser return as proof of capture.
export default {
  fetch() {
    return new Response(null, {
      status: 303,
      headers: {
        Location:
          "https://prezzitours.maxdef.site/?view=bookings&payment=returned",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
      },
    });
  },
};
