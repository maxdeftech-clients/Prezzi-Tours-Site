import { OptimizedImage } from "./OptimizedImage";
import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Compass,
  Copy,
  FileText,
  MapPin,
  MessageCircle,
  Trash2,
  Users,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { TOURS, WHATSAPP_NUMBER_DISPLAY, WHATSAPP_NUMBER_E164 } from '../data/toursData';
import { BookingRecord, CharterInquiry } from '../types/tours';
import { slugifyFilename, TripPdfDocumentData } from '../utils/pdfGenerator';
import { PdfPreviewModal } from './PdfPreviewModal';

interface BookingsScreenProps {
  bookings: BookingRecord[];
  charters: CharterInquiry[];
  onCancelBooking: (reference: string) => void;
  onExploreExcursions: () => void;
}

export const BookingsScreen: React.FC<BookingsScreenProps> = ({
  bookings,
  charters,
  onCancelBooking,
  onExploreExcursions,
}) => {
  const { formatPrice } = useCurrency();
  const [copiedRef, setCopiedRef] = useState<string | null>(null);
  const [activePdfData, setActivePdfData] = useState<TripPdfDocumentData | null>(null);

  const openBookingPdf = (b: BookingRecord) => {
    const matchedTour = TOURS.find((t) => t.id === b.tourId);
    const isInquire = b.pricingType === 'inquire';
    const partySummary = `${b.adults} Adult${b.adults > 1 ? 's' : ''}${
      b.children > 0 ? `, ${b.children} Child${b.children > 1 ? 'ren' : ''}` : ''
    }${b.underFiveCount && b.underFiveCount > 0 ? `, ${b.underFiveCount} Under 5` : ''}`;

    setActivePdfData({
      kind: 'booking',
      filename: `Prezzi-Tours-${b.reference}-${slugifyFilename(b.tourTitle)}.pdf`,
      documentTitle: isInquire
        ? 'Excursion Price Inquiry Summary'
        : 'Excursion Reservation Voucher',
      referenceCode: b.reference,
      statusLabel: b.status,
      headline: b.tourTitle,
      subheadline: `Prepared for ${b.guestName} (${b.guestPhone})`,
      generatedDate: `Created ${b.createdAt}`,
      details: [
        { label: 'Excursion Date', value: b.date },
        { label: 'Pickup Hub', value: b.pickupHub },
        { label: 'Cruise Ship / Resort', value: b.resortOrShip },
        { label: 'Traveler Party', value: partySummary },
      ],
      pricing: {
        label: isInquire ? 'Pricing Status' : 'Total Due at Pickup',
        totalLabel: isInquire
          ? 'Quote Pending'
          : formatPrice(b.totalPrice, { includeCode: true }),
        breakdownLines: isInquire
          ? [{ label: 'Reservation Hold Online', amount: formatPrice(0) }]
          : [
              { label: 'Online Hold Deposit', amount: formatPrice(0) },
              {
                label: 'Balance at Pickup',
                amount: formatPrice(b.totalPrice, { includeCode: true }),
              },
            ],
        note: b.notes ? `Notes: ${b.notes}` : undefined,
      },
      sections: matchedTour
        ? [
            {
              title: 'Step by Step Itinerary',
              items: matchedTour.itinerary.map((step) => ({
                title: `${step.step}. ${step.title} (${step.time})`,
                detail: step.description,
              })),
            },
            {
              title: 'Recommended Packing Essentials',
              items: matchedTour.whatToBring.map((w) => ({ title: w, checked: false })),
            },
          ]
        : [],
      whatsappSummary: `Hi Prezzitours! Following up on ${b.reference} (${b.tourTitle} on ${b.date}) from ${b.pickupHub} (${b.resortOrShip}). Guest: ${b.guestName}.`,
    });
  };

  const openCharterPdf = (c: CharterInquiry) => {
    const partySummary = `${c.adults ?? c.passengers} Adults${
      c.children ? `, ${c.children} Children` : ''
    }${c.underFive ? `, ${c.underFive} Under 5` : ''}`;

    setActivePdfData({
      kind: 'combo',
      filename: `Prezzi-Tours-${c.reference}.pdf`,
      documentTitle: 'Custom Combo & Charter Estimate',
      referenceCode: c.reference,
      statusLabel: 'Estimate Saved',
      headline: c.tierName,
      subheadline: `Prepared for ${c.guestName} (${c.guestPhone})`,
      generatedDate: `Created ${c.createdAt}`,
      details: [
        { label: 'Preferred Date', value: c.date },
        { label: 'Pickup Hub', value: c.pickupHub },
        { label: 'Party Size', value: partySummary },
        { label: 'Lead Guest', value: `${c.guestName} (${c.guestEmail})` },
      ],
      pricing: {
        label: 'Estimated Total (Fixed Items)',
        totalLabel: formatPrice(c.estimatedTotal, { includeCode: true }),
        breakdownLines: c.stops.map((s) => ({
          label: s,
          amount: c.inquiryStops?.includes(s) ? 'Quote Requested' : 'Fixed Estimate',
        })),
        note:
          c.inquiryStops && c.inquiryStops.length > 0
            ? `Inquiry activities excluded from estimate: ${c.inquiryStops.join(', ')}`
            : undefined,
      },
      sections: [
        {
          title: 'Selected Activities',
          items: c.stops.map((s) => ({ title: s })),
        },
      ],
      whatsappSummary: `Hi Prezzitours! Following up on combo/charter ${c.reference} (${c.tierName}) on ${c.date} from ${c.pickupHub} for ${partySummary}. Activities: ${c.stops.join(', ')}.`,
    });
  };

  const copyReference = (ref: string) => {
    navigator.clipboard?.writeText(ref).catch(() => {});
    setCopiedRef(ref);
    setTimeout(() => setCopiedRef(null), 1800);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-10 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#00843d] tracking-wide">
            Traveler Wallet
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#151a16] tracking-tight mt-1">
            My Reservations & Price Inquiries
          </h1>
        </div>
        <button
          type="button"
          onClick={onExploreExcursions}
          className="px-4 py-2.5 text-sm font-semibold text-[#00843d] border border-[#00843d]/25 bg-white hover:bg-[#e0f2d9] rounded-lg cursor-pointer"
        >
          Browse All Activities
        </button>
      </div>

      {bookings.length === 0 && charters.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-[#00843d]/10 shadow-emerald-low text-center max-w-xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#e0f2d9] text-[#00843d] flex items-center justify-center mx-auto">
            <Compass className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-[#151a16]">No reservations yet</h2>
          <p className="text-sm text-[#505b52]">
            Reserve Dunn’s River Falls, ATV, Bamboo Rafting, Blue Hole, or send a price inquiry
            for Jet Car, Horseback Riding, Dolphin Cove, or custom combos.
          </p>
          <button
            type="button"
            onClick={onExploreExcursions}
            className="px-5 py-2.5 text-sm font-bold text-white bg-[#00843d] hover:bg-[#006e32] rounded-lg cursor-pointer"
          >
            Explore Activities
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {bookings.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-[#151a16]">Excursion Bookings & Inquiries</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {bookings.map((b) => (
                  <div
                    key={b.reference}
                    className="rounded-2xl bg-white border border-[#00843d]/10 shadow-emerald-low overflow-hidden flex flex-col"
                  >
                    <div className="flex gap-4 p-5 items-center border-b border-[#00843d]/10">
                      {b.tourImage ? (
                        <OptimizedImage
                          src={b.tourImage}
                          alt={b.tourTitle}
                          referrerPolicy="no-referrer"
                          className="w-24 h-18 object-cover rounded-xl shrink-0"
                        />
                      ) : (
                        <div className="w-24 h-18 rounded-xl bg-[#063b21] text-[#f4cf24] flex items-center justify-center shrink-0">
                          <Compass className="w-6 h-6" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => copyReference(b.reference)}
                            className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#00843d] hover:underline cursor-pointer"
                          >
                            <span>{b.reference}</span>
                            {copiedRef === b.reference ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                          <span className="text-xs font-semibold text-[#00843d]">
                            {b.status}
                          </span>
                        </div>
                        <h3 className="font-bold text-[#151a16] text-base truncate mt-0.5">
                          {b.tourTitle}
                        </h3>
                      </div>
                    </div>

                    <div className="p-5 space-y-2.5 text-sm text-[#3f5445] flex-1">
                      <div className="flex items-center gap-2 tabular-nums">
                        <Calendar className="w-4 h-4 text-[#00843d]" />
                        <span>{b.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#169447]" />
                        <span>
                          {b.pickupHub} · {b.resortOrShip}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 tabular-nums">
                        <Users className="w-4 h-4 text-[#00843d]" />
                        <span>
                          {b.adults} Adult{b.adults > 1 ? 's' : ''}
                          {b.children > 0
                            ? `, ${b.children} Child${b.children > 1 ? 'ren' : ''}`
                            : ''}{' '}
                          ({b.guestName})
                        </span>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 bg-[#edf5e8] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-sm font-extrabold font-mono text-[#151a16] tabular-nums">
                        {b.pricingType === 'inquire'
                          ? 'Quote Pending'
                          : `Total: ${formatPrice(b.totalPrice, { includeCode: true })}`}
                      </span>
                      <div className="flex items-center gap-3.5">
                        <button
                          type="button"
                          onClick={() => openBookingPdf(b)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#151a16] hover:text-[#00843d] cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#00843d]" />
                          <span>Preview PDF</span>
                        </button>
                        <a
                          href={`https://wa.me/${WHATSAPP_NUMBER_E164}?text=${encodeURIComponent(
                            `Hi Prezzitours! Following up on ${b.reference} (${b.tourTitle} on ${b.date}).`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#00843d] hover:underline"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => onCancelBooking(b.reference)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#BA1A1A] hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {charters.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-[#151a16]">Custom Combos & Charters</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {charters.map((c) => (
                  <div
                    key={c.reference}
                    className="p-5 rounded-2xl bg-white border border-[#00843d]/10 shadow-emerald-low space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-[#00843d]">
                        {c.reference}
                      </span>
                      <span className="text-xs font-semibold text-[#169447]">
                        Quote via {WHATSAPP_NUMBER_DISPLAY}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#151a16]">{c.tierName}</h3>
                    <p className="text-xs text-[#505b52] tabular-nums">
                      {c.date} · {c.pickupHub} · {c.passengers} Guests
                    </p>
                    <p className="text-sm text-[#3f5445]">Activities: {c.stops.join(', ')}</p>
                    <div className="pt-2 border-t border-[#00843d]/10 flex justify-between items-baseline text-sm font-bold tabular-nums">
                      <span>Estimated Total (Fixed Items)</span>
                      <span className="font-mono text-[#00843d]">
                        {formatPrice(c.estimatedTotal, { includeCode: true })}
                      </span>
                    </div>
                    {c.inquiryStops && c.inquiryStops.length > 0 && (
                      <p className="text-xs text-[#695200] bg-[#f5efd9] px-3 py-2 rounded-lg">
                        Inquiry activities not included in estimate: {c.inquiryStops.join(', ')}
                      </p>
                    )}
                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => openCharterPdf(c)}
                        className="px-3.5 py-2 text-xs font-bold text-[#00843d] bg-[#e0f2d9] hover:bg-[#e3ead8] border border-[#00843d]/20 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Preview &amp; Send PDF</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
      <PdfPreviewModal
        isOpen={Boolean(activePdfData)}
        data={activePdfData}
        onClose={() => setActivePdfData(null)}
      />
    </div>
  );
};
