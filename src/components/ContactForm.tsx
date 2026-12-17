import { useRef, useState, type FormEvent } from "react";
import { Send, CheckCircle2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input, Textarea } from "./ui/input";
import { Label } from "./ui/label";

export function ContactForm() {
  const [state, setState] = useState<"ready" | "sending" | "error" | "sent">(
    "ready",
  );
  const attempt = useRef<{ id: string; data: string }>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const data = JSON.stringify(fields);
    if (attempt.current?.data !== data)
      attempt.current = { id: crypto.randomUUID(), data };
    const { id } = attempt.current;
    setState("sending");
    try {
      const r = await fetch("/api/bookings?scope=messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, id }),
        signal: AbortSignal.timeout(20000),
      });
      if (!r.ok || (await r.json()).id !== id) throw new Error();
      attempt.current = null;
      setState("sent");
    } catch {
      setState("error");
    }
  }
  return (
    <Card id="contact-form" className="bg-white text-[#123e33] scroll-mt-28">
      <CardHeader>
        <CardTitle className="text-xl">Contact Prezzi Tours</CardTitle>
      </CardHeader>
      <CardContent>
        {state === "sent" ? (
          <div role="status" className="space-y-4">
            <CheckCircle2 />
            Your message is in our inbox. We’ll reply using the details you
            provided.
            <Button variant="outline" onClick={() => setState("ready")}>
              Send another message
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <fieldset
              disabled={state === "sending"}
              className="grid gap-4 min-w-0"
            >
              <Label className="grid gap-2">
                Name
                <Input
                  required
                  name="name"
                  autoComplete="name"
                  maxLength={100}
                  pattern=".*\S.*"
                />
              </Label>
              <Label className="grid gap-2">
                Email
                <Input
                  type="email"
                  required
                  name="email"
                  autoComplete="email"
                  maxLength={254}
                />
              </Label>
              <Label className="grid gap-2">
                WhatsApp number (optional)
                <Input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  placeholder="Include your country code"
                  minLength={7}
                  maxLength={32}
                />
              </Label>
              <input type="hidden" name="website" value="" />
              <Label className="grid gap-2">
                Message
                <Textarea
                  required
                  name="message"
                  rows={4}
                  maxLength={3000}
                  placeholder="How can we help?"
                  onChange={(e) =>
                    e.target.setCustomValidity(
                      e.target.value.trim() ? "" : "Enter a message.",
                    )
                  }
                />
              </Label>
            </fieldset>
            {state === "error" && (
              <div role="alert">
                We couldn't verify delivery. Check your contact details and
                retry, or use WhatsApp.
              </div>
            )}
            <Button
              className="bg-[#124636] hover:bg-[#0e3528] text-white h-11"
              disabled={state === "sending"}
              type="submit"
            >
              <Send />
              {state === "sending" ? "Sending…" : "Send message"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
