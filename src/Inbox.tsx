import { useEffect, useState } from "react";
import { Mail, MessageCircle, RefreshCw } from "lucide-react";
import { Card, CardContent } from "./components/ui/card";
import { Button } from "./components/ui/button";
import { Input, Select } from "./components/ui/input";

type Message = {
  id: string;
  name: string;
  email: string;
  phone: string;
  created_at: string;
  message: string;
  status: "New" | "Read" | "Resolved";
};
export function Inbox({
  request,
}: {
  request: (update?: object) => Promise<Message[] | Message>;
}) {
  const [rows, set] = useState<Message[]>(),
    [error, fail] = useState(false),
    [busy, loading] = useState(false);
  const [q, search] = useState(""),
    [status, filter] = useState("");
  async function sync(update?: object) {
    if (busy) return;
    loading(true);
    fail(false);
    try {
      const data = await request(update);
      if (Array.isArray(data)) set(data);
      else set((prev) => prev?.map((row) => (row.id === data.id ? data : row)));
    } catch {
      fail(true);
    } finally {
      loading(false);
    }
  }
  useEffect(() => {
    void sync();
  }, []);
  useEffect(() => {
    if (busy) return;
    const refresh = () => {
      if (!document.hidden) void sync();
    };
    const timer = setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [busy]);
  const shown = rows?.filter(
    (m) =>
      (!status || status === m.status) &&
      [m.name, m.email, m.phone, m.message]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <section className="space-y-5">
      <div className="headline">
        <h1>Inbox</h1>
        {rows && (
          <span>{rows.filter((m) => m.status === "New").length} new</span>
        )}
        <Button variant="outline" disabled={busy} onClick={() => sync()}>
          <RefreshCw />
          Refresh
        </Button>
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="w-full max-w-sm">
          <Input
            type="search"
            placeholder="Search messages"
            aria-label="Search messages"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <div>
          <Select
            aria-label="Message status"
            value={status}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">All messages</option>
            {["New", "Read", "Resolved"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        </div>
      </div>
      {error && (
        <p role="alert">Couldn’t sync messages. Refresh and try again.</p>
      )}
      {!rows && busy && <p>Loading messages…</p>}
      {shown?.length === 0 && (
        <p>
          {rows?.length
            ? "No matching messages."
            : "Contact form messages will appear here."}
        </p>
      )}
      {shown?.map((m) => {
        const phone = m.phone.replace(/\D/g, "");
        return (
          <Card key={m.id} className="bg-white shadow-none">
            <CardContent className="space-y-4 wrap-anywhere">
              <div className="flex justify-between items-start flex-wrap gap-3">
                <div>
                  <h2>{m.name}</h2>
                  <div className="mt-1 text-sm">
                    {m.email} {m.phone}
                  </div>
                </div>
                <div className="text-xs">
                  {new Date(m.created_at).toLocaleString("en-US", {
                    timeZone: "America/Jamaica",
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}{" "}
                  · Jamaica · <strong>{m.status}</strong>
                </div>
              </div>
              <p className="whitespace-pre-wrap max-w-3xl">{m.message}</p>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline">
                  <a
                    href={
                      "mailto:" +
                      encodeURIComponent(m.email) +
                      "?subject=Prezzi%20Tours%20inquiry"
                    }
                  >
                    <Mail />
                    Reply by email
                  </a>
                </Button>
                {phone && (
                  <Button asChild variant="outline">
                    <a
                      href={
                        "https://wa.me/" +
                        (phone.length === 10 && /^(876|658)/.test(phone)
                          ? "1"
                          : "") +
                        phone
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle />
                      WhatsApp
                    </a>
                  </Button>
                )}
                {m.status === "New" && (
                  <Button
                    variant="ghost"
                    disabled={busy}
                    onClick={() => sync({ id: m.id, status: "Read" })}
                  >
                    Mark read
                  </Button>
                )}
                <Button
                  disabled={busy}
                  className="bg-[#124636] text-white hover:bg-[#0e3528]"
                  onClick={() =>
                    sync({
                      id: m.id,
                      status: m.status === "Resolved" ? "New" : "Resolved",
                    })
                  }
                >
                  {m.status === "Resolved" ? "Reopen" : "Resolve"}
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
