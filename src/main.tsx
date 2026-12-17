import { createRoot } from "react-dom/client";
import { lazy, Suspense } from "react";
import { ClerkProvider } from "@clerk/react";
import Auth, { configured, publicKey } from "./Auth";
import "./index.css";

const route = location.pathname.split("/")[1];
const admin = route === "admin";
const auth = route === "sign-in" || route === "sign-up";
if (admin || auth)
  document.title =
    (admin ? "Bookings" : route === "sign-up" ? "Sign up" : "Sign in") +
    " | Prezzi Tours";
const Screen = admin
  ? lazy(() => import("./Admin"))
  : lazy(() => import("./Tours"));
const page = (
  <Suspense fallback="Loading…">
    {auth || (admin && !configured) ? <Auth admin={admin} /> : <Screen />}
  </Suspense>
);
createRoot(document.getElementById("root")!).render(
  configured ? (
    <ClerkProvider
      publishableKey={publicKey}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      afterSignOutUrl="/"
      appearance={{
        variables: {
          colorPrimary: "#09493d",
          colorForeground: "#153c35",
          colorBackground: "#ffffff",
          fontFamily: "DM Sans, sans-serif",
          borderRadius: "1rem",
        },
        elements: {
          rootBox: "!w-full",
          cardBox: "!w-full !rounded-3xl",
          formButtonPrimary: "!bg-[#09493d] !rounded-full",
        },
      }}
    >
      {page}
    </ClerkProvider>
  ) : (
    page
  ),
);
