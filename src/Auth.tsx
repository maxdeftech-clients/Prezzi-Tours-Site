import { SignIn, SignUp, UserButton, useAuth } from "@clerk/react";
import { ArrowLeft, MapPin, UserRound } from "lucide-react";

export const publicKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
export const configured = publicKey?.startsWith("pk_live_");

export function AccountLink() {
  const { isSignedIn } = useAuth();
  return isSignedIn ? (
    <UserButton />
  ) : (
    <a
      href="/sign-in"
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-900/30 px-3 py-2 hover:bg-emerald-50"
    >
      <UserRound size={16} /> Sign in
    </a>
  );
}

export default function Auth({ admin = false }: { admin?: boolean }) {
  const signup = location.pathname.startsWith("/sign-up");
  return (
    <main className="min-h-dvh bg-[#fbfaf6] text-[#093e35] lg:grid lg:grid-cols-2">
      <section className="relative isolate flex flex-col justify-between overflow-hidden bg-emerald-950 px-6 py-5 text-white lg:m-5 lg:rounded-[2rem] lg:p-12">
        <img
          className="absolute inset-0 -z-20 size-full object-cover"
          src="/src/assets/images/tour_bamboo_rafting_1794811647467.jpg"
          alt=""
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#032f28f5] via-[#032f2840] to-[#032f2880]" />
        <a
          href="/"
          className="flex w-fit items-center gap-2 text-sm font-semibold hover:underline"
        >
          <ArrowLeft size={17} /> Back to Prezzi Tours
        </a>
        <div className="mt-8 lg:mt-40">
          <p className="flex items-center gap-2 text-xs uppercase tracking-[.18em] font-bold text-amber-200">
            <MapPin size={16} /> Montego Bay · Jamaica
          </p>
          <h1 className="mt-4 font-[Lora] text-4xl tracking-tight lg:text-6xl xl:text-7xl">
            {admin ? "Manage your" : signup ? "Your Jamaica" : "Welcome back"}{" "}
            <br className="hidden lg:block" />
            <i className="text-amber-200">
              {admin ? "bookings." : signup ? "starts here." : "to the island."}
            </i>
          </h1>
        </div>
      </section>
      <section className="flex min-w-0 flex-col items-center justify-center px-3 py-7 lg:py-14">
        <a href="/">
          <img
            className="mb-4 h-20 w-28 object-contain"
            src="/assets/prezzi-logo-transparent.png"
            alt="Prezzi Tours home"
          />
        </a>
        {admin && (
          <p className="mb-4 text-xs font-bold uppercase tracking-widest">
            Administrator access
          </p>
        )}
        <div className="w-full max-w-[25rem]">
          {!configured ? (
            <p role="alert">
              Sign-in is temporarily unavailable. Please try again later.
            </p>
          ) : signup ? (
            <SignUp
              routing="path"
              path="/sign-up"
              signInUrl="/sign-in"
              forceRedirectUrl="/"
            />
          ) : (
            <SignIn
              {...(admin
                ? { routing: "hash" as const }
                : { routing: "path" as const, path: "/sign-in" })}
              signUpUrl="/sign-up"
              forceRedirectUrl={admin ? "/admin" : "/"}
            />
          )}
        </div>
        {!admin && (
          <a
            className="mt-6 text-sm underline underline-offset-4"
            href="/#tours"
          >
            Explore excursions as a guest
          </a>
        )}
      </section>
    </main>
  );
}
