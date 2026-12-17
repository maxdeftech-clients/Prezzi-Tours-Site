import { Input, Select } from "./ui/input";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { useRef, useState, type FormEvent } from "react";
import { ChevronDown, Phone, Pencil, MessageCircle } from "lucide-react";
import { PORT_HUBS, TOURS, CONTACT_LINES } from "../data/toursData";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "./ui/dialog";
import { Textarea } from "./ui/textarea";
import { OptimizedImage } from "./OptimizedImage";
import "./concierge.css";

interface ConciergeModalProps {
  isOpen: boolean;
  prefilledTour?: string;
  onClose: () => void;
}
const formatLine = (number: string) =>
  number.replace(/^(\d)(\d{3})(\d{3})(\d{4})$/, "+$1 $2 $3 $4");
const topics = [
  "Tour pricing",
  "Custom activity combo",
  "Nightlife & VIP transport",
  "Cruise pier pickup time",
];
function Choice({
  label,
  value,
  options,
  change,
}: {
  label: string;
  value: string;
  options: string[];
  change: (v: string) => void;
}) {
  return (
    <Label>
      {label}
      <span className="trip-choice">
        <Select value={value} onChange={(e) => change(e.target.value)}>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </Select>
        <ChevronDown size={16} />
      </span>
    </Label>
  );
}
export const ConciergeModal = ({
  isOpen,
  prefilledTour,
  onClose,
}: ConciergeModalProps) => {
  const [topic, setTopic] = useState(
    prefilledTour?.includes("Nightlife") ? topics[2] : topics[0],
  );
  const [port, setPort] = useState(PORT_HUBS[0].name);
  const [tour, setTour] = useState(prefilledTour || TOURS[0].title);
  const [phone, setPhone] = useState("");
  const [details, setDetails] = useState("");
  const [review, setReview] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [line, setLine] = useState(CONTACT_LINES[0].number);
  const url = "https://wa.me/" + line;
  const draft = [
    "Hi Prezzi Tours!",
    topic,
    "Departure: " + port,
    "Activity: " + tour,
    "WhatsApp: " + phone.trim(),
    "",
    details.trim(),
  ].join("\n");
  function stage(next: boolean) {
    setReview(next);
    requestAnimationFrame(() => {
      panel.current?.scrollTo(0, 0);
      title.current?.focus({ preventScroll: true });
    });
  }
  function changeTopic(value: string) {
    setTopic(value);
    if (value === topics[2] && tour === TOURS[0].title) {
      const nightlife = TOURS.find((t) => t.id === "jamaica-nightlife");
      if (nightlife) setTour(nightlife.title);
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    stage(true);
  }
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <DialogContent
        className="trip-dialog"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          title.current?.focus();
        }}
      >
        <div ref={panel} className="trip-scroll">
          <aside className="trip-photo">
            <OptimizedImage
              src="/src/assets/images/tour_bamboo_rafting_1794811647467.jpg"
              alt=""
              loading="eager"
              sizes="420px"
            />
            <div className="trip-location">
              <OptimizedImage
                src="/assets/jamaica-island-cutout.png"
                alt=""
                className="hero-island-mark"
                loading="eager"
              />{" "}
              Montego Bay, Jamaica
            </div>
            <div className="trip-invite">
              Let’s plan <em>your trip.</em>
            </div>
          </aside>
          <section className="trip-desk">
            <DialogTitle ref={title} tabIndex={-1}>
              {review ? "Review your message" : "Your trip details"}
            </DialogTitle>
            <DialogDescription>
              {review
                ? "Open WhatsApp and tap Send to reach Prezzi Tours."
                : "Share your plans, then review your message before opening WhatsApp."}
            </DialogDescription>
            {review ? (
              <div className="trip-review">
                <div>
                  <strong>To Prezzi Tours</strong>
                  <button type="button" onClick={() => stage(false)}>
                    <Pencil size={14} />
                    Edit details
                  </button>
                </div>
                <p>{draft}</p>
                <a
                  className="trip-next"
                  href={url + "?text=" + encodeURIComponent(draft)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={20} />
                  Continue to WhatsApp
                </a>
              </div>
            ) : (
              <form onSubmit={submit}>
                <Choice
                  label="What can we help with?"
                  value={topic}
                  change={changeTopic}
                  options={topics}
                />
                <div className="trip-pair">
                  <Choice
                    label="Departure port"
                    value={port}
                    change={setPort}
                    options={PORT_HUBS.map((h) => h.name)}
                  />
                  <Choice
                    label="Activity"
                    value={tour}
                    change={setTour}
                    options={Array.from(
                      new Set([...TOURS.map((t) => t.title), tour]),
                    )}
                  />
                </div>
                <Label>
                  WhatsApp number
                  <Input
                    type="tel"
                    autoComplete="tel"
                    required
                    pattern=".*[0-9].*"
                    maxLength={35}
                    placeholder="+1 876 000 0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </Label>
                <Label>
                  Message
                  <Textarea
                    rows={2}
                    required
                    maxLength={1200}
                    placeholder="Travel dates, hotel or ship, and group size"
                    value={details}
                    onChange={(e) => {
                      e.currentTarget.setCustomValidity(
                        e.target.value.trim() ? "" : "Enter a message.",
                      );
                      setDetails(e.target.value);
                    }}
                  />
                </Label>
                <Button className="trip-next h-auto" type="submit">
                  Review message
                </Button>
              </form>
            )}
            <div className="mt-4">
              <Choice
                label="Call or WhatsApp"
                value={CONTACT_LINES.find((l) => l.number === line)!.display}
                change={(value) =>
                  setLine(
                    CONTACT_LINES.find((l) => l.display === value)!.number,
                  )
                }
                options={CONTACT_LINES.map((l) => l.display)}
              />
            </div>
            <footer>
              <a href={"tel:+" + line}>
                <Phone size={15} />
                {formatLine(line)}
              </a>
              <a href={url} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={18} />
                Chat directly
              </a>
            </footer>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
};
