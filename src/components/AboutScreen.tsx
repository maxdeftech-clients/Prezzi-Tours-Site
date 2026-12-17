import { ContactForm } from "./ContactForm";
import { CONTACT_LINES } from "../data/toursData";
import { OptimizedImage } from "./OptimizedImage";
import { useState } from "react";
import { Phone, MapPin, FileCheck2, MessageCircle } from "lucide-react";
import { Camera, Clapperboard } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "./ui/button";
import { ImageLightboxModal } from "./ImageLightboxModal";
import { ScreenView } from "../types/tours";

export function RegistrationSummary({ onAbout }: { onAbout?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="registration-summary">
        <div className="registration-symbol">
          <FileCheck2 size={28} strokeWidth={1.4} />
        </div>
        <div>
          <span className="island-kicker">ROOTED HERE. REGISTERED HERE.</span>
          <h3>A Jamaican business, with pride.</h3>
          <p>
            PREZZITOURS · Business registration No. 12613/2025.
            <br />
            Registered 11 September 2025. Registration expires 12 September
            2028.
          </p>
        </div>
        <div className="registration-actions">
          <Button
            variant="outline"
            className="island-button"
            onClick={() => setOpen(true)}
          >
            View business registration
          </Button>
          {onAbout && (
            <button className="island-text-link" onClick={onAbout}>
              Meet Prezzi Tours
            </button>
          )}
        </div>
      </div>
      <ImageLightboxModal
        isOpen={open}
        title="PREZZITOURS business registration certificate"
        images={["/assets/prezzitours-registration.png"]}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
export function AboutScreen({
  onNavigate,
}: {
  onNavigate: (screen: ScreenView) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <div className="island-landing about-page">
      <section className="about-intro island-container">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
        >
          <span className="island-kicker">
            <OptimizedImage
              className="jamaica-flag"
              src="/assets/jamaica-flag.svg"
              alt="Jamaican flag"
            />{" "}
            OUR ISLAND. OUR HOME.
          </span>
          <h1>
            A little local heart.
            <br />A whole lot of <em>Jamaica.</em>
          </h1>
          <p>
            We’re Prezzi Tours, a Jamaican tour business based in Montego Bay,
            Saint James. We help visitors connect the dots between their
            arrival, their pickup, and the island experiences they came to find.
          </p>
          <p>
            From river mornings to coastal sunsets, we bring local knowledge and
            personal planning to your day. Travel from Montego Bay, Ocho Rios,
            Falmouth, or Negril, and explore at a pace that feels like yours.
          </p>
          <Button
            variant="outline"
            className="island-button"
            onClick={() => onNavigate("excursions")}
          >
            Find your island adventure
          </Button>
        </motion.div>
        <div className="about-island-art">
          <OptimizedImage
            src="/assets/jamaica-island-cutout.png"
            alt="Jamaica island silhouette filled with the Jamaican flag"
          />
          <span className="handwritten">Small island. Big welcome.</span>
        </div>
      </section>
      <section
        className="about-contact island-container"
        aria-labelledby="contact-title"
      >
        <div>
          <span className="island-kicker">LET’S MAKE A GOOD DAY HAPPEN</span>
          <h2 id="contact-title">
            Your people
            <br />
            <em>on the island.</em>
          </h2>
          <p>
            Reach us directly to talk dates, pickup details, or your perfect mix
            of adventures.
          </p>
          <div className="contact-links mt-6">
            {CONTACT_LINES.map((line) => (
              <div key={line.number} className="flex flex-wrap gap-3">
                <a
                  className="flex gap-2 items-center"
                  href={"tel:+" + line.number}
                >
                  <Phone size={18} />
                  <span>
                    <small>{line.label.toUpperCase()}</small>
                    {line.display}
                  </span>
                </a>
                <a
                  className="flex gap-2 items-center"
                  href={"https://wa.me/" + line.number}
                  aria-label={"WhatsApp " + line.display}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={18} /> WhatsApp
                </a>
              </div>
            ))}
            <a
              href="https://www.instagram.com/prezzitours/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Camera />
              <span>
                <small>INSTAGRAM</small>@prezzitours
              </span>
            </a>
            <a
              href="https://www.tiktok.com/@prezzitourss"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Clapperboard />
              <span>
                <small>TIKTOK</small>@prezzitourss
              </span>
            </a>
            <div>
              <MapPin />
              <span>
                <small>BASED IN</small>Montego Bay, Saint James, Jamaica
              </span>
            </div>
          </div>
        </div>
        <ContactForm />
      </section>
      <section
        className="island-container about-registration"
        aria-label="Business registration"
      >
        <RegistrationSummary />
        <p className="registration-note">
          Registered under Jamaica’s Registration of Business Names Act for
          tours. Nature code 63042: Planners and Organizers of Tours. The
          certificate is shown as supplied.
        </p>
      </section>
    </div>
  );
}
