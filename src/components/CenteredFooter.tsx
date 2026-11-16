import { OptimizedImage } from "./OptimizedImage";
import {
  IconBrandWhatsapp,
  IconBrandInstagram,
  IconBrandTiktok,
} from "@tabler/icons-react";
import { ArrowUpRight } from "lucide-react";
import { ScreenView, PolicySectionId } from "../types/tours";

export function CenteredFooter({
  onNavigate,
  onOpenPolicy,
}: {
  onNavigate: (screen: ScreenView) => void;
  onOpenPolicy: (section: PolicySectionId) => void;
}) {
  return (
    <footer className="centered-island-footer">
      <div className="centered-footer-inner">
        <button
          className="centered-footer-logo"
          onClick={() => onNavigate("home")}
          aria-label="Prezzi Tours home"
        >
          <OptimizedImage
            src="/assets/prezzi-logo-transparent.png"
            alt="Prezzi Tours"
            width="180"
            height="150"
            loading="lazy"
          />
        </button>
        <nav aria-label="Footer navigation" className="centered-footer-links">
          <button onClick={() => onNavigate("home")}>Home</button>
          <button onClick={() => onNavigate("about")}>About Us</button>
          <button onClick={() => onNavigate("excursions")}>Excursions</button>
          <button onClick={() => onNavigate("charters")}>
            Combos & Charters
          </button>
          <button onClick={() => onNavigate("ports")}>Ports & Pickups</button>
          <button onClick={() => onNavigate("bookings")}>My Bookings</button>
          <button onClick={() => onOpenPolicy("privacy")}>Privacy</button>
          <button onClick={() => onOpenPolicy("terms")}>Terms</button>
          <button onClick={() => onOpenPolicy("refund")}>Refunds</button>
        </nav>
        <div className="centered-footer-bottom">
          <p>
            © {new Date().getFullYear()} Prezzi Tours Jamaica. All rights
            reserved.
          </p>
          <nav aria-label="Social links">
            <a
              href="https://www.instagram.com/prezzitours/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Prezzi Tours on Instagram"
            >
              <IconBrandInstagram size={23} stroke={1.5} />
              <span className="sr-only">Instagram</span>
            </a>
            <a
              href="https://www.tiktok.com/@prezzitourss"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Prezzi Tours on TikTok"
            >
              <IconBrandTiktok size={23} stroke={1.5} />
              <span className="sr-only">TikTok</span>
            </a>
            <a
              href="https://wa.me/qr/OCNPF3ESB4FQM1"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with Prezzi Tours on WhatsApp"
            >
              <IconBrandWhatsapp size={23} stroke={1.5} />
              <span>WhatsApp</span>
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
