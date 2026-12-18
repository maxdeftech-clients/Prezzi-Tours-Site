import { SiteSearch, type SearchActions } from "./SiteSearch";
import { UserButton, useAuth } from "@clerk/react";
import { OptimizedImage } from "./OptimizedImage";
import React, { useState } from "react";
import { Menu, Palmtree, LayoutDashboard } from "lucide-react";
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

function AccountControl({ mobile = false }: { mobile?: boolean } = {}) {
  const { isSignedIn } = useAuth();
  if (mobile)
    return isSignedIn ? (
      <a href="/customer" className="island-nav-link">
        Enter
      </a>
    ) : null;
  return isSignedIn ? (
    <UserButton>
      <UserButton.MenuItems>
        <UserButton.Link
          label="Enter"
          labelIcon={<LayoutDashboard size={16} />}
          href="/customer"
        />
        <UserButton.Action label="manageAccount" />
        <UserButton.Action label="signOut" />
      </UserButton.MenuItems>
    </UserButton>
  ) : (
    <a className="island-nav-link" href="/sign-in">
      Sign in
    </a>
  );
}

interface NavbarProps {
  searchActions: SearchActions;
  activeScreen: ScreenView;
  bookingCount: number;
  onNavigate: (screen: ScreenView) => void;
  onOpenConcierge: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  searchActions,
  activeScreen,
  bookingCount,
  onNavigate,
  onOpenConcierge,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navItems: { id: ScreenView; label: string }[] = [
    { id: "home", label: "Home" },
    { id: "about", label: "About Us" },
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
          <OptimizedImage
            loading="eager"
            className="official-nav-logo"
            src="/assets/prezzi-tours.png"
            alt="Prezzi Tours"
          />
        </button>
        <nav aria-label="Primary navigation" className="island-desktop-links">
          {links}
        </nav>
        <div className="island-nav-actions">
          <div className="island-account">
            <SiteSearch actions={searchActions} />
            {import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.startsWith(
              "pk_live_",
            ) && <AccountControl />}
          </div>
          <Button
            onClick={onOpenConcierge}
            variant="outline"
            className="island-button island-nav-cta"
          >
            <span>Let’s plan a trip</span><span className="compact-trip-label">Plan trip</span>
          </Button>
        </div>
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
              {import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.startsWith(
                "pk_live_",
              ) && <AccountControl mobile />}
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
              Let’s plan a trip
            </Button>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};
