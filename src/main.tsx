import { createRoot } from "react-dom/client";
import { lazy, Suspense } from "react";
import { ClerkProvider } from "@clerk/react";
import App from "./App.tsx";
import { CurrencyProvider } from "./context/CurrencyContext";
import "./index.css";

const Admin = lazy(() => import("./Admin"));
const Auth = lazy(() => import("./Auth"));
const route = location.pathname.split("/")[1];
const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const admin = route === "admin";
const auth = route === "sign-in" || route === "sign-up";
if (admin || auth)
  document.title =
    (admin ? "Bookings" : route === "sign-up" ? "Sign up" : "Sign in") +
    " | Prezzi Tours";

const site = (
  <CurrencyProvider>
    <App />
  </CurrencyProvider>
);
const page = admin ? <Admin /> : auth ? <Auth /> : site;
createRoot(document.getElementById("root")!).render(
  key?.startsWith("pk_live_") ? (
    <ClerkProvider
      publishableKey={key}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      afterSignOutUrl="/"
      appearance={{
        variables: {
          colorPrimary: "#00843d",
          colorForeground: "#151a16",
          colorBackground: "#fffefa",
          fontFamily: "DM Sans, sans-serif",
          borderRadius: "1rem",
        },
        elements: {
          rootBox: "!w-full",
          cardBox: "!w-full !rounded-3xl",
          formButtonPrimary: "!bg-[#00843d] !rounded-full",
        },
      }}
    >
      <Suspense fallback={<p className="p-10 text-center">Loading…</p>}>
        {page}
      </Suspense>
    </ClerkProvider>
  ) : admin || auth ? (
    <p role="alert" className="p-10 text-center">
      Sign-in is temporarily unavailable. <a href="/">Return home</a>
    </p>
  ) : (
    site
  ),
);
