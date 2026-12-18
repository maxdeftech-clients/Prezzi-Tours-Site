import { TripPayment } from "./TripPayment";
import { BookingCurrency } from "./DepositSummary";
import { depositTerms, refundTerms } from "../deposit";
import { Checkbox } from './ui/checkbox';
import { SlidingNumber } from '@animate-ui/react/primitives/texts/sliding-number';
import { useReducedMotion } from 'motion/react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Calendar } from './ui/calendar-icon';
import { FileText } from './ui/file-text-icon';
import { Button } from './ui/button';

import { Label } from './ui/label';
import { Input, Select } from './ui/input';
import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Compass,
  MessageCircle,
  Minus,
  Plus,
  Receipt,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import {
  CHARTER_TIERS,
  PORT_HUBS,
  TOURS,
  WHATSAPP_NUMBER_DISPLAY,
  WHATSAPP_NUMBER_E164,
} from '../data/toursData';
import { CharterInquiry, Tour } from '../types/tours';
import { slugifyFilename, TripPdfDocumentData } from '../utils/pdfGenerator';
import { PdfPreviewModal } from './PdfPreviewModal';

interface PrivateChartersScreenProps {
  onSubmitInquiry: (inquiry: CharterInquiry) => Promise<CharterInquiry>;
}

interface BillLineItem {
  tour: Tour;
  subtotal: number;
  breakdownLabel: string;
}

export const PrivateChartersScreen: React.FC<PrivateChartersScreenProps> = ({
  onSubmitInquiry,
}) => {
  const { currency, formatPrice } = useCurrency();
  const reduced = useReducedMotion();
  const [selectedTierId, setSelectedTierId] = useState(CHARTER_TIERS[0].id);
  const [date, setDate] = useState('2026-12-18');
  const [pickupHub, setPickupHub] = useState(PORT_HUBS[0].name);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [underFive, setUnderFive] = useState(0);
  const [selectedOnly, showSelected] = useState(false);
  const [selectedTourIds, setSelectedTourIds] = useState<string[]>([
    'dunns-river-falls',
    'blue-hole-secret-falls',
  ]);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<CharterInquiry | null>(null);
  const [pdfOpen, setPdfOpen] = useState(false);

  const activeTier = CHARTER_TIERS.find((t) => t.id === selectedTierId) || CHARTER_TIERS[0];
  const totalPassengers = adults + children + underFive;

  const toggleTour = (tourId: string) => {
    if (selectedTourIds.length === 1 && selectedTourIds[0] === tourId) showSelected(false);
    setSelectedTourIds((prev) =>
      prev.includes(tourId) ? prev.filter((id) => id !== tourId) : [...prev, tourId],
    );
  };

  const billCalculation = useMemo(() => {
    const selectedTours = TOURS.filter((t) => selectedTourIds.includes(t.id));
    const fixedItems: BillLineItem[] = [];
    const inquiryTours: Tour[] = [];

    for (const tour of selectedTours) {
      if (tour.pricingType === 'inquire') {
        inquiryTours.push(tour);
        continue;
      }

      if (tour.id === 'dunns-river-falls') {
        const adultTotal = adults * tour.priceAdult;
        const childTotal = children * tour.priceChild;
        const subtotal = adultTotal + childTotal;
        const parts = [`${adults} adult${adults > 1 ? 's' : ''} × ${formatPrice(tour.priceAdult)}`];
        if (children > 0) {
          parts.push(`${children} child (4–12) × ${formatPrice(tour.priceChild)}`);
        }
        if (underFive > 0) {
          parts.push(`${underFive} under 5 free`);
        }
        fixedItems.push({
          tour,
          subtotal,
          breakdownLabel: parts.join(' + '),
        });
      } else if (tour.id === 'bird-sanctuary-adventure') {
        const payingGuests = adults + children;
        const subtotal = payingGuests * tour.priceAdult;
        const parts = [
          `${payingGuests} guest${payingGuests > 1 ? 's' : ''} × ${formatPrice(tour.priceAdult)}`,
        ];
        if (underFive > 0) {
          parts.push(`${underFive} under 5 free`);
        }
        fixedItems.push({
          tour,
          subtotal,
          breakdownLabel: parts.join(' + '),
        });
      } else {
        const payingGuests = adults + children;
        const subtotal = payingGuests * tour.priceAdult;
        const parts = [
          `${payingGuests} guest${payingGuests > 1 ? 's' : ''} × ${formatPrice(tour.priceAdult)} pp`,
        ];
        if (underFive > 0) {
          parts.push(`${underFive} under 5 (confirm rate)`);
        }
        fixedItems.push({
          tour,
          subtotal,
          breakdownLabel: parts.join(' + '),
        });
      }
    }

    const estimatedTotal = fixedItems.reduce((sum, item) => sum + item.subtotal, 0);
    return { fixedItems, inquiryTours, estimatedTotal };
  }, [selectedTourIds, adults, children, underFive, formatPrice]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!guestName.trim() || !guestEmail.includes('@') || guestPhone.trim().length < 7) {
      setErrorMsg('Please enter your name, a valid email address, and a WhatsApp/phone number.');
      return;
    }
    if (selectedTourIds.length === 0) {
      setErrorMsg('Select at least one activity for your combo or charter.');
      return;
    }
    setErrorMsg('');

    const selectedTours = TOURS.filter((t) => selectedTourIds.includes(t.id));
    const refCode = `PT-CB-${Math.floor(1000 + Math.random() * 9000)}`;
    const inquiry: CharterInquiry = {
      reference: refCode,
      tierName: activeTier.name,
      date,
      pickupHub,
      passengers: totalPassengers,
      adults,
      children,
      underFive,
      stops: selectedTours.map((t) => t.title),
      inquiryStops: billCalculation.inquiryTours.map((t) => t.title),
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      preferredCurrency: currency,
      guestPhone: guestPhone.trim(),
      estimatedTotal: billCalculation.estimatedTotal,
      isCustomCombo: true,
      createdAt: new Date().toLocaleDateString(),
    };
    setSaving(true);
    try {
      setConfirmedRef(await onSubmitInquiry(inquiry));
    } catch {
      setErrorMsg('We could not verify your submission. Check your details and connection, then retry.');
    } finally {
      setSaving(false);
    }
  };

  const buildComboWhatsAppHref = (inq: CharterInquiry) => {
    const partySummary = `${inq.adults ?? inq.passengers} adults${
      inq.children ? `, ${inq.children} children (4–12)` : ''
    }${inq.underFive ? `, ${inq.underFive} under 5` : ''}`;
    const displayEstimate =
      currency === 'JMD'
        ? `${formatPrice(inq.estimatedTotal, { includeCode: true })} ($${inq.estimatedTotal} USD)`
        : `$${inq.estimatedTotal} USD`;
    const inquiryNote =
      inq.inquiryStops && inq.inquiryStops.length > 0
        ? ` | Inquiry-only items (not in ${displayEstimate} estimate): ${inq.inquiryStops.join(', ')}`
        : '';
    const msg = `Hi Prezzitours! Combo/Charter ${inq.reference} (${inq.tierName}) on ${inq.date} from ${inq.pickupHub} for ${partySummary}. Activities: ${inq.stops.join(', ')}. Fixed-price estimate: ${displayEstimate}${inquiryNote}. Name: ${inq.guestName}.`;
    return `https://wa.me/${WHATSAPP_NUMBER_E164}?text=${encodeURIComponent(msg)}`;
  };

  const adjustCount = (
    current: number,
    delta: number,
    min: number,
    setter: React.Dispatch<React.SetStateAction<number>>,
  ) => {
    const next = current + delta;
    if (next < min) return;
    if (delta > 0 && totalPassengers >= activeTier.maxPassengers) return;
    setter(next);
  };

  const comboPdfData = useMemo<TripPdfDocumentData | null>(() => {
    if (confirmedRef) {
      const partySummary = `${confirmedRef.adults ?? confirmedRef.passengers} Adults${
        confirmedRef.children ? `, ${confirmedRef.children} Children (4-12)` : ''
      }${confirmedRef.underFive ? `, ${confirmedRef.underFive} Under 5` : ''}`;

      return {
        kind: 'combo',
        filename: `Prezzi-Tours-${confirmedRef.reference}.pdf`,
        documentTitle: 'Custom Combo & Charter Estimate',
        referenceCode: confirmedRef.reference,
        statusLabel: 'Estimate Saved',
        headline: confirmedRef.tierName,
        subheadline: `Custom Jamaica itinerary prepared for ${confirmedRef.guestName}`,
        generatedDate: `Saved ${confirmedRef.createdAt}`,
        details: [
          { label: 'Preferred Date', value: confirmedRef.date },
          { label: 'Pickup Hub', value: confirmedRef.pickupHub },
          { label: 'Party Breakdown', value: partySummary },
          {
            label: 'Lead Contact',
            value: `${confirmedRef.guestName} (${confirmedRef.guestPhone})`,
          },
        ],
        pricing: {
          label: 'Estimated Total (Fixed Price Items)',
          totalLabel: formatPrice(confirmedRef.estimatedTotal, { includeCode: true }),
          breakdownLines: confirmedRef.stops.map((s) => ({
            label: s,
            amount: confirmedRef.inquiryStops?.includes(s) ? 'Inquire Quote' : 'Included in Est.',
          })),
          note:
            confirmedRef.inquiryStops && confirmedRef.inquiryStops.length > 0
              ? `Inquiry-only items quoted separately: ${confirmedRef.inquiryStops.join(', ')}`
              : undefined,
        },
        sections: [
          {
            title: 'Selected Activities & Stops',
            items: confirmedRef.stops.map((stop) => ({
              title: stop,
              detail: confirmedRef.inquiryStops?.includes(stop)
                ? 'Requires custom rate confirmation'
                : 'Fixed rate excursion included in estimate',
            })),
          },
        ],
        whatsappSummary: `Hi Prezzitours! Combo/Charter ${confirmedRef.reference} (${confirmedRef.tierName}) on ${confirmedRef.date} from ${confirmedRef.pickupHub} for ${partySummary}. Activities: ${confirmedRef.stops.join(', ')}. Fixed-price estimate: ${formatPrice(confirmedRef.estimatedTotal, { includeCode: true })}.`,
      };
    }

    if (selectedTourIds.length === 0) return null;
    const selectedTours = TOURS.filter((t) => selectedTourIds.includes(t.id));
    const partySummary = `${adults} Adult${adults > 1 ? 's' : ''}${
      children > 0 ? `, ${children} Child${children > 1 ? 'ren' : ''}` : ''
    }${underFive > 0 ? `, ${underFive} Under 5` : ''}`;

    return {
      kind: 'combo',
      filename: `Prezzi-Tours-Combo-${slugifyFilename(activeTier.name)}.pdf`,
      documentTitle: 'Custom Combo Estimate Sheet',
      statusLabel: 'Draft Estimate',
      headline: activeTier.name,
      subheadline: `${selectedTours.length} selected Jamaican excursions departing ${pickupHub}`,
      generatedDate: `Prepared ${new Date().toLocaleDateString('en-US')}`,
      details: [
        { label: 'Preferred Date', value: date },
        { label: 'Pickup Hub', value: pickupHub },
        { label: 'Party Breakdown', value: partySummary },
        { label: 'Vehicle Style', value: activeTier.vehicleType },
      ],
      pricing: {
        label: 'Estimated Combo Total',
        totalLabel: formatPrice(billCalculation.estimatedTotal, { includeCode: true }),
        breakdownLines: [
          ...billCalculation.fixedItems.map(({ tour, subtotal, breakdownLabel }) => ({
            label: `${tour.title} (${breakdownLabel})`,
            amount: formatPrice(subtotal),
          })),
          ...billCalculation.inquiryTours.map((t) => ({
            label: t.title,
            amount: 'Inquire Quote',
          })),
        ],
        note:
          billCalculation.inquiryTours.length > 0
            ? 'Inquiry-only items are excluded from the fixed-price estimate and will be quoted via WhatsApp.'
            : undefined,
      },
      sections: [
        {
          title: 'Included Activities in This Combo',
          items: selectedTours.map((t) => ({
            title: t.title,
            detail: `${t.durationLabel} - ${t.primaryPortLabel}`,
          })),
        },
      ],
      whatsappSummary: `Hi Prezzitours! Custom ${activeTier.name} quote request for ${date} from ${pickupHub} (${partySummary}). Activities: ${selectedTours
        .map((t) => t.title)
        .join(', ')}. Fixed-rate estimate: ${formatPrice(billCalculation.estimatedTotal, {
        includeCode: true,
      })}.`,
    };
  }, [
    confirmedRef,
    selectedTourIds,
    activeTier,
    date,
    pickupHub,
    adults,
    children,
    underFive,
    billCalculation,
    formatPrice,
  ]);

  return (
    <div className="trip-planner max-w-[1280px] mx-auto px-4 md:px-8 py-10 space-y-6">
      <div className="max-w-2xl space-y-3">
        <span className="text-xs font-bold text-[#00843d] tracking-wide">Plan your day</span>
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#151a16] tracking-tight">
          Combos &amp; charters
        </h1>
        <p className="text-base text-[#505b52] leading-relaxed">
          Choose a private charter or combine activities. The estimate includes published rates and
          lists activities that need a quote separately.
        </p>
      </div>

      {/* Tier Selection Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr_1fr] gap-5">
        {CHARTER_TIERS.map((tier) => {
          const isSelected = tier.id === selectedTierId;
          return (
            <Card key={tier.id} className="tier-card" data-selected={isSelected}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold text-[var(--pt-ink)]">
                    {tier.capacityLabel}
                  </span>
                  {isSelected && (
                    <CheckCircle2
                      size={18}
                      aria-label="Selected"
                      className="text-[var(--pt-ink)]"
                    />
                  )}
                </div>
                <CardTitle>{tier.name}</CardTitle>
                <p className="text-sm">{tier.vehicleType}</p>
              </CardHeader>
              <CardContent className="flex-1">
                <ul className="space-y-2 text-sm text-[#3f5445] mb-6">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#00843d] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  type="button"
                  aria-pressed={isSelected}
                  variant={isSelected ? 'default' : 'outline'}
                  className="w-full"
                  aria-label={'Select ' + tier.name}
                  onClick={() => setSelectedTierId(tier.id)}
                >
                  {isSelected ? 'Selected' : 'Select option'} · {tier.durationLabel}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* Configurator & Estimated Bill Calculator */}
      {confirmedRef ? (
        <div className="p-8 rounded-2xl bg-[#e0f2d9] border border-[#00843d]/20 shadow-emerald-mid max-w-2xl space-y-4">
          <div className="flex items-center gap-3 text-[#063b21]">
            <CheckCircle2 className="w-7 h-7 text-[#00843d]" />
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider">
                Combo Request {confirmedRef.reference}
              </span>
              <h3 className="text-xl font-extrabold">Custom Combo & Estimate Saved</h3>
            </div>
          </div>
          <p className="text-sm text-[#3f5445] leading-relaxed">
            Thank you,{' '}
            <span className="font-semibold text-[#151a16]">{confirmedRef.guestName}</span>. Send
            your itemized combo directly on WhatsApp ({WHATSAPP_NUMBER_DISPLAY}) to confirm pickup
            times and any inquiry-only pricing.
          </p>
          <div className="p-4 rounded-xl bg-white border border-[#00843d]/10 text-sm space-y-2 tabular-nums">
            <div className="flex justify-between">
              <span className="text-[#505b52]">Package Style</span>
              <span className="font-semibold">{confirmedRef.tierName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#505b52]">Date & Hub</span>
              <span className="font-semibold">
                {confirmedRef.date} · {confirmedRef.pickupHub}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#505b52] shrink-0">Selected Activities</span>
              <span className="font-semibold text-right">{confirmedRef.stops.join(', ')}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#00843d]/10">
              <span className="font-bold text-[#151a16]">Estimated Bill (Fixed Price Items)</span>
              <span className="font-mono font-extrabold text-[#00843d]">
                {formatPrice(confirmedRef.estimatedTotal, { includeCode: true })}
              </span>
            </div>
            <TripPayment trip={confirmedRef} />
            {confirmedRef.inquiryStops && confirmedRef.inquiryStops.length > 0 && (
              <p className="text-xs text-[#695200] bg-[#f5efd9] px-3 py-2 rounded-lg">
                Not included in estimated total (require price inquiry):{' '}
                {confirmedRef.inquiryStops.join(', ')}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="ghost"
              size="auto"
              type="button"
              onClick={() => setPdfOpen(true)}
              className="px-4 py-2.5 text-sm font-bold text-[#00843d] bg-white hover:bg-[#edf5e8] border border-[#00843d]/25 rounded-lg inline-flex items-center gap-2 cursor-pointer"
            >
              <FileText animateOnHover size={16} />
              <span>Preview &amp; Download PDF</span>
            </Button>
            <a
              href={buildComboWhatsAppHref(confirmedRef)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 text-sm font-bold prezzi-secondary rounded-lg inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Message on WhatsApp ({WHATSAPP_NUMBER_DISPLAY})</span>
            </a>
            <Button
              variant="ghost"
              size="auto"
              type="button"
              onClick={() => setConfirmedRef(null)}
              className="px-4 py-2.5 text-sm font-semibold text-[#00843d] bg-white border border-[#00843d]/25 rounded-lg hover:bg-[#edf5e8] cursor-pointer"
            >
              Build Another Combo
            </Button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          {/* Left Side: Activity Picker + Party Steppers */}
          <Card className="lg:col-span-7">
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-[#151a16] flex items-center gap-2">
                  <Compass className="w-5 h-5 text-[#00843d]" />
                  <span>Choose your activities</span>
                </h3>
                <p className="text-xs text-[#505b52] mt-1">
                  Fixed rates update your estimate immediately. We’ll quote the other activities
                  separately.
                </p>
              </div>

              <div className="activity-picker">
                <div className="flex flex-wrap items-center justify-between gap-1 px-3 py-2">
                  <span className="text-sm font-medium" role="status">
                    {selectedTourIds.length} of {TOURS.length} selected
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="link"
                    aria-pressed={selectedOnly}
                    disabled={!selectedTourIds.length}
                    onClick={() => showSelected(!selectedOnly)}
                  >
                    {selectedOnly ? 'Show all' : 'View selected'}
                  </Button>
                </div>
                <Table aria-label="Activities to combine">
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        <span className="sr-only">Select</span>
                      </TableHead>
                      <TableHead>Activity</TableHead>
                      <TableHead className="text-right">Adult rate</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {TOURS.filter((t) => !selectedOnly || selectedTourIds.includes(t.id)).map(
                      (tour) => {
                        const active = selectedTourIds.includes(tour.id);
                        return (
                          <TableRow
                            key={tour.id}
                            data-state={active ? 'selected' : undefined}
                            onClick={(e) => {
                              if (!(e.target as HTMLElement).closest('[data-slot=checkbox],input'))
                                toggleTour(tour.id);
                            }}
                          >
                            <TableCell>
                              <Checkbox
                                aria-label={tour.title}
                                checked={active}
                                onCheckedChange={() => toggleTour(tour.id)}
                              />
                            </TableCell>
                            <TableCell className="whitespace-normal">{tour.title}</TableCell>
                            <TableCell className="text-right tabular-nums">
                              {tour.pricingType === 'fixed'
                                ? formatPrice(tour.priceAdult)
                                : 'On request'}
                            </TableCell>
                          </TableRow>
                        );
                      },
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Date, Port & Party Steppers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <Label
                    htmlFor="combo-date"
                    className="block text-xs font-semibold text-[#151a16] mb-1.5"
                  >
                    <Calendar animateOnHover className="inline mr-1" size={15} />
                    Preferred date
                  </Label>
                  <Input
                    id="combo-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d] tabular-nums"
                  />
                </div>

                <div>
                  <Label className="block text-xs font-semibold text-[#151a16] mb-1.5">
                    Pickup Port / Resort
                  </Label>
                  <Select
                    value={pickupHub}
                    onChange={(e) => setPickupHub(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d]"
                  >
                    {PORT_HUBS.map((h) => (
                      <option key={h.id} value={h.name}>
                        {h.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              {/* Guest Steppers for Exact Bill Math */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#edf5e8]">
                <div className="flex items-center justify-between sm:block space-y-1">
                  <div>
                    <span className="text-xs font-bold text-[#151a16] block">Adults (13+)</span>
                    <span className="text-[11px] text-[#505b52]">Standard rate</span>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      variant="ghost"
                      size="auto"
                      type="button"
                      aria-label="Decrease adults"
                      onClick={() => adjustCount(adults, -1, 1, setAdults)}
                      className="w-8 h-8 rounded-lg bg-white border border-[#cfe0ca] flex items-center justify-center hover:bg-[#cfe0ca] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </Button>
                    <span className="w-6 text-center text-sm font-bold tabular-nums">
                      {reduced ? adults : <SlidingNumber initiallyStable number={adults} />}
                    </span>
                    <Button
                      variant="ghost"
                      size="auto"
                      type="button"
                      aria-label="Increase adults"
                      onClick={() => adjustCount(adults, 1, 1, setAdults)}
                      className="w-8 h-8 rounded-lg bg-white border border-[#cfe0ca] flex items-center justify-center hover:bg-[#cfe0ca] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:block space-y-1">
                  <div>
                    <span className="text-xs font-bold text-[#151a16] block">Children (4–12)</span>
                    <span className="text-[11px] text-[#505b52] tabular-nums">
                      {formatPrice(17)} Dunn’s River
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      variant="ghost"
                      size="auto"
                      type="button"
                      aria-label="Decrease children"
                      onClick={() => adjustCount(children, -1, 0, setChildren)}
                      className="w-8 h-8 rounded-lg bg-white border border-[#cfe0ca] flex items-center justify-center hover:bg-[#cfe0ca] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </Button>
                    <span className="w-6 text-center text-sm font-bold tabular-nums">
                      {reduced ? children : <SlidingNumber initiallyStable number={children} />}
                    </span>
                    <Button
                      variant="ghost"
                      size="auto"
                      type="button"
                      aria-label="Increase children"
                      onClick={() => adjustCount(children, 1, 0, setChildren)}
                      className="w-8 h-8 rounded-lg bg-white border border-[#cfe0ca] flex items-center justify-center hover:bg-[#cfe0ca] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:block space-y-1">
                  <div>
                    <span className="text-xs font-bold text-[#151a16] block">Kids Under 5</span>
                    <span className="text-[11px] text-[#00843d] font-semibold">
                      Bird Sanctuary free
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      variant="ghost"
                      size="auto"
                      type="button"
                      aria-label="Decrease kids under 5"
                      onClick={() => adjustCount(underFive, -1, 0, setUnderFive)}
                      className="w-8 h-8 rounded-lg bg-white border border-[#cfe0ca] flex items-center justify-center hover:bg-[#cfe0ca] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </Button>
                    <span className="w-6 text-center text-sm font-bold tabular-nums">
                      {reduced ? underFive : <SlidingNumber initiallyStable number={underFive} />}
                    </span>
                    <Button
                      variant="ghost"
                      size="auto"
                      type="button"
                      aria-label="Increase kids under 5"
                      onClick={() => adjustCount(underFive, 1, 0, setUnderFive)}
                      className="w-8 h-8 rounded-lg bg-white border border-[#cfe0ca] flex items-center justify-center hover:bg-[#cfe0ca] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Right Side: Live Estimated Bill Calculator + Traveler Details */}
          <div className="lg:col-span-5 min-w-0 space-y-5">
            {/* Estimated Bill Calculator */}
            <Card>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#00843d]/10 pb-2.5">
                  <h3 className="text-base font-extrabold text-[#151a16] flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-[#00843d]" />
                    <span>Estimated Combo Bill</span>
                  </h3>
                  <span className="text-xs font-semibold text-[#505b52] tabular-nums">
                    {totalPassengers} Guest{totalPassengers > 1 ? 's' : ''}
                  </span>
                </div>

                {selectedTourIds.length === 0 ? (
                  <p className="text-xs text-[#505b52] py-2">
                    Select an activity to see your estimate.
                  </p>
                ) : (
                  <>
                    {billCalculation.fixedItems.length > 0 && (
                      <Table aria-label="Combo estimate">
                        <TableHeader>
                          <TableRow>
                            <TableHead>Activity</TableHead>
                            <TableHead className="text-right">Subtotal</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {billCalculation.fixedItems.map(({ tour, subtotal, breakdownLabel }) => (
                            <TableRow key={tour.id}>
                              <TableCell className="whitespace-normal">
                                <strong>{tour.title}</strong>
                                <small className="block">{breakdownLabel}</small>
                              </TableCell>
                              <TableCell className="text-right tabular-nums">
                                {formatPrice(subtotal)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}

                    {billCalculation.inquiryTours.length > 0 && (
                      <div className="p-3 rounded-xl bg-[#f5efd9] border border-[#f4cf24]/50 space-y-1.5">
                        <div className="flex items-start gap-2 text-xs font-bold text-[#695200]">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#695200]" />
                          <span>Inquiry Activities Not Included in Estimated Total</span>
                        </div>
                        <ul className="pl-6 space-y-0.5 text-xs text-[#695200]">
                          {billCalculation.inquiryTours.map((t) => (
                            <li key={t.id} className="flex justify-between gap-2">
                              <span>{t.title}</span>
                              <span className="font-semibold shrink-0">Inquire</span>
                            </li>
                          ))}
                        </ul>
                        <p className="pl-6 text-[11px] text-[#695200] leading-snug">
                          Prices for the inquiry-only activities above are not included in the{' '}
                          <span className="font-mono font-bold tabular-nums">
                            {formatPrice(billCalculation.estimatedTotal, { includeCode: true })}
                          </span>{' '}
                          estimated total below. We will quote them for your group.
                        </p>
                      </div>
                    )}

                    <div className="pt-3 border-t border-[#00843d]/15 flex items-baseline justify-between">
                      <div>
                        <span className="text-sm font-extrabold text-[#151a16] block">
                          Estimated Total
                        </span>
                        <span className="text-[11px] text-[#505b52]">
                          {billCalculation.inquiryTours.length > 0
                            ? 'Fixed price activities only (excludes inquiry items)'
                            : 'Based on published per person rates'}
                        </span>
                      </div>
                      <span className="text-2xl font-extrabold font-mono text-[#00843d] tabular-nums">
                        {formatPrice(billCalculation.estimatedTotal, { includeCode: true })}
                      </span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <BookingCurrency />
            <p className="text-sm leading-relaxed text-[#3f5445]">{depositTerms} We calculate the deposit on your final quote. {refundTerms}</p>
            {/* Contact Form */}
            <Card>
              <CardContent className="space-y-3">
                <h3 className="text-base font-bold text-[#151a16]">2. Your Contact Info</h3>

                <div>
                  <Label className="block text-xs font-semibold text-[#151a16] mb-1">
                    Full Name
                  </Label>
                  <Input
                    type="text"
                    placeholder="e.g., Jordan Campbell"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label className="block text-xs font-semibold text-[#151a16] mb-1">
                      Email Address
                    </Label>
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d]"
                    />
                  </div>
                  <div>
                    <Label className="block text-xs font-semibold text-[#151a16] mb-1">
                      WhatsApp / Mobile
                    </Label>
                    <Input
                      type="tel"
                      placeholder="+1 (876) 216-5284"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d]"
                    />
                  </div>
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
                  className="w-full py-3 px-4 text-sm font-bold prezzi-primary rounded-lg transition-colors shadow-emerald-low cursor-pointer"
                >
                  {saving ? 'Saving…' : billCalculation.inquiryTours.length > 0
                    ? 'Submit Combo & Request Quote'
                    : `Save Combo Estimate · ${formatPrice(billCalculation.estimatedTotal, {
                        includeCode: true,
                      })}`}
                </Button>

                {selectedTourIds.length > 0 && (
                  <Button
                    variant="ghost"
                    size="auto"
                    type="button"
                    onClick={() => setPdfOpen(true)}
                    className="w-full py-2.5 px-4 text-xs font-bold text-[#00843d] bg-[#edf5e8] hover:bg-[#e0f2d9] border border-[#00843d]/20 rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileText animateOnHover size={16} />
                    <span>Preview &amp; Download Combo PDF</span>
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </form>
      )}
      <PdfPreviewModal isOpen={pdfOpen} data={comboPdfData} onClose={() => setPdfOpen(false)} />
    </div>
  );
};
