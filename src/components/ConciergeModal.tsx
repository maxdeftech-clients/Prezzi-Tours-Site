import { useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Phone,
  Pencil,
} from "lucide-react";
import { IconBrandWhatsapp } from "@tabler/icons-react";
import { PORT_HUBS, TOURS, WHATSAPP_NUMBER_E164 } from "../data/toursData";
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
const displayPhone = WHATSAPP_NUMBER_E164.replace(
  /^(\d)(\d{3})(\d{3})(\d{4})$/,
  "+$1 $2 $3 $4",
);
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
    <label>
      {label}
      <span className="trip-choice">
        <select value={value} onChange={(e) => change(e.target.value)}>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <ChevronDown size={16} />
      </span>
    </label>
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
  const url = "https://wa.me/" + WHATSAPP_NUMBER_E164;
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
                : "Tell our team what you have in mind. You’ll review your message before opening WhatsApp."}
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
                  <IconBrandWhatsapp size={20} />
                  Continue to WhatsApp
                  <ArrowUpRight size={18} />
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
                <label>
                  WhatsApp number
                  <input
                    type="tel"
                    autoComplete="tel"
                    required
                    pattern=".*[0-9].*"
                    maxLength={35}
                    placeholder="+1 876 000 0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </label>
                <label>
                  Message
                  <Textarea
                    rows={2}
                    required
                    maxLength={1200}
                    placeholder="When are you visiting, where are you staying and how many people are coming?"
                    value={details}
                    onChange={(e) => {
                      e.currentTarget.setCustomValidity(
                        e.target.value.trim() ? "" : "Enter a message.",
                      );
                      setDetails(e.target.value);
                    }}
                  />
                </label>
                <button className="trip-next" type="submit">
                  Review message <ArrowRight size={18} />
                </button>
              </form>
            )}
            <footer>
              <a href={"tel:+" + WHATSAPP_NUMBER_E164}>
                <Phone size={15} />
                {displayPhone}
              </a>
              <a href={url} target="_blank" rel="noopener noreferrer">
                <IconBrandWhatsapp size={18} />
                Chat directly <ArrowUpRight size={14} />
              </a>
            </footer>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
};
