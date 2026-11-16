import React, { useState } from "react";
import { ArrowUpRight, Menu, Palmtree } from "lucide-react";
import { ScreenView } from "../types/tours";
import { Button } from "./ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import "./landing.css";

interface NavbarProps {
  activeScreen: ScreenView;
  bookingCount: number;
  onNavigate: (screen: ScreenView) => void;
  onOpenConcierge: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeScreen,
  bookingCount,
  onNavigate,
  onOpenConcierge,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navItems: { id: ScreenView; label: string }[] = [
    { id: "home", label: "Home" },
    { id: "excursions", label: "Excursions" },
    { id: "charters", label: "Combos & Charters" },
    { id: "ports", label: "Ports & Pickups" },
    {
      id: "bookings",
      label: bookingCount > 0 ? `My Bookings (${bookingCount})` : "My Bookings",
    },
  ];
  const handleSelect = (screen: ScreenView) => {
    onNavigate(screen);
    setMobileMenuOpen(false);
  };
  const links = navItems.map((item) => (
    <button
      key={item.id}
      type="button"
      onClick={() => handleSelect(item.id)}
      aria-current={
        activeScreen === item.id ||
        (item.id === "excursions" && activeScreen === "detail")
          ? "page"
          : undefined
      }
      className="island-nav-link"
    >
      {item.label}
    </button>
  ));

  return (
    <header className="island-header">
      <a className="island-skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="island-nav">
        <button
          type="button"
          onClick={() => handleSelect("home")}
          className="island-wordmark"
          aria-label="Prezzi Tours home"
        >
          <span className="island-brand-icon">
            <Palmtree size={23} strokeWidth={1.6} />
          </span>
          <span>
            prezzi<span className="wordmark-dot">.</span>
            <small>TOURS · JAMAICA</small>
          </span>
        </button>
        <nav aria-label="Primary navigation" className="island-desktop-links">
          {links}
        </nav>
        <Button
          onClick={onOpenConcierge}
          variant="outline"
          className="island-button island-nav-cta"
        >
          Let’s plan a trip <ArrowUpRight />
        </Button>
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="island-menu-toggle"
              aria-label="Open navigation menu"
            >
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent className="island-mobile-sheet">
            <SheetHeader>
              <SheetTitle>Good times ahead.</SheetTitle>
              <SheetDescription>
                Your little corner of Jamaica.
              </SheetDescription>
            </SheetHeader>
            <nav aria-label="Mobile navigation">
              {links}
              <button
                className="island-nav-link"
                onClick={() => handleSelect("policies")}
              >
                Travel policies
              </button>
            </nav>
            <Button
              className="island-button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenConcierge();
              }}
            >
              Let’s plan a trip <ArrowUpRight />
            </Button>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};
