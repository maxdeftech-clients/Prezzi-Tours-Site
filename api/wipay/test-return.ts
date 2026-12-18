export default {
  fetch() {
    return new Response(null, {
      status: 303,
      headers: {
        Location: "https://prezzitours.maxdef.site/admin?payment-test=1",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
      },
    });
  },
};
