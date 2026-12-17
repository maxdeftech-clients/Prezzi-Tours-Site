import { SignIn, SignUp } from "@clerk/react";
import { OptimizedImage } from "./components/OptimizedImage";
import "./auth.css";

export default function Auth({ admin = false }: { admin?: boolean }) {
  const signup = location.pathname.startsWith("/sign-up");
  const customer =
    new URLSearchParams(location.search).get("view") === "customer";
  const wallet =
    new URLSearchParams(location.search).get("view") === "bookings";
  const afterAuth = customer
    ? "/customer"
    : wallet
      ? "/?signedIn=1&view=bookings"
      : "/?signedIn=1";
  return (
    <main className="island-landing account-page">
      <a href="/" className="account-back island-text-link">
        Back to Prezzi Tours
      </a>
      <div className="account-layout">
        <section className="account-intro">
          <OptimizedImage
            className="account-logo"
            src="/assets/prezzi-tours.png"
            alt="Prezzi Tours"
            loading="eager"
          />
          <div className="island-kicker">
            <OptimizedImage
              className="hero-island-mark"
              src="/assets/jamaica-island-cutout.png"
              alt=""
            />{" "}
            {admin ? "ADMINISTRATOR ACCESS" : "MONTEGO BAY · JAMAICA"}
          </div>
          <h1>
            {admin
              ? "Manage your"
              : signup
                ? "A little Jamaica."
                : "Welcome back"}{" "}
            <em>
              {admin
                ? "bookings."
                : signup
                  ? "A lifetime of memories."
                  : "to the island."}
            </em>
          </h1>
          <figure>
            <OptimizedImage
              src="/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.54.45_PM_4af5991f.jpeg"
              alt="Bamboo rafting in Jamaica"
              sizes="300px"
              loading="eager"
            />
            <figcaption>On island time</figcaption>
          </figure>
        </section>
        <section
          className="account-form"
          aria-label={signup ? "Sign up" : "Sign in"}
        >
          {signup ? (
            <SignUp
              routing="path"
              path="/sign-up"
              signInUrl={
                customer
                  ? "/sign-in?view=customer"
                  : wallet
                    ? "/sign-in?view=bookings"
                    : "/sign-in"
              }
              forceRedirectUrl={afterAuth}
            />
          ) : (
            <SignIn
              {...(admin
                ? { routing: "hash" as const }
                : { routing: "path" as const, path: "/sign-in" })}
              signUpUrl={
                customer
                  ? "/sign-up?view=customer"
                  : wallet
                    ? "/sign-up?view=bookings"
                    : "/sign-up"
              }
              forceRedirectUrl={admin ? "/admin" : afterAuth}
            />
          )}
        </section>
      </div>
    </main>
  );
}
