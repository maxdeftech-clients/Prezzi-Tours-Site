import React, { useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { BRAND_LOGO_PATH } from '../data/toursData';
import { ScreenView } from '../types/tours';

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
    { id: 'excursions', label: 'Excursions' },
    { id: 'charters', label: 'Combos & Charters' },
    { id: 'ports', label: 'Ports & Pickups' },
    {
      id: 'bookings',
      label: bookingCount > 0 ? `My Bookings (${bookingCount})` : 'My Bookings',
    },
  ];

  const handleSelect = (screen: ScreenView) => {
    onNavigate(screen);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 glass-surface border-b border-[#005A36]/10">
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 h-[68px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Logo & Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('excursions')}
          className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-[#004025] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005A36] rounded-md px-1 -ml-1"
        >
          <img
            src={BRAND_LOGO_PATH}
            alt="Prezzi Tours logo"
            className="h-9 w-auto object-contain shrink-0"
          />
          <span>Prezzi Tours</span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3F4942]"
        >
          {navItems.map((item) => {
            const isActive =
              activeScreen === item.id ||
              (item.id === 'excursions' && activeScreen === 'detail');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005A36] ${
                  isActive
                    ? 'text-[#005A36] border-[#005A36] font-semibold'
                    : 'border-transparent hover:text-[#111827] hover:border-[#005A36]/30'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenConcierge}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#005A36] hover:bg-[#00472A] rounded-lg transition-colors shadow-emerald-low whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005A36] focus-visible:ring-offset-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Concierge</span>
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#005A36]/15 text-[#111827] bg-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005A36]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#005A36]/10 bg-white px-4 py-4 space-y-2 shadow-emerald-mid">
          {navItems.map((item) => {
            const isActive =
              activeScreen === item.id ||
              (item.id === 'excursions' && activeScreen === 'detail');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#E6F5EE] text-[#005A36]'
                    : 'text-[#111827] hover:bg-[#F3F4F0]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenConcierge();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#005A36] hover:bg-[#00472A] rounded-lg transition-colors cursor-pointer mt-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Concierge</span>
          </button>
        </div>
      )}
    </header>
  );
};
