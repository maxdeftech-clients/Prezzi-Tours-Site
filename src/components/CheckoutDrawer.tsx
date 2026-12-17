import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Calendar } from './ui/calendar-icon';
import { FileText } from './ui/file-text-icon';

import { OverlayPanel, PanelClose } from './ui/overlay-panel';
import { OptimizedImage } from './OptimizedImage';
import { Label } from './ui/label';
import { Input, Textarea } from './ui/input';
import React, { useMemo, useState } from 'react';
import { CheckCircle2, MapPin, MessageCircle, ShieldCheck, Users } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { WHATSAPP_NUMBER_DISPLAY, WHATSAPP_NUMBER_E164 } from '../data/toursData';
import { BookingRecord, Tour } from '../types/tours';
import { slugifyFilename, TripPdfDocumentData } from '../utils/pdfGenerator';
import { PdfPreviewModal } from './PdfPreviewModal';

interface CheckoutSelection {
  tour: Tour;
  date: string;
  pickupHub: string;
  adults: number;
  children: number;
  underFiveCount?: number;
  totalPrice: number;
}

interface CheckoutDrawerProps {
  selection: CheckoutSelection | null;
  onClose: () => void;
  onConfirmBooking: (booking: BookingRecord) => Promise<BookingRecord>;
  onViewBookings: () => void;
}

export const CheckoutDrawer: React.FC<CheckoutDrawerProps> = ({
  selection,
  onClose,
  onConfirmBooking,
  onViewBookings,
}) => {
  const { formatPrice } = useCurrency();
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [resortOrShip, setResortOrShip] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmed, setConfirmed] = useState<BookingRecord | null>(null);
  const drawer = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    if (confirmed) drawer.current?.scrollTo(0, 0);
  }, [confirmed]);
  const [pdfOpen, setPdfOpen] = useState(false);

  const voucherPdfData = useMemo<TripPdfDocumentData | null>(() => {
    if (!confirmed || !selection) return null;
    const isInquireConfirmed = confirmed.pricingType === 'inquire';
    const partySummary = `${confirmed.adults} Adult${confirmed.adults > 1 ? 's' : ''}${
      confirmed.children > 0
        ? `, ${confirmed.children} Child${confirmed.children > 1 ? 'ren' : ''}`
        : ''
    }${
      confirmed.underFiveCount && confirmed.underFiveCount > 0
        ? `, ${confirmed.underFiveCount} Under 5`
        : ''
    }`;

    return {
      kind: 'booking',
      filename: `Prezzi-Tours-${confirmed.reference}-${slugifyFilename(confirmed.tourTitle)}.pdf`,
      documentTitle: isInquireConfirmed
        ? 'Excursion Price Inquiry Summary'
        : 'Excursion Reservation Voucher',
      referenceCode: confirmed.reference,
      statusLabel: confirmed.status,
      headline: confirmed.tourTitle,
      subheadline: `Prepared for ${confirmed.guestName} (${confirmed.guestPhone})`,
      generatedDate: `Issued ${confirmed.createdAt}`,
      details: [
        { label: 'Excursion Date', value: confirmed.date },
        { label: 'Pickup Zone', value: confirmed.pickupHub },
        { label: 'Cruise Ship / Resort', value: confirmed.resortOrShip },
        { label: 'Traveler Party', value: partySummary },
        { label: 'Lead Guest', value: `${confirmed.guestName} (${confirmed.guestEmail})` },
        { label: 'Duration', value: selection.tour.durationLabel },
      ],
      pricing: {
        label: isInquireConfirmed ? 'Pricing Status' : 'Total Due at Pickup',
        totalLabel: isInquireConfirmed
          ? 'Custom Quote Requested'
          : formatPrice(confirmed.totalPrice, { includeCode: true }),
        breakdownLines: isInquireConfirmed
          ? [{ label: 'Reservation Hold Online', amount: formatPrice(0) }]
          : [
              { label: 'Reservation Hold Due Online', amount: formatPrice(0) },
              {
                label: 'Balance Payable at Check In',
                amount: formatPrice(confirmed.totalPrice, { includeCode: true }),
              },
            ],
        note: confirmed.notes ? `Guest notes: ${confirmed.notes}` : undefined,
      },
      sections: [
        {
          title: 'Scheduled Itinerary',
          items: selection.tour.itinerary.map((step) => ({
            title: `${step.step}. ${step.title} (${step.time})`,
            detail: step.description,
          })),
        },
        {
          title: "What's Included",
          items: selection.tour.included.map((inc) => ({ title: inc })),
        },
        {
          title: 'Recommended Packing Essentials',
          items: selection.tour.whatToBring.map((w) => ({ title: w, checked: false })),
        },
      ],
      whatsappSummary: `Hi Prezzitours! Reference ${confirmed.reference} · ${confirmed.tourTitle} on ${confirmed.date} from ${confirmed.pickupHub} (${confirmed.resortOrShip}) for ${partySummary}. Name: ${confirmed.guestName}.`,
    };
  }, [confirmed, selection, formatPrice]);

  if (!selection) return null;

  const isInquire = selection.tour.pricingType === 'inquire';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!guestName.trim()) {
      setErrorMsg('Please enter the lead traveler’s full name.');
      return;
    }
    if (!guestEmail.includes('@') || !guestEmail.includes('.')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (guestPhone.trim().length < 7) {
      setErrorMsg('Please enter a valid phone or WhatsApp number for pickup updates.');
      return;
    }
    if (!resortOrShip.trim()) {
      setErrorMsg('Please specify your cruise ship name or resort hotel.');
      return;
    }

    setErrorMsg('');
    const record: BookingRecord = {
      reference: `PT-${Math.floor(1000 + Math.random() * 9000)}`,
      tourId: selection.tour.id,
      tourTitle: selection.tour.title,
      tourImage: selection.tour.image,
      pricingType: selection.tour.pricingType,
      date: selection.date,
      pickupHub: selection.pickupHub,
      resortOrShip: resortOrShip.trim(),
      adults: selection.adults,
      children: selection.children,
      underFiveCount: selection.underFiveCount || 0,
      totalPrice: selection.totalPrice,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      guestPhone: guestPhone.trim(),
      notes: notes.trim(),
      createdAt: new Date().toLocaleDateString(),
      status: isInquire ? 'Price Inquiry Sent' : 'New',
    };

    setSaving(true);
    try {
      setConfirmed(await onConfirmBooking(record));
    } catch {
      setErrorMsg('We could not verify your submission. Check your details and connection, then retry.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetAndClose = () => {
    setConfirmed(null);
    setErrorMsg('');
    onClose();
  };

  const buildWhatsAppHref = (rec: BookingRecord) => {
    const text = `Hi Prezzitours! Reference ${rec.reference} · ${rec.tourTitle} on ${rec.date} from ${rec.pickupHub} (${rec.resortOrShip}) for ${rec.adults} adults${
      rec.children > 0 ? `, ${rec.children} children` : ''
    }. Name: ${rec.guestName}. ${rec.notes ? `Notes: ${rec.notes}` : ''}`;
    return `https://wa.me/${WHATSAPP_NUMBER_E164}?text=${encodeURIComponent(text)}`;
  };

  return (
    <OverlayPanel
      variant="drawer"
      title="Excursion Reservation Checkout"
      onClose={handleResetAndClose}
      protectDraft
    >
      <div ref={drawer} className="pt-drawer-body">
        {/* Drawer Header */}
        <div className="pt-heading sticky top-0 z-10">
          <div>
            <span className="text-xs font-semibold text-[#00843d]">
              {confirmed
                ? isInquire
                  ? 'Price Inquiry Saved'
                  : 'Reservation received'
                : isInquire
                  ? 'Inquire About Pricing'
                  : 'Complete your reservation'}
            </span>
            <h2 className="text-lg font-extrabold text-[#151a16]">
              {confirmed ? `Ref ${confirmed.reference}` : selection.tour.title}
            </h2>
          </div>
          <PanelClose label="Close checkout drawer" />
        </div>

        {/* Drawer Body */}
        <div className="trip-planner checkout-body flex-1 space-y-4">
          {confirmed ? (
            <div className="space-y-6">
              <Card className="checkout-success">
                <CardContent className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#00843d] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-extrabold text-[#063b21] text-base">
                      {isInquire
                        ? `Price inquiry saved for ${confirmed.guestName}`
                        : `Thanks for your reservation request, ${confirmed.guestName}!`}
                    </h3>
                    <p className="text-sm text-[#3f5445] mt-1">
                      {isInquire
                        ? `Use WhatsApp to share your request directly with Prezzi Tours (${WHATSAPP_NUMBER_DISPLAY}) for a quote.`
                        : `We’ll confirm your pickup details. Your reference is `}
                      {!isInquire && (
                        <span className="font-mono font-bold text-[#151a16]">
                          {confirmed.reference}
                        </span>
                      )}
                      {!isInquire && '.'}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="receipt space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#505b52]">Activity</span>
                    <span className="font-bold text-[#151a16] text-right">
                      {confirmed.tourTitle}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#505b52]">Date</span>
                    <span className="font-semibold tabular-nums">{confirmed.date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#505b52]">Pickup Zone</span>
                    <span className="font-semibold">{confirmed.pickupHub}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#505b52]">Ship / Hotel</span>
                    <span className="font-semibold">{confirmed.resortOrShip}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#505b52]">Party</span>
                    <span className="font-semibold tabular-nums">
                      {confirmed.adults} Adult{confirmed.adults > 1 ? 's' : ''}
                      {confirmed.children > 0
                        ? `, ${confirmed.children} Child${confirmed.children > 1 ? 'ren' : ''}`
                        : ''}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-[#00843d]/10 flex justify-between items-baseline">
                    <span className="font-bold text-[#151a16]">
                      {isInquire ? 'Rate Status' : 'Total Due at Pickup'}
                    </span>
                    <span className="text-lg font-extrabold font-mono text-[#00843d] tabular-nums">
                      {isInquire
                        ? 'Quote Requested'
                        : formatPrice(confirmed.totalPrice, { includeCode: true })}
                    </span>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-2.5">
                <Button
                  variant="ghost"
                  size="auto"
                  type="button"
                  onClick={() => setPdfOpen(true)}
                  className="w-full py-3 px-4 text-sm font-bold text-[#00843d] bg-white hover:bg-[#e0f2d9] border border-[#00843d]/25 rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <FileText animateOnHover size={16} className="w-4 h-4" />
                  <span>Preview &amp; Download PDF Voucher</span>
                </Button>

                <a
                  href={buildWhatsAppHref(confirmed)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 text-sm font-bold prezzi-secondary rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Details on WhatsApp ({WHATSAPP_NUMBER_DISPLAY})</span>
                </a>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  variant="ghost"
                  size="auto"
                  type="button"
                  onClick={() => {
                    handleResetAndClose();
                    onViewBookings();
                  }}
                  className="flex-1 py-3 px-4 text-sm font-bold prezzi-primary rounded-lg cursor-pointer"
                >
                  View in My Bookings
                </Button>
                <Button
                  variant="ghost"
                  size="auto"
                  type="button"
                  onClick={handleResetAndClose}
                  className="flex-1 py-3 px-4 text-sm font-semibold text-[#151a16] bg-white border border-[#cfe0ca] hover:bg-[#edf5e8] rounded-lg cursor-pointer"
                >
                  Continue Browsing
                </Button>
              </div>
            </div>
          ) : (
            <>
              {/* Selection Summary Card */}
              <Card>
                <CardContent className="flex gap-4 items-center">
                  {selection.tour.image ? (
                    <OptimizedImage
                      src={selection.tour.image}
                      alt={selection.tour.title}
                      referrerPolicy="no-referrer"
                      className="w-24 h-18 object-cover rounded-xl shrink-0"
                    />
                  ) : (
                    <div className="w-24 h-18 rounded-xl bg-[#063b21] text-[#f4cf24] flex items-center justify-center shrink-0">
                      <MapPin className="w-6 h-6" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="font-bold text-sm text-[#151a16] truncate">
                      {selection.tour.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#505b52]">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar animateOnHover size={16} className="w-3.5 h-3.5 text-[#00843d]" />
                        {selection.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#169447]" />
                        {selection.pickupHub}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Users className="w-3.5 h-3.5 text-[#00843d]" />
                        {selection.adults +
                          selection.children +
                          (selection.underFiveCount || 0)}{' '}
                        Guests
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Traveler Form */}
              <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Traveler details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label
                        htmlFor="checkout-name"
                        className="block text-xs font-semibold text-[#151a16] mb-1"
                      >
                        Lead traveler’s full name
                      </Label>
                      <Input
                        id="checkout-name"
                        type="text"
                        required
                        placeholder="e.g., Simone Reynolds"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label
                          htmlFor="checkout-email"
                          className="block text-xs font-semibold text-[#151a16] mb-1"
                        >
                          Email Address
                        </Label>
                        <Input
                          id="checkout-email"
                          type="email"
                          required
                          placeholder="name@email.com"
                          value={guestEmail}
                          onChange={(e) => setGuestEmail(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d]"
                        />
                      </div>
                      <div>
                        <Label
                          htmlFor="checkout-phone"
                          className="block text-xs font-semibold text-[#151a16] mb-1"
                        >
                          WhatsApp / Mobile
                        </Label>
                        <Input
                          id="checkout-phone"
                          type="tel"
                          required
                          placeholder="+1 (876) 555-0194"
                          value={guestPhone}
                          onChange={(e) => setGuestPhone(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d]"
                        />
                      </div>
                    </div>

                    <div>
                      <Label
                        htmlFor="checkout-pickup"
                        className="block text-xs font-semibold text-[#151a16] mb-1"
                      >
                        Cruise Ship Name or Resort Hotel
                      </Label>
                      <Input
                        id="checkout-pickup"
                        type="text"
                        required
                        placeholder="e.g., Carnival Horizon / Riu Montego Bay"
                        value={resortOrShip}
                        onChange={(e) => setResortOrShip(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d]"
                      />
                    </div>

                    <div>
                      <Label
                        htmlFor="checkout-notes"
                        className="block text-xs font-semibold text-[#151a16] mb-1"
                      >
                        Special requests (optional)
                      </Label>
                      <Textarea
                        id="checkout-notes"
                        rows={2}
                        placeholder="Want to bundle another activity, add children, or request pickup time?"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm bg-white border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d]"
                      />
                    </div>
                  </CardContent>
                </Card>
                <Card className="checkout-cost">
                  <CardContent className="space-y-3 text-sm">
                    <div className="space-y-2">
                      <div className="flex justify-between text-[#505b52]">
                        <span>Due online</span>
                        <span className="font-semibold text-[#00843d] tabular-nums">
                          {formatPrice(0)}
                        </span>
                      </div>
                      <div className="flex justify-between items-baseline font-extrabold text-[#151a16] pt-1 border-t border-[#00843d]/10 tabular-nums">
                        <span>{isInquire ? 'Pricing' : 'Due at check-in'}</span>
                        <span className="text-lg font-mono text-[#00843d]">
                          {isInquire
                            ? 'Custom Quote'
                            : formatPrice(selection.totalPrice, { includeCode: true })}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 text-xs text-[#505b52]">
                      <ShieldCheck className="w-4 h-4 text-[#00843d] shrink-0 mt-0.5" />
                      <span>
                        Direct dispatch support via WhatsApp at {WHATSAPP_NUMBER_DISPLAY}.
                      </span>
                    </div>

                    {errorMsg && (
                      <p className="text-xs font-semibold text-[#BA1A1A] bg-[#FFDAD6] px-3 py-2 rounded-lg">
                        {errorMsg}
                      </p>
                    )}

                    <Button
                      variant="ghost"
                      size="auto"
                      type="submit" disabled={saving}
                      className={`w-full py-3.5 px-4 text-sm font-bold rounded-lg transition-colors shadow-emerald-low cursor-pointer ${
                        isInquire ? 'prezzi-secondary' : 'prezzi-primary'
                      }`}
                    >
                      {saving ? 'Saving…' : isInquire
                        ? 'Submit Price Inquiry'
                        : `Confirm Reservation · ${formatPrice(selection.totalPrice, {
                            includeCode: true,
                          })}`}
                    </Button>
                  </CardContent>
                </Card>
              </form>
            </>
          )}
        </div>
      </div>
      <PdfPreviewModal isOpen={pdfOpen} data={voucherPdfData} onClose={() => setPdfOpen(false)} />
    </OverlayPanel>
  );
};
