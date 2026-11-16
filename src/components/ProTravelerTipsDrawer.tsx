import React, { useEffect } from 'react';
import {
  ArrowRight,
  Backpack,
  Check,
  Clock,
  Compass,
  Lightbulb,
  MessageCircle,
  X,
} from 'lucide-react';
import { PRO_TRAVELER_TIPS, TOURS, WHATSAPP_NUMBER_E164 } from '../data/toursData';
import { PortId, Tour } from '../types/tours';

interface ProTravelerTipsDrawerProps {
  isOpen: boolean;
  selectedPort: PortId;
  onSelectPort: (portId: PortId) => void;
  onClose: () => void;
  onSelectTour: (tour: Tour) => void;
  onApplyPortFilter: (portId: PortId) => void;
}

export const ProTravelerTipsDrawer: React.FC<ProTravelerTipsDrawerProps> = ({
  isOpen,
  selectedPort,
  onSelectPort,
  onClose,
  onSelectTour,
  onApplyPortFilter,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeTips =
    PRO_TRAVELER_TIPS.find((item) => item.portId === selectedPort) || PRO_TRAVELER_TIPS[4];

  const handleOpenTour = (tourId: string) => {
    const found = TOURS.find((t) => t.id === tourId);
    if (found) {
      onClose();
      onSelectTour(found);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pro Traveler Tips Drawer"
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#fbfaf6] h-full overflow-y-auto shadow-emerald-high border-l border-[#496344]/15 flex flex-col"
      >
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-10 glass-surface border-b border-[#496344]/10 px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-xs font-bold text-[#496344] inline-flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-[#e6c76d] fill-[#e6c76d]" />
              <span>Pro-Traveler Tips · {activeTips.shortLabel}</span>
            </span>
            <h2 className="text-lg font-extrabold text-[#263e34] leading-snug mt-0.5">
              {activeTips.title}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close Pro Traveler Tips drawer"
            onClick={onClose}
            className="w-9 h-9 rounded-lg border border-[#dfe3d9] bg-white flex items-center justify-center hover:bg-[#eef1e7] shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#496344]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Region Context Switcher Tabs */}
        <div className="px-6 py-3 bg-[#eef1e7] border-b border-[#496344]/10">
          <div
            role="tablist"
            aria-label="Select region for travel tips"
            className="flex flex-wrap gap-1.5"
          >
            {PRO_TRAVELER_TIPS.map((region) => {
              const active = region.portId === selectedPort;
              return (
                <button
                  key={region.portId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectPort(region.portId)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#496344] text-white shadow-emerald-low'
                      : 'bg-white text-[#263e34] border border-[#dfe3d9] hover:border-[#496344]/40'
                  }`}
                >
                  {region.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Drawer Body */}
        <div className="p-6 flex-1 space-y-6">
          {/* Context Overview */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#7c9870] block">
              {activeTips.regionTag}
            </span>
            <p className="text-sm text-[#596951] leading-relaxed">{activeTips.summary}</p>
          </div>

          {/* Packing Essentials */}
          <section className="pt-4 border-t border-[#496344]/10 space-y-3">
            <h3 className="text-sm font-bold text-[#263e34] flex items-center gap-2">
              <Backpack className="w-4 h-4 text-[#496344]" />
              <span>Smart Packing for {activeTips.shortLabel}</span>
            </h3>
            <ul className="space-y-2.5 text-sm text-[#596951]">
              {activeTips.packingEssentials.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#496344] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Port & Timing Advice */}
          <section className="pt-4 border-t border-[#496344]/10 space-y-3">
            <h3 className="text-sm font-bold text-[#263e34] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#7c9870]" />
              <span>Timing &amp; Dispatch Logistics</span>
            </h3>
            <ul className="space-y-2.5 text-sm text-[#596951]">
              {activeTips.timingAndPortAdvice.map((tip) => (
                <li key={tip} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7c9870] shrink-0 mt-2" />
                  <span className="leading-relaxed">{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Excursion-Specific Insider Notes */}
          <section className="pt-4 border-t border-[#496344]/10 space-y-3">
            <h3 className="text-sm font-bold text-[#263e34] flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#496344]" />
              <span>Excursion Specific Notes</span>
            </h3>
            <div className="divide-y divide-[#496344]/10 border-y border-[#496344]/10 bg-white rounded-xl px-4">
              {activeTips.excursionNotes.map((note) => (
                <div key={note.tourId} className="py-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#263e34]">{note.title}</span>
                    <button
                      type="button"
                      onClick={() => handleOpenTour(note.tourId)}
                      className="text-xs font-semibold text-[#496344] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <span>View Tour</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-[#647067] leading-relaxed">{note.tip}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Drawer Footer */}
        <div className="sticky bottom-0 bg-white border-t border-[#496344]/10 px-6 py-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onApplyPortFilter(selectedPort);
              onClose();
            }}
            className="flex-1 py-2.5 px-4 text-xs font-bold text-[#263e34] bg-[#e6c76d] hover:bg-[#d8bd76] rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <span>Browse {activeTips.shortLabel} Tours</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER_E164}?text=${encodeURIComponent(
              `Hi Prezzitours! I have a question about visiting ${activeTips.shortLabel}.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-4 text-xs font-semibold text-[#496344] border border-[#496344]/25 hover:bg-[#e7eddc] rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Ask Local Guide</span>
          </a>
        </div>
      </div>
    </div>
  );
};
