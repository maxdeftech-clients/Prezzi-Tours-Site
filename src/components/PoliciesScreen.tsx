import React, { useState } from 'react';
import { ArrowLeft, MessageCircle, ShieldCheck } from 'lucide-react';
import { TOUR_POLICIES } from '../data/policiesData';
import { WHATSAPP_NUMBER_DISPLAY, WHATSAPP_NUMBER_E164 } from '../data/toursData';
import { PolicySectionId } from '../types/tours';

interface PoliciesScreenProps {
  initialSection?: PolicySectionId;
  onBack: () => void;
}

export const PoliciesScreen: React.FC<PoliciesScreenProps> = ({
  initialSection = 'refund',
  onBack,
}) => {
  const [activeId, setActiveId] = useState<PolicySectionId>(initialSection);
  const currentPolicy =
    TOUR_POLICIES.find((p) => p.id === activeId) || TOUR_POLICIES[0];

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-10 space-y-8">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#005A36] hover:text-[#004025] mb-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005A36] rounded-md px-1 -ml-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Excursions</span>
        </button>

        <div className="max-w-3xl space-y-2.5">
          <span className="text-xs font-bold text-[#005A36] tracking-wide block">
            Prezzi Tours Jamaica · Traveler Protection & Legal
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#111827] tracking-tight">
            Policies, Safety & Terms of Service
          </h1>
          <p className="text-base text-[#4B5563] leading-relaxed">
            Clear standards covering cruise-port & resort refunds, excursion safety, Jamaican
            data privacy, child rates, and booking terms for Montego Bay, Ocho Rios, Falmouth,
            and Negril departures.
          </p>
        </div>
      </div>

      {/* 12-Col Layout: Sidebar Policy Tabs + Policy Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          <nav
            aria-label="Policy Documents"
            className="rounded-2xl bg-white border border-[#005A36]/10 shadow-emerald-low p-2 space-y-1"
          >
            {TOUR_POLICIES.map((doc) => {
              const isSelected = doc.id === activeId;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setActiveId(doc.id)}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-[#005A36] text-white font-bold'
                      : 'text-[#111827] hover:bg-[#F3F4F0] font-medium'
                  }`}
                >
                  <span className="text-sm">{doc.title}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-5 rounded-2xl bg-[#E6F5EE] border border-[#005A36]/15 space-y-3">
            <div className="flex items-center gap-2 text-[#004025]">
              <ShieldCheck className="w-5 h-5 text-[#005A36]" />
              <span className="text-sm font-bold">Montego Bay Dispatch Support</span>
            </div>
            <p className="text-xs text-[#3F4942] leading-relaxed">
              Need an immediate schedule change, missed-port refund check, or accessibility
              accommodation? Message Prezzi Tours directly.
            </p>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER_E164}?text=${encodeURIComponent(
                `Hi Prezzitours! I have a question regarding your ${currentPolicy.title}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 text-xs font-bold text-[#111827] bg-[#FFB800] hover:bg-[#FFBA20] rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp {WHATSAPP_NUMBER_DISPLAY}</span>
            </a>
          </div>
        </aside>

        <article className="lg:col-span-8 rounded-2xl bg-white border border-[#005A36]/10 shadow-emerald-low p-6 md:p-8 space-y-6">
          <header className="pb-5 border-b border-[#005A36]/10 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
              <span className="font-semibold text-[#005A36]">Prezzi Tours Official Policy</span>
              <span aria-hidden="true">·</span>
              <span>Updated {currentPolicy.lastUpdated}</span>
              <span aria-hidden="true">·</span>
              <span>Montego Bay, Jamaica</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#111827] tracking-tight">
              {currentPolicy.title}
            </h2>
            <p className="text-sm text-[#4B5563] leading-relaxed max-w-[70ch]">
              {currentPolicy.summary}
            </p>
          </header>

          <div className="divide-y divide-[#005A36]/10">
            {currentPolicy.clauses.map((clause) => (
              <section key={clause.heading} className="py-5 first:pt-1 last:pb-1 space-y-2">
                <h3 className="text-base font-bold text-[#111827]">{clause.heading}</h3>
                <p className="text-sm text-[#3F4942] leading-relaxed max-w-[72ch]">
                  {clause.body}
                </p>
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
};
