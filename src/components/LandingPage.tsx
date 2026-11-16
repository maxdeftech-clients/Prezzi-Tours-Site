import StickyScrollRevealDemo from "./sticky-scroll-reveal-demo";
import { CloudShader } from "./ui/cloud-shader";
import { ScrollStoryCollage } from "./ScrollStoryCollage";
import { ScrollMemoryGrid } from "./ScrollMemoryGrid";
import React from "react";
import { motion, MotionConfig, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Clock3,
  Heart,
  MapPin,
  MessageCircle,
  Palmtree,
  Route,
  Ship,
  Sparkles,
  Sun,
  Waves,
} from "lucide-react";
import {
  TOURS,
  FAQ_ITEMS,
  WHATSAPP_NUMBER_E164,
  WHATSAPP_NUMBER_DISPLAY,
} from "../data/toursData";
import { useCurrency } from "../context/CurrencyContext";
import { PolicySectionId, PortId, ScreenView, Tour } from "../types/tours";
import { Button } from "./ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import "./landing.css";

interface LandingPageProps {
  onNavigate: (screen: ScreenView) => void;
  onSelectTour: (tour: Tour) => void;
  onSelectPort: (port: Exclude<PortId, "all">) => void;
  onOpenPolicy: (section: PolicySectionId) => void;
  onOpenConcierge: () => void;
}

const photos = {
  raft: "/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.54.45_PM_4af5991f.jpeg",
  guests:
    "/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.41.09_PM_6b4192a8.jpeg",
  falls: "/src/assets/images/hero_jamaica_waterfall_1794811645114.jpg",
  sail: "/src/assets/images/tour_catamaran_negril_1794811646098.jpg",
  horse:
    "/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.41.05_PM_10571703.jpeg",
};
const collections = [
  {
    id: "favourites",
    label: "A little of everything",
    icon: Sun,
    tours: [
      "bamboo-river-rafting",
      "blue-hole-secret-falls",
      "ricks-cafe-seven-mile",
    ],
  },
  {
    id: "slow",
    label: "Slow & scenic",
    icon: Palmtree,
    tours: [
      "bamboo-river-rafting",
      "ricks-cafe-seven-mile",
      "bird-sanctuary-adventure",
    ],
  },
  {
    id: "water",
    label: "Make a splash",
    icon: Waves,
    tours: [
      "blue-hole-secret-falls",
      "dunns-river-falls",
      "catamaran-snorkelling",
    ],
  },
  {
    id: "adventure",
    label: "Chase a thrill",
    icon: Sparkles,
    tours: ["atv-adventure", "jet-car-jamaica", "mystic-mountain"],
  },
];
const regions: { id: Exclude<PortId, "all">; name: string; note: string }[] = [
  { id: "montego-bay", name: "Montego Bay", note: "Where your story begins" },
  { id: "ocho-rios", name: "Ocho Rios", note: "Waterfalls & wild wonder" },
  { id: "falmouth", name: "Falmouth", note: "River days & glowing nights" },
  { id: "negril", name: "Negril", note: "A slower kind of sunshine" },
];

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function MemoryPhoto({
  src,
  alt,
  caption,
  className,
  rotate,
  onClick,
  eager = false,
}: {
  src: string;
  alt: string;
  caption: string;
  className: string;
  rotate: number;
  onClick: () => void;
  eager?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.button
      type="button"
      className={`memory-photo ${className}`}
      onClick={onClick}
      aria-label={`Explore ${caption}`}
      initial={reduced ? false : { opacity: 0, y: 25, rotate: 0 }}
      animate={{ opacity: 1, y: 0, rotate }}
      whileHover={
        reduced ? undefined : { rotate: 0, y: -8, scale: 1.035, zIndex: 5 }
      }
      whileFocus={reduced ? undefined : { rotate: 0, y: -5 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <img
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
      <span>
        {caption}
        <ArrowUpRight size={15} />
      </span>
    </motion.button>
  );
}

export function LandingPage({
  onNavigate,
  onSelectTour,
  onSelectPort,
  onOpenPolicy,
  onOpenConcierge,
}: LandingPageProps) {
  const { currency, toggleCurrency, formatPrice } = useCurrency();
  const openTour = (id: string) => {
    const tour = TOURS.find((t) => t.id === id);
    if (tour) onSelectTour(tour);
  };
  const scrollToExperiences = () =>
    document
      .getElementById("island-experiences")
      ?.scrollIntoView({
        behavior: window.matchMedia("(prefers reduced motion: reduce)").matches
          ? "instant"
          : "smooth",
      });

  return (
    <MotionConfig reducedMotion="user">
      <div className="island-landing">
        <section className="island-hero" aria-labelledby="island-hero-title">
          <div className="hero-paper" aria-hidden="true">
            <CloudShader className="absolute inset-0 h-full min-h-0 w-full rounded-[32px] opacity-80" speed={0.45} count={6} cloudColor="#fffdf6" skyTopColor="#3876ba" skyBottomColor="#8cbfe8" />
            <div className="pointer-events-none absolute inset-0 rounded-[32px] bg-[radial-gradient(ellipse_at_50%_35%,#fbfaf6b8_0%,transparent_75%)]" />
          </div>
          <div className="hero-copy">
            <Reveal>
              <span className="island-eyebrow hero eyebrow">
                <span className="jamaica-colours" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>{" "}
                A small island. A whole lot of soul.
              </span>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 id="island-hero-title">
                A little Jamaica.
                <br />A lifetime of <em>memories.</em>
              </h1>
            </Reveal>
            <Reveal delay={0.16}>
              <p>
                River dips. Roadside stops. That first ocean breeze.
                <br className="desktop-break" /> Come for the island. Leave with
                a little of it in you.
              </p>
            </Reveal>
            <Reveal delay={0.24} className="hero-actions">
              <Button
                className="island-button signature-button"
                variant="outline"
                onClick={scrollToExperiences}
              >
                Find your kind of Jamaica <ArrowUpRight size={18} />
              </Button>
              <button className="island-text-link" onClick={onOpenConcierge}>
                Or, let’s dream up your day <ArrowRight size={14} />
              </button>
            </Reveal>
            <Reveal delay={0.32}>
              <div className="hero-detail">
                <MapPin size={13} /> Locally rooted. Personally planned. Always
                irie.
              </div>
            </Reveal>
          </div>
          <div className="hero-memory-wall">
            <MemoryPhoto
              className="memory-raft"
              src={photos.raft}
              alt="A Prezzi Tours guest enjoying a bamboo raft on a Jamaican river"
              caption="On island time"
              rotate={-9}
              onClick={() => openTour("bamboo-river-rafting")}
              eager
            />
            <MemoryPhoto
              className="memory-guests"
              src={photos.guests}
              alt="Friends making memories at Dunn’s River Falls"
              caption="Better together"
              rotate={8}
              onClick={() => openTour("dunns-river-falls")}
              eager
            />
            <MemoryPhoto
              className="memory-falls"
              src={photos.falls}
              alt="Turquoise pools and waterfalls surrounded by lush Jamaican rainforest"
              caption="Take the scenic route"
              rotate={-5}
              onClick={() => openTour("blue-hole-secret-falls")}
              eager
            />
            <MemoryPhoto
              className="memory-sail"
              src={photos.sail}
              alt="A catamaran sailing past the Jamaican coastline in the evening light"
              caption="Chasing the last light"
              rotate={7}
              onClick={() => openTour("catamaran-snorkelling")}
              eager
            />
            <div className="hero-sun" aria-hidden="true">
              <Sun strokeWidth={1} />
              <span>
                More sunshine.
                <br />
                Less schedule.
              </span>
            </div>
            <div className="hero-stamp" aria-hidden="true">
              <img className="hero-stamp-logo" src="/assets/prezzi-official-logo.png" alt="" />
              <span>
                GOOD TIMES
                <br />
                GROWN IN JAMAICA
              </span>
            </div>
            <div className="memory-note">
              <Heart size={16} strokeWidth={1.5} />
              <p>
                Wish you were here.
                <br />
                <span>Soon, you could be.</span>
              </p>
            </div>
          </div>
          <button className="hero-scroll" onClick={scrollToExperiences}>
            Your next favourite memory <ArrowDown size={15} />
          </button>
        </section>

        <ScrollMemoryGrid onSelect={onSelectTour} />

        <section
          className="island-intro island-container"
          aria-label="The Prezzi way"
        >
          <Reveal>
            <div className="intro-label">
              <span className="tiny-sun">✳</span> THE PREZZI WAY
            </div>
            <h2>
              A warm welcome.
              <br />
              And the keys to <em>the island.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.12}>
            <p>
              There’s the Jamaica you see on a postcard. And then there’s the
              one you feel. We’re here to take you a little closer—with local
              know-how, room for a detour, and a day that feels like yours.
            </p>
            <div className="intro-promises">
              <span>
                <MapPin /> Local pickup
              </span>
              <span>
                <Route /> Your pace
              </span>
              <span>
                <Heart /> Personal touches
              </span>
            </div>
          </Reveal>
        </section>

        <section
          id="island-experiences"
          className="island-experiences island-container"
          aria-labelledby="experiences-title"
        >
          <Reveal className="section-heading">
            <div>
              <span className="island-kicker">FOLLOW YOUR GOOD FEELING</span>
              <h2 id="experiences-title">
                What’s your kind of <em>happy?</em>
              </h2>
            </div>
            <button
              className="island-text-link"
              onClick={() => onNavigate("excursions")}
            >
              Explore all {TOURS.length} experiences <ArrowUpRight size={17} />
            </button>
          </Reveal>
          <Tabs defaultValue="favourites" className="experience-tabs">
            <div className="experience-controls">
              <TabsList
                className="island-tabs-list"
                aria-label="Find your kind of experience"
              >
                {collections.map(({ id, label, icon: Icon }) => (
                  <TabsTrigger key={id} value={id} className="island-tab">
                    <Icon size={15} />
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
              <button
                className="island-currency"
                onClick={toggleCurrency}
                aria-label={`Switch prices to ${currency === "USD" ? "JMD" : "USD"}`}
              >
                {currency} <span>⇄</span>
              </button>
            </div>
            {collections.map((collection) => (
              <TabsContent
                value={collection.id}
                key={collection.id}
                className="experience-panel"
              >
                <div className="experience-grid">
                  {collection.tours.map((id, index) => {
                    const tour = TOURS.find((t) => t.id === id);
                    if (!tour) return null;
                    return (
                      <motion.button
                        key={id}
                        type="button"
                        onClick={() => onSelectTour(tour)}
                        className={`experience-card experience-card-${index}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3, delay: index * 0.06 }}
                      >
                        <div className="experience-image">
                          <img
                            src={tour.image}
                            alt={tour.title}
                            loading="lazy"
                            className={tour.imagePosition}
                          />
                          <span className="experience-category">
                            {tour.categoryLabel}
                          </span>
                          <span className="experience-arrow">
                            <ArrowUpRight size={20} />
                          </span>
                        </div>
                        <div className="experience-description">
                          <div className="experience-meta">
                            <span>
                              <Clock3 size={12} />
                              {tour.durationLabel}
                            </span>
                            <span>{tour.difficulty}</span>
                          </div>
                          <h3>{tour.title}</h3>
                          <p>{tour.subtitle}</p>
                          <div className="experience-price">
                            {tour.pricingType === "fixed" ? (
                              <>
                                <strong>
                                  {formatPrice(tour.priceAdult, {
                                    includeCode: true,
                                  })}
                                </strong>
                                <span> / adult</span>
                              </>
                            ) : (
                              <>
                                <strong>Your day, your quote</strong>
                                <ArrowRight size={16} />
                              </>
                            )}
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </TabsContent>
            ))}
          </Tabs>
          <div className="experience-footnote">
            <span>Little adventures. Big “remember when” energy.</span>
            <Button
              className="island-button"
              variant="outline"
              onClick={() => onNavigate("excursions")}
            >
              See every experience <ArrowRight />
            </Button>
          </div>
        </section>

        <section
          className="island-story island-container"
          aria-labelledby="story-title"
        >
          <ScrollStoryCollage>
            <div className="story-colour-paper" />
            <img
              className="story-main-photo"
              src={photos.guests}
              alt="A group of Prezzi Tours guests outside Dunn’s River Falls"
              loading="lazy"
            />
            <div className="story-small-photo">
              <img
                src={photos.horse}
                alt="Horseback riding in the warm Caribbean water"
                loading="lazy"
              />
              <span>This is the good stuff.</span>
            </div>
            <span className="story-photo-note">
              Less tour group.
              <br />
              More good company.
            </span>
            <span className="story-heart" aria-hidden="true">
              ♡
            </span>
          </ScrollStoryCollage>
          <Reveal className="story-copy">
            <span className="island-kicker">YOUR PEOPLE ON THE ISLAND</span>
            <h2 id="story-title">
              Arrive as a visitor.
              <br />
              Explore like <em>a friend.</em>
            </h2>
            <p>
              No two people dream of the same Jamaica. Maybe yours is a quiet
              river morning. Maybe it’s muddy trails, saltwater hair, and one
              more stop before sunset.
            </p>
            <p>
              Tell us what a good day looks like. We’ll connect the dots—from
              your hotel or cruise port to the places you’ll be talking about
              long after you’re home.
            </p>
            <Button
              variant="outline"
              className="island-button"
              onClick={() => onNavigate("charters")}
            >
              Make the day your own <ArrowUpRight />
            </Button>
            <span className="handwritten story-signoff">
              Your journey, our priority.
            </span>
          </Reveal>
        </section>

        <StickyScrollRevealDemo />

        <section
          className="island-how island-container"
          aria-labelledby="how-title"
        >
          <Reveal className="center-heading">
            <span className="island-kicker">LESS PLANNING. MORE LIVING.</span>
            <h2 id="how-title">
              Good days come <em>easy.</em>
            </h2>
          </Reveal>
          <div className="how-grid">
            {[
              {
                n: "01",
                icon: Sun,
                title: "Pick your happy place.",
                text: "Find an experience you love, or mix a few into your own island adventure.",
                action: "Find an experience",
                onClick: () => onNavigate("excursions"),
              },
              {
                n: "02",
                icon: MessageCircle,
                title: "Say a little hello.",
                text: "Share your dates, your people, and your pickup spot. We’ll help with the details.",
                action: "Chat with our team",
                onClick: onOpenConcierge,
              },
              {
                n: "03",
                icon: Palmtree,
                title: "We’ll take it from here.",
                text: "Meet your driver, settle in, and let Jamaica do what Jamaica does best.",
                action: "Find your pickup",
                onClick: () => onNavigate("ports"),
              },
            ].map(({ n, icon: Icon, title, text, action, onClick }, index) => (
              <Reveal key={n} delay={index * 0.08} className="how-step">
                <div className="how-step-top">
                  <span>{n}</span>
                  <Icon size={28} strokeWidth={1.2} />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
                <button className="island-text-link" onClick={onClick}>
                  {action}
                  <ArrowRight size={14} />
                </button>
              </Reveal>
            ))}
          </div>
        </section>

        <section
          className="island-regions island-container"
          aria-labelledby="regions-title"
        >
          <Reveal className="region-heading">
            <span className="island-kicker">
              <Ship size={14} /> FROM SHIP TO SHORE. FROM LOBBY TO LET’S GO.
            </span>
            <h2 id="regions-title">
              Wherever you land,
              <br />
              we’ll meet you <em>there.</em>
            </h2>
            <p>
              Hotel, villa, or cruise port. Your island day starts at your
              doorstep.
            </p>
          </Reveal>
          <div className="region-list">
            {regions.map((region, index) => (
              <Reveal key={region.id} delay={index * 0.05}>
                <button onClick={() => onSelectPort(region.id)}>
                  <span className="region-number">0{index + 1}</span>
                  <span>
                    <strong>{region.name}</strong>
                    <small>{region.note}</small>
                  </span>
                  <ArrowUpRight size={22} />
                </button>
              </Reveal>
            ))}
          </div>
        </section>

        <section
          className="island-faq island-container"
          aria-labelledby="faq-title"
        >
          <Reveal>
            <span className="island-kicker">A FEW THINGS BEFORE YOU GO</span>
            <h2 id="faq-title">
              Curious?
              <br />
              <em>Good.</em>
            </h2>
            <p>We like a well prepared free spirit.</p>
            <button className="island-text-link" onClick={onOpenConcierge}>
              Ask us anything <MessageCircle size={16} />
            </button>
          </Reveal>
          <Reveal>
            <Accordion type="single" collapsible className="island-accordion">
              {FAQ_ITEMS.slice(0, 5).map((faq) => (
                <AccordionItem value={faq.id} key={faq.id}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent>{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </section>

        <section className="island-final" aria-labelledby="final-title">
          <Reveal>
            <span className="final-sun" aria-hidden="true">
              <Sun strokeWidth={1.1} />
            </span>
            <span className="island-kicker">
              SOMEWHERE, A GOOD DAY IS WAITING.
            </span>
            <h2 id="final-title">
              Let’s make it
              <br />
              <em>one to remember.</em>
            </h2>
            <p>
              Bring your people. Bring your curiosity.
              <br />
              We’ll bring the Jamaica.
            </p>
            <Button
              variant="outline"
              className="island-button signature-button"
              onClick={onOpenConcierge}
            >
              Let’s plan your island day <ArrowUpRight />
            </Button>
            <span className="handwritten">
              One love. A thousand little memories.
            </span>
          </Reveal>
        </section>

        <footer className="island-footer island-container">
          <div className="island-footer-top">
            <button
              className="island-wordmark"
              onClick={() => {
                onNavigate("home");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              aria-label="Prezzi Tours home"
            >
              <img className="official-nav-logo" src="/assets/prezzi-official-logo.png" alt="Prezzi Tours" />
            </button>
            <p>
              Good times. Great company.
              <br />A little piece of Jamaica, just for you.
            </p>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER_E164}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={17} /> Say hello on WhatsApp{" "}
              <ArrowUpRight size={15} />
              <small>+{WHATSAPP_NUMBER_DISPLAY}</small>
            </a>
          </div>
          <div className="island-footer-bottom">
            <span>
              © {new Date().getFullYear()} Prezzi Tours. Made of island
              memories.
            </span>
            <nav aria-label="Footer navigation">
              <button onClick={() => onNavigate("excursions")}>
                Excursions
              </button>
              <button onClick={() => onNavigate("charters")}>Charters</button>
              <button onClick={() => onNavigate("ports")}>Pickups</button>
              <button onClick={() => onNavigate("bookings")}>
                My Bookings
              </button>
              <button onClick={() => onOpenPolicy("refund")}>
                Travel policies
              </button>
              <button onClick={() => onOpenPolicy("privacy")}>Privacy</button>
            </nav>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
