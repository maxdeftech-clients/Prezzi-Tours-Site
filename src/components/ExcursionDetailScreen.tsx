import { depositTerms } from "../deposit";
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from './ui/table';
import { Calendar } from './ui/calendar-icon';
import { FileText } from './ui/file-text-icon';
import { SlidingNumber } from '@animate-ui/react/primitives/texts/sliding-number';
import { useReducedMotion } from 'motion/react';

import { OptimizedImage } from './OptimizedImage';
import { Label } from './ui/label';
import { Input, Select } from './ui/input';
import React, { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  MapPin,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { getTourReviewSummary, PORT_OPTIONS, WHATSAPP_NUMBER_DISPLAY } from '../data/toursData';
import { Tour } from '../types/tours';
import { slugifyFilename, TripPdfDocumentData } from '../utils/pdfGenerator';
import { DynamicPackingChecklist, PackingSnapshotItem } from './DynamicPackingChecklist';
import { ImageLightboxModal } from './ImageLightboxModal';
import { PdfPreviewModal } from './PdfPreviewModal';

interface ExcursionDetailScreenProps {
  tour: Tour;
  initialDate: string;
  initialPort: string;
  onBack: () => void;
  onProceedToCheckout: (selection: {
    tour: Tour;
    date: string;
    pickupHub: string;
    adults: number;
    children: number;
    underFiveCount?: number;
    totalPrice: number;
  }) => void;
  onOpenConcierge: (prefilledTourTitle?: string) => void;
}

export const ExcursionDetailScreen: React.FC<ExcursionDetailScreenProps> = ({
  tour,
  initialDate,
  initialPort,
  onBack,
  onProceedToCheckout,
  onOpenConcierge,
}) => {
  const reduceMotion = useReducedMotion();
  const defaultPort =
    initialPort !== 'all' && tour.ports.includes(initialPort as Tour['ports'][number])
      ? initialPort
      : tour.ports[0];

  const images =
    tour.gallery && tour.gallery.length > 0 ? tour.gallery : tour.image ? [tour.image] : [];
  const [activeImage, setActiveImage] = useState<string | undefined>(images[0]);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [selectedPort, setSelectedPort] = useState(defaultPort);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [underFive, setUnderFive] = useState(0);
  const [pdfOpen, setPdfOpen] = useState(false);
  const [packingSnapshot, setPackingSnapshot] = useState<PackingSnapshotItem[]>([]);

  const { currency, formatPrice } = useCurrency();
  const isBirdSanctuary = tour.id === 'bird-sanctuary-adventure';
  const isDunnsRiver = tour.id === 'dunns-river-falls';
  const { average: reviewAverage, count: reviewCount } = getTourReviewSummary(tour);

  const availablePortLabels = useMemo(
    () =>
      tour.ports.map((pId) => ({
        id: pId,
        label: PORT_OPTIONS.find((p) => p.id === pId)?.label || pId,
      })),
    [tour.ports],
  );

  const totalPrice =
    tour.pricingType === 'fixed' ? adults * tour.priceAdult + children * tour.priceChild : 0;
  const totalGuests = adults + children + (isBirdSanctuary ? underFive : 0);

  const handleReserve = () => {
    const portLabel = availablePortLabels.find((p) => p.id === selectedPort)?.label || selectedPort;
    onProceedToCheckout({
      tour,
      date: selectedDate,
      pickupHub: portLabel,
      adults,
      children,
      underFiveCount: isBirdSanctuary ? underFive : 0,
      totalPrice,
    });
  };

  const excursionPdfData = useMemo<TripPdfDocumentData>(() => {
    const portLabel = availablePortLabels.find((p) => p.id === selectedPort)?.label || selectedPort;
    const partySummary = `${adults} Adult${adults > 1 ? 's' : ''}${
      children > 0 ? `, ${children} Child${children > 1 ? 'ren' : ''}` : ''
    }${isBirdSanctuary && underFive > 0 ? `, ${underFive} Under 5 (Free)` : ''}`;

    const breakdownLines =
      tour.pricingType === 'fixed'
        ? [
            {
              label: `${adults} Adult${adults > 1 ? 's' : ''} x ${formatPrice(tour.priceAdult)}`,
              amount: formatPrice(adults * tour.priceAdult),
            },
            ...(children > 0
              ? [
                  {
                    label: `${children} Child${children > 1 ? 'ren' : ''} x ${formatPrice(
                      tour.priceChild,
                    )}`,
                    amount: formatPrice(children * tour.priceChild),
                  },
                ]
              : []),
          ]
        : [{ label: 'Custom Departure Pricing', amount: 'Quote on Request' }];

    return {
      kind: 'excursion',
      filename: `Prezzi-Tours-${slugifyFilename(tour.title)}.pdf`,
      documentTitle: 'Excursion Itinerary & Packing Guide',
      statusLabel: tour.pricingType === 'fixed' ? 'Published Rate' : 'Quote Request',
      headline: tour.title,
      subheadline: tour.subtitle,
      generatedDate: `Prepared ${new Date().toLocaleDateString('en-US')}`,
      details: [
        { label: 'Preferred Date', value: selectedDate },
        { label: 'Pickup Hub', value: portLabel },
        { label: 'Party Size', value: partySummary },
        { label: 'Duration & Pace', value: `${tour.durationLabel} (${tour.difficulty})` },
      ],
      pricing: {
        label: tour.pricingType === 'fixed' ? 'Estimated Excursion Total' : 'Pricing Status',
        totalLabel:
          tour.pricingType === 'fixed'
            ? formatPrice(totalPrice, { includeCode: true })
            : 'Inquire for Price',
        breakdownLines,
        note: tour.priceNote,
      },
      sections: [
        {
          title: 'Step by Step Itinerary',
          items: tour.itinerary.map((step) => ({
            title: `${step.step}. ${step.title} (${step.time})`,
            detail: step.description,
          })),
        },
        {
          title: "What's Included",
          items: tour.included.map((inc) => ({ title: inc })),
        },
        {
          title: 'Personalized Packing Checklist',
          items:
            packingSnapshot.length > 0
              ? packingSnapshot.map((item) => ({
                  title: item.label,
                  detail: `${item.sourceLabel} - ${item.reason}`,
                  checked: item.checked,
                }))
              : tour.whatToBring.map((w) => ({ title: w, checked: false })),
        },
      ],
      whatsappSummary: `Hi Prezzitours! Here is my excursion plan for ${tour.title} on ${selectedDate} from ${portLabel} (${partySummary}).${
        tour.pricingType === 'fixed'
          ? ` Estimated total: ${formatPrice(totalPrice, { includeCode: true })}.`
          : ' Please send custom pricing.'
      }`,
    };
  }, [
    tour,
    selectedDate,
    selectedPort,
    availablePortLabels,
    adults,
    children,
    underFive,
    isBirdSanctuary,
    totalPrice,
    formatPrice,
    packingSnapshot,
  ]);

  return (
    <div className="trip-planner tour-detail pb-28 lg:pb-16">
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 pt-6">
        {/* Breadcrumb Back */}
        <Button
          variant="ghost"
          size="auto"
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#00843d] hover:text-[#063b21] mb-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00843d] rounded-md px-1 -ml-1"
        >
          <span>Back to All Activities</span>
        </Button>

        {/* Dual-Pane Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Content Column (8 cols) */}
          <div className="lg:col-span-7 xl:col-span-8 min-w-0 space-y-5">
            {/* Hero Visual */}
            <Card className="detail-gallery">
              <div className="space-y-3">
                {activeImage ? (
                  <div
                    onClick={() => setLightboxOpen(true)}
                    className="relative aspect-[4/3] max-h-[520px] w-full rounded-[18px] overflow-hidden bg-[#edf5e8] shadow-emerald-mid border border-[#00843d]/10 cursor-zoom-in group"
                  >
                    <OptimizedImage
                      loading="eager"
                      fetchPriority="high"
                      sizes="(min-width:1024px) 800px, 100vw"
                      src={activeImage}
                      alt={tour.title}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${
                        tour.imagePosition || 'object-center'
                      } group-hover:scale-[1.02] transition-transform duration-300`}
                    />
                    <Button
                      variant="ghost"
                      size="auto"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxOpen(true);
                      }}
                      className="absolute top-4 right-4 px-3 py-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white text-xs font-semibold inline-flex items-center gap-1.5 backdrop-blur-xs transition-colors cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>View Full Photo</span>
                    </Button>
                    <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />
                    <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4 text-white pointer-events-none">
                      <div>
                        <span className="text-xs font-semibold text-[#f4cf24] tracking-wide">
                          {tour.categoryLabel}
                        </span>
                        <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight leading-tight mt-1">
                          {tour.title}
                        </h1>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 md:p-10 rounded-3xl bg-gradient-to-br from-[#063b21] via-[#00843d] to-[#063b21] text-white shadow-emerald-mid">
                    <span className="text-xs font-semibold text-[#f4cf24] tracking-wide">
                      {tour.categoryLabel}
                    </span>
                    <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight mt-2">
                      {tour.title}
                    </h1>
                    <p className="text-base text-[#e2f3ce] mt-2 max-w-2xl">{tour.subtitle}</p>
                  </div>
                )}

                {images.length > 1 && (
                  <div className="flex gap-3">
                    {images.map((imgUrl, idx) => (
                      <Button
                        variant="ghost"
                        size="auto"
                        key={imgUrl}
                        type="button"
                        onClick={() => setActiveImage(imgUrl)}
                        className={`w-24 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                          activeImage === imgUrl
                            ? 'border-[#00843d] shadow-emerald-low'
                            : 'border-transparent opacity-75 hover:opacity-100'
                        }`}
                      >
                        <OptimizedImage
                          src={imgUrl}
                          alt={`${tour.title} view ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </Button>
                    ))}
                  </div>
                )}
              </div>

              {/* Clean Metadata Strip */}
              <CardContent className="detail-facts">
                <div className="inline-flex items-center gap-2 font-semibold text-[#151a16] tabular-nums">
                  <Clock className="w-4 h-4 text-[#00843d]" />
                  <span>{tour.durationLabel}</span>
                </div>
                <div className="inline-flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#169447]" />
                  <span>Pickups: {tour.primaryPortLabel}</span>
                </div>
                <div className="inline-flex items-center gap-2 tabular-nums">
                  <Users className="w-4 h-4 text-[#00843d]" />
                  <span>Max {tour.maxGroupSize} guests</span>
                </div>
                {reviewCount > 0 && reviewAverage !== null && (
                  <div className="inline-flex items-center gap-1.5 font-semibold text-[#151a16] tabular-nums">
                    <Star className="w-4 h-4 fill-[#f4cf24] text-[#f4cf24]" />
                    <span>
                      {reviewAverage.toFixed(1)} ({reviewCount}{' '}
                      {reviewCount === 1 ? 'review' : 'reviews'})
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Overview */}
            <Tabs defaultValue="overview" className="detail-tabs">
              <TabsList className="planner-tabs" aria-label="Excursion information">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="plan">Itinerary</TabsTrigger>
                <TabsTrigger value="packing">Packing</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>
              <TabsContent value="overview" className="space-y-5">
                <Card>
                  <CardContent className="space-y-4">
                    <h2 className="text-2xl font-bold text-[#151a16] tracking-tight">
                      Activity Overview
                    </h2>
                    <p className="text-base text-[#3f5445] leading-relaxed">{tour.overview}</p>
                    {tour.shipReturnGuaranteed && (
                      <div className="flex items-start gap-3 p-4 rounded-xl bg-[#e0f2d9] border border-[#00843d]/15 mt-4">
                        <ShieldCheck className="w-5 h-5 text-[#00843d] shrink-0 mt-0.5" />
                        <div className="text-sm">
                          <p className="font-bold text-[#063b21]">Back-to-Ship On-Time Guarantee</p>
                          <p className="text-[#3f5445] mt-0.5">
                            Every port itinerary builds a safe return buffer before your cruise
                            ship’s all-aboard call. Need a combo? Message us at{' '}
                            {WHATSAPP_NUMBER_DISPLAY}.
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardContent>
                    <h3 className="text-lg font-bold text-[#151a16] mb-4">What’s Included</h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#3f5445]">
                      {tour.included.map((inc) => (
                        <li key={inc} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#00843d] shrink-0 mt-0.5" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="plan">
                <Card>
                  <CardHeader>
                    <CardTitle>Itinerary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table aria-label="Excursion itinerary">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Time</TableHead>
                          <TableHead>Activity</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {tour.itinerary.map((item) => (
                          <TableRow key={item.step}>
                            <TableCell className="align-top whitespace-normal w-1/4">
                              {item.time}
                            </TableCell>
                            <TableCell className="whitespace-normal">
                              <strong>{item.title}</strong>
                              <p className="mt-1 text-stone-600">{item.description}</p>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="packing" forceMount className="data-[state=inactive]:hidden">
                {/* Personalized Dynamic Packing Checklist */}
                <DynamicPackingChecklist
                  key={tour.id}
                  tour={tour}
                  selectedPort={selectedPort}
                  adults={adults}
                  childrenCount={children}
                  underFiveCount={underFive}
                  onSnapshotChange={setPackingSnapshot}
                  onOpenPdfPreview={() => setPdfOpen(true)}
                />
              </TabsContent>
              <TabsContent value="reviews">
                <section className="space-y-5 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold text-[#151a16] tracking-tight">
                        Traveler Feedback
                      </h2>
                      <p className="text-sm text-[#505b52]">
                        {tour.reviews.length > 0
                          ? 'Verified guests who rode with Prezzi Tours'
                          : 'Verified guest reviews for this excursion will appear here.'}
                      </p>
                    </div>
                    {reviewCount > 0 && reviewAverage !== null && (
                      <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-xl border border-[#00843d]/10 shadow-emerald-low">
                        <Star className="w-5 h-5 fill-[#f4cf24] text-[#f4cf24]" />
                        <span className="text-xl font-extrabold text-[#151a16] tabular-nums">
                          {reviewAverage.toFixed(1)}
                        </span>
                        <span className="text-xs text-[#505b52] tabular-nums">
                          / 5.0 ({reviewCount})
                        </span>
                      </div>
                    )}
                  </div>

                  {tour.reviews.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {tour.reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="p-5 rounded-2xl bg-white border border-[#00843d]/10 shadow-emerald-low space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs text-[#505b52]">
                            <span className="font-semibold text-[#00843d]">{rev.verifiedPort}</span>
                            <div className="flex items-center gap-2">
                              <span
                                className="inline-flex items-center gap-0.5"
                                aria-label={`${rev.rating} out of 5 stars`}
                              >
                                {Array.from({ length: 5 }).map((_, idx) => (
                                  <Star
                                    key={idx}
                                    className={`w-3.5 h-3.5 ${
                                      idx < Math.round(rev.rating)
                                        ? 'fill-[#f4cf24] text-[#f4cf24]'
                                        : 'text-[#D1D5DB]'
                                    }`}
                                  />
                                ))}
                              </span>
                              <span>{rev.date}</span>
                            </div>
                          </div>
                          <h4 className="font-bold text-[#151a16] text-base">{rev.title}</h4>
                          <p className="text-sm text-[#3f5445] leading-relaxed">{rev.comment}</p>
                          <div className="pt-2 text-xs text-[#505b52] font-medium">
                            {rev.author} · {rev.origin}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 rounded-2xl bg-[#edf5e8] border border-[#00843d]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-[#151a16]">
                          No guest reviews added yet
                        </p>
                        <p className="text-xs text-[#505b52]">
                          Rode with Prezzitours recently? Send us your review so we can share your
                          experience with future guests.
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="auto"
                        type="button"
                        onClick={() => onOpenConcierge(tour.title)}
                        className="px-4 py-2 text-xs font-semibold text-[#00843d] bg-white hover:bg-[#e0f2d9] border border-[#00843d]/20 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Share Feedback</span>
                      </Button>
                    </div>
                  )}
                </section>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Sticky Booking Module (4 cols) */}
          <aside className="lg:col-span-5 xl:col-span-4 min-w-0 lg:sticky lg:top-28">
            <Card className="reservation">
              <CardContent className="space-y-5">
                <div className="pb-4 border-b border-[#00843d]/10">
                  {tour.pricingType === 'fixed' ? (
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className="text-xs text-[#505b52] font-medium block">
                          {isDunnsRiver ? 'Adult (Entry + Transport)' : 'Rate Per Person'}
                        </span>
                        <div className="flex items-baseline gap-1.5 mt-0.5">
                          <span className="text-3xl font-extrabold text-[#151a16] font-mono tabular-nums">
                            {formatPrice(tour.priceAdult)}
                          </span>
                          <span className="text-sm text-[#505b52]">{currency} pp</span>
                        </div>
                      </div>
                      {isDunnsRiver && (
                        <span className="text-xs font-bold text-[#00843d] text-right tabular-nums">
                          Child (4–12): {formatPrice(tour.priceChild)} entry
                        </span>
                      )}
                      {isBirdSanctuary && (
                        <span className="text-xs font-bold text-[#00843d] text-right">
                          Kids &lt;5 Free
                        </span>
                      )}
                    </div>
                  ) : (
                    <div>
                      <span className="text-xs font-semibold text-[#169447] block">
                        Custom Departure Pricing
                      </span>
                      <p className="text-2xl font-extrabold text-[#063b21] mt-0.5">
                        Inquire About Price
                      </p>
                      <p className="text-xs text-[#505b52] mt-1">{tour.priceNote}</p>
                    </div>
                  )}
                </div>

                {/* Date Field */}
                <div>
                  <Label
                    htmlFor="detail-date"
                    className="block text-xs font-semibold text-[#151a16] mb-1.5"
                  >
                    <Calendar size={16} animateOnHover className="inline mr-2" />
                    Preferred date
                  </Label>
                  <div className="relative">
                    <Input
                      id="detail-date"
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d] tabular-nums"
                    />
                  </div>
                </div>

                {/* Pickup Port */}
                <div>
                  <Label
                    htmlFor="detail-port"
                    className="block text-xs font-semibold text-[#151a16] mb-1.5"
                  >
                    Pickup Port or Resort Zone
                  </Label>
                  <Select
                    id="detail-port"
                    value={selectedPort}
                    onChange={(e) => setSelectedPort(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d]"
                  >
                    {availablePortLabels.map((port) => (
                      <option key={port.id} value={port.id}>
                        {port.label}
                      </option>
                    ))}
                  </Select>
                </div>

                {/* Guest Steppers */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-semibold text-[#151a16] block">Adults</span>
                      <span className="text-xs text-[#505b52]">Ages 13+</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="auto"
                        type="button"
                        aria-label="Decrease adults"
                        onClick={() => setAdults((a) => Math.max(1, a - 1))}
                        className="w-8 h-8 rounded-lg border border-[#cfe0ca] flex items-center justify-center hover:bg-[#edf5e8] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </Button>
                      <span className="w-6 text-center text-sm font-bold tabular-nums">
                        {reduceMotion ? adults : <SlidingNumber initiallyStable number={adults} />}
                      </span>
                      <Button
                        variant="ghost"
                        size="auto"
                        type="button"
                        aria-label="Increase adults"
                        onClick={() =>
                          setAdults((a) => (totalGuests < tour.maxGroupSize ? a + 1 : a))
                        }
                        className="w-8 h-8 rounded-lg border border-[#cfe0ca] flex items-center justify-center hover:bg-[#edf5e8] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm font-semibold text-[#151a16] block">
                        {isDunnsRiver ? 'Children (4 to 12 yrs)' : 'Children (5 to 12 yrs)'}
                      </span>
                      <span className="text-xs text-[#505b52] tabular-nums">
                        {isDunnsRiver
                          ? `${formatPrice(tour.priceChild)} park entry fee`
                          : tour.pricingType === 'fixed'
                            ? `${formatPrice(tour.priceChild)} per child`
                            : 'Included in inquiry quote'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="auto"
                        type="button"
                        aria-label="Decrease children"
                        onClick={() => setChildren((c) => Math.max(0, c - 1))}
                        className="w-8 h-8 rounded-lg border border-[#cfe0ca] flex items-center justify-center hover:bg-[#edf5e8] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </Button>
                      <span className="w-6 text-center text-sm font-bold tabular-nums">
                        {reduceMotion ? (
                          children
                        ) : (
                          <SlidingNumber initiallyStable number={children} />
                        )}
                      </span>
                      <Button
                        variant="ghost"
                        size="auto"
                        type="button"
                        aria-label="Increase children"
                        onClick={() =>
                          setChildren((c) => (totalGuests < tour.maxGroupSize ? c + 1 : c))
                        }
                        className="w-8 h-8 rounded-lg border border-[#cfe0ca] flex items-center justify-center hover:bg-[#edf5e8] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  {isBirdSanctuary && (
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-semibold text-[#151a16] block">
                          Kids Under 5
                        </span>
                        <span className="text-xs font-semibold text-[#00843d]">Free admission</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Button
                          variant="ghost"
                          size="auto"
                          type="button"
                          aria-label="Decrease kids under 5"
                          onClick={() => setUnderFive((u) => Math.max(0, u - 1))}
                          className="w-8 h-8 rounded-lg border border-[#cfe0ca] flex items-center justify-center hover:bg-[#edf5e8] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </Button>
                        <span className="w-6 text-center text-sm font-bold tabular-nums">
                          {reduceMotion ? (
                            underFive
                          ) : (
                            <SlidingNumber initiallyStable number={underFive} />
                          )}
                        </span>
                        <Button
                          variant="ghost"
                          size="auto"
                          type="button"
                          aria-label="Increase kids under 5"
                          onClick={() =>
                            setUnderFive((u) => (totalGuests < tour.maxGroupSize ? u + 1 : u))
                          }
                          className="w-8 h-8 rounded-lg border border-[#cfe0ca] flex items-center justify-center hover:bg-[#edf5e8] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Price Summary */}
                {tour.pricingType === 'fixed' && (
                  <div className="pt-4 border-t border-[#00843d]/10 space-y-2">
                    <div className="flex justify-between text-xs text-[#505b52] tabular-nums">
                      <span>
                        {adults} Adult{adults > 1 ? 's' : ''} × {formatPrice(tour.priceAdult)}
                      </span>
                      <span>{formatPrice(adults * tour.priceAdult)}</span>
                    </div>
                    {children > 0 && (
                      <div className="flex justify-between text-xs text-[#505b52] tabular-nums">
                        <span>
                          {children} Child{children > 1 ? 'ren' : ''} ×{' '}
                          {formatPrice(tour.priceChild)}
                        </span>
                        <span>{formatPrice(children * tour.priceChild)}</span>
                      </div>
                    )}
                    {isBirdSanctuary && underFive > 0 && (
                      <div className="flex justify-between text-xs text-[#00843d] tabular-nums">
                        <span>{underFive} Child (Under 5)</span>
                        <span>Free</span>
                      </div>
                    )}
                    <div className="flex justify-between items-baseline pt-2 text-base font-extrabold text-[#151a16] tabular-nums">
                      <span>Total Estimate</span>
                      <span className="text-xl font-mono text-[#00843d]">
                        {formatPrice(totalPrice, { includeCode: true })}
                      </span>
                    </div>
                  </div>
                )}

                <p className="text-sm text-[#3f5445]">{depositTerms}</p>
                {/* CTAs */}
                <div className="space-y-2.5 pt-1">
                  <Button
                    variant="ghost"
                    size="auto"
                    type="button"
                    onClick={handleReserve}
                    className={`w-full py-3 px-4 text-sm font-bold rounded-lg transition-colors shadow-emerald-low cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00843d] focus-visible:ring-offset-2 ${
                      tour.pricingType === 'fixed' ? 'prezzi-primary' : 'prezzi-secondary'
                    }`}
                  >
                    {tour.pricingType === 'fixed' ? 'Reserve Excursion' : 'Request Price Quote'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="auto"
                    type="button"
                    onClick={() => onOpenConcierge(tour.title)}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-[#00843d] bg-[#e0f2d9] hover:bg-[#e3ead8] border border-[#00843d]/20 rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp {WHATSAPP_NUMBER_DISPLAY}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="auto"
                    type="button"
                    onClick={() => setPdfOpen(true)}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-[#151a16] bg-[#edf5e8] hover:bg-[#cfe0ca]/70 border border-[#00843d]/15 rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileText animateOnHover size={16} className="w-4 h-4 text-[#00843d]" />
                    <span>Preview &amp; Download PDF</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar (<= 15% viewport height) */}
      <div className="mobile-reserve lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#fffdf8] border-t border-[#00843d]/15 px-4 py-3 flex items-center justify-between gap-4 shadow-emerald-high">
        <div>
          <span className="text-xs text-[#505b52] block tabular-nums">
            {totalGuests} guest{totalGuests > 1 ? 's' : ''} · {selectedDate}
          </span>
          <span className="text-lg font-extrabold font-mono text-[#151a16] tabular-nums">
            {tour.pricingType === 'fixed'
              ? formatPrice(totalPrice, { includeCode: true })
              : 'Inquire Price'}
          </span>
        </div>
        <Button
          variant="ghost"
          size="auto"
          type="button"
          onClick={handleReserve}
          className="px-5 py-2.5 text-sm font-bold prezzi-primary rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          {tour.pricingType === 'fixed' ? 'Reserve Now' : 'Inquire Price'}
        </Button>
      </div>
      <ImageLightboxModal
        isOpen={lightboxOpen}
        title={tour.title}
        images={images}
        initialIndex={Math.max(0, images.indexOf(activeImage || ''))}
        onClose={() => setLightboxOpen(false)}
      />
      <PdfPreviewModal isOpen={pdfOpen} data={excursionPdfData} onClose={() => setPdfOpen(false)} />
    </div>
  );
};
