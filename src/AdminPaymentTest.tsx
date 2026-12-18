import { useAuth } from "@clerk/react";
import { useState, useEffect, useRef } from "react";
import { CreditCard, CircleCheck } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "./components/ui/sheet";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";

type Currency = "USD" | "JMD";
type Phase = "deposit" | "balance";
type Details = {
  prices: Record<Currency, Record<Phase | "total", number>>;
  charges: {
    currency: Currency;
    phase: Phase;
    state: string;
    transaction_id?: string;
  }[];
};
export function AdminPaymentTest() {
  const { getToken } = useAuth();
  const token = useRef(getToken);
  token.current = getToken;
  const [open, show] = useState(
    new URLSearchParams(location.search).has("payment-test"),
  );
  const [currency, choose] = useState<Currency>(
    sessionStorage.getItem("admin-test-currency") === "JMD" ? "JMD" : "USD",
  );
  const [data, set] = useState<Details>();
  const [error, fail] = useState("");
  const [busy, lock] = useState(false);
  const [refresh, reload] = useState(0);
  const [email, edit] = useState("");
  const rows = data?.charges.filter((x) => x.currency === currency) ?? [];
  const deposit = rows.find((x) => x.phase === "deposit");
  const balance = rows.find((x) => x.phase === "balance");
  const phase: Phase = deposit?.state === "paid" ? "balance" : "deposit";
  const current = phase === "balance" ? balance : deposit;
  const allowed = !current || current.state === "pending";
  const price = data?.prices[currency];
  const money = (n: number) => currency + " " + n.toFixed(2);
  async function request(body?: object) {
    const res = await fetch("/api/wipay/admin-test", {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: "Bearer " + (await token.current()),
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    const json = await res.json();
    if (!res.ok) throw Error(json.error || "Unable to check admin access.");
    return json;
  }
  useEffect(() => {
    if (!open) return;
    let active = true,
      timer: number;
    async function load() {
      try {
        const result: Details = await request();
        if (!active) return;
        set(result);
        if (
          result.charges.some((x) => ["starting", "pending"].includes(x.state))
        )
          timer = window.setTimeout(load, 6000);
      } catch (e) {
        if (active) fail((e as Error).message);
      }
    }
    void load();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [open, refresh]);
  async function pay() {
    if (!price || busy || !allowed) return;
    lock(true);
    fail("");
    try {
      sessionStorage.setItem("admin-test-currency", currency);
      const result = await request({
        currency,
        phase,
        email: email.trim(),
        expected: price[phase],
      });
      window.location.assign(result.url);
    } catch (e) {
      fail((e as Error).message);
      lock(false);
      reload((x) => x + 1);
    }
  }
  return (
    <>
      <Button
        variant="outline"
        className="my-3 gap-2"
        onClick={() => show(true)}
      >
        <CreditCard size={16} />
        Test payment
      </Button>
      <Sheet open={open} onOpenChange={show}>
        <SheetContent className="w-full bg-white overflow-y-auto sm:max-w-md p-6 space-y-5 text-[#143b31]">
          <SheetTitle className="font-serif text-2xl">
            WiPay test service
          </SheetTitle>
          <SheetDescription>
            Admin only. This uses real money. WiPay processing fees may apply.
            Test charges are excluded from bookings and sales totals.
          </SheetDescription>
          <div className="flex gap-2">
            {(["USD", "JMD"] as const).map((c) => (
              <Button
                key={c}
                disabled={busy}
                variant="outline"
                className="flex-1 aria-pressed:bg-[#063b21] aria-pressed:text-white"
                aria-pressed={c === currency}
                onClick={() => {
                  choose(c);
                  fail("");
                }}
              >
                {c}
              </Button>
            ))}
          </div>
          {price && (
            <>
              <div className="rounded-xl border border-[#dce5dc] p-4 space-y-4 text-sm tabular-nums">
                <div className="flex justify-between gap-2 font-semibold">
                  <span>Service total</span>
                  {money(price.total)}
                </div>
                {(["deposit", "balance"] as const).map((step) => {
                  const row = step === "deposit" ? deposit : balance;
                  return (
                    <div key={step} className="border-t pt-3">
                      <div className="flex justify-between gap-2 flex-wrap">
                        <span>
                          {step === "deposit" ? "30% deposit" : "70% balance"}
                        </span>
                        {money(price[step])}
                      </div>
                      <div className="text-xs flex items-center gap-1 mt-1">
                        {row?.state === "paid" && <CircleCheck size={14} />}
                        {row?.state ??
                          (step === "balance" && phase === "deposit"
                            ? "Available after deposit"
                            : "Ready")}
                      </div>
                      {row?.transaction_id && (
                        <p className="break-all text-xs mt-1">
                          {row.transaction_id}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
              {allowed && (
                <form
                  className="space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void pay();
                  }}
                >
                  <label className="block text-sm">
                    Payer email
                    <Input
                      className="mt-2"
                      type="email"
                      required
                      maxLength={50}
                      value={email}
                      onChange={(e) => edit(e.target.value)}
                    />
                  </label>
                  <p className="text-xs">
                    Use a different email from the WiPay merchant account.
                  </p>
                  {current && (
                    <p className="text-sm">
                      If you already paid, wait for WiPay to confirm before
                      resuming checkout.
                    </p>
                  )}
                  <Button
                    className="prezzi-primary w-full"
                    type="submit"
                    disabled={busy}
                  >
                    {busy
                      ? "Opening WiPay…"
                      : current
                        ? "Resume checkout"
                        : `Pay ${money(price[phase])} ${phase}`}
                  </Button>
                </form>
              )}
              {balance?.state === "paid" && (
                <p role="status">Both payments received.</p>
              )}
            </>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-800">
              {error}
            </p>
          )}
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => {
              fail("");
              reload((x) => x + 1);
            }}
          >
            Refresh payment status
          </Button>
        </SheetContent>
      </Sheet>
    </>
  );
}
