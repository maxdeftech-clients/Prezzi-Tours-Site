import { Button } from './ui/button';
import React, { useMemo, useState } from 'react';
import { ChevronDown, FileText, MessageCircle } from 'lucide-react';
import { FAQ_ITEMS, WHATSAPP_NUMBER_DISPLAY, WHATSAPP_NUMBER_E164 } from '../data/toursData';
import { FaqCategory, PolicySectionId } from '../types/tours';

interface FaqSectionProps {
  target?: { id: string };
  clearTarget: () => void;
  onOpenConcierge: () => void;
  onOpenPolicies?: (section: PolicySectionId) => void;
}

const FAQ_TABS: { id: FaqCategory; label: string }[] = [
  { id: 'all', label: 'All Topics' },
  { id: 'pickups', label: 'Pickups & Ports' },
  { id: 'payments', label: 'Payments & Pricing' },
  { id: 'policies', label: 'Activity Policies' },
];

export const FaqSection: React.FC<FaqSectionProps> = ({
  target,
  clearTarget,
  onOpenConcierge,
  onOpenPolicies,
}) => {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('all');
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  React.useEffect(() => {
    if (!target) return;
    if (activeCategory !== 'all' || openId !== target.id) {
      setActiveCategory('all');
      setOpenId(target.id);
      return;
    }
    document
      .getElementById('faq-panel-' + target.id)
      ?.scrollIntoView({ block: 'center', behavior: 'instant' });
    clearTarget();
  }, [target, activeCategory, openId, clearTarget]);

  const visibleFaqs = useMemo(() => {
    if (activeCategory === 'all') return FAQ_ITEMS;
    return FAQ_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const handleSelectCategory = (category: FaqCategory) => {
    setActiveCategory(category);
    const firstMatch =
      category === 'all' ? FAQ_ITEMS[0] : FAQ_ITEMS.find((item) => item.category === category);
    if (firstMatch) {
      setOpenId(firstMatch.id);
    }
  };

  return (
    <section
      id="faq-section"
      aria-labelledby="faq-heading"
      className="max-w-[1280px] mx-auto px-4 md:px-8 py-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Editorial Column */}
        <div className="lg:col-span-4 space-y-4">
          <span className="text-xs font-bold text-[#00843d] tracking-wide block">
            Traveler Guide
          </span>
          <h2
            id="faq-heading"
            className="text-2xl md:text-3xl font-extrabold text-[#151a16] tracking-tight"
          >
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-[#505b52] leading-relaxed">
            Clear answers on cruise-port and resort pickups, fixed vs. custom-quoted rates, child
            entry policies, and building your own combo itinerary.
          </p>

          <div className="pt-2 space-y-2.5">
            <Button
              size="auto"
              variant="ghost"
              type="button"
              onClick={onOpenConcierge}
              className="px-4 py-2.5 text-sm font-bold prezzi-primary rounded-lg transition-colors shadow-emerald-low inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00843d] focus-visible:ring-offset-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Ask Prezzitours Concierge</span>
            </Button>
            <p className="text-xs text-[#505b52]">
              Or message directly on WhatsApp:{' '}
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER_E164}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono font-semibold text-[#00843d] hover:underline"
              >
                {WHATSAPP_NUMBER_DISPLAY}
              </a>
            </p>
            {onOpenPolicies && (
              <div className="pt-2">
                <Button
                  size="auto"
                  variant="ghost"
                  type="button"
                  onClick={() => onOpenPolicies('refund')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00843d] hover:underline cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Read Full Refund, Terms & Safety Policies</span>
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Right Interactive FAQ Column */}
        <div className="lg:col-span-8 space-y-4">
          {/* Segmented Category Filter */}
          <div
            role="tablist"
            aria-label="FAQ categories"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#edf5e8] rounded-xl"
          >
            {FAQ_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <Button
                  size="auto"
                  variant="ghost"
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => handleSelectCategory(tab.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00843d] ${
                    active
                      ? 'bg-white text-[#151a16] shadow-emerald-low'
                      : 'text-[#505b52] hover:text-[#151a16]'
                  }`}
                >
                  {tab.label}
                </Button>
              );
            })}
          </div>

          {/* Single-Elevation Accordion Container */}
          <div className="rounded-2xl bg-white border border-[#00843d]/10 shadow-emerald-low divide-y divide-[#00843d]/10">
            {visibleFaqs.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <Button
                    size="auto"
                    variant="ghost"
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    className="w-full px-6 py-5 text-left flex items-start justify-between gap-4 hover:bg-[#fbfaf6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00843d]"
                  >
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-[#169447] block">
                        {item.categoryLabel}
                      </span>
                      <h3 className="text-base font-bold text-[#151a16] leading-snug">
                        {item.question}
                      </h3>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-[#00843d] shrink-0 mt-1 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </Button>

                  {isOpen && (
                    <div
                      id={`faq-panel-${item.id}`}
                      className="px-6 pb-5 pt-0 text-sm text-[#3f5445] leading-relaxed max-w-[70ch]"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
