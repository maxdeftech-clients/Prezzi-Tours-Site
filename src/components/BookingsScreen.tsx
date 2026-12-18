import { TripPayment, paymentLabel, type Summary } from "./TripPayment";
import {refundLabel,refund} from "../cancellation";
import {CustomerCancellation} from "./Cancellation";
import { depositLines, refundTerms } from "../deposit";
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from './ui/card';
import { Calendar } from './ui/calendar-icon';
import { FileText } from './ui/file-text-icon';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from './ui/table';
import { OptimizedImage } from './OptimizedImage';
import React, { useState } from 'react';
import { Check, Compass, Copy, MapPin, MessageCircle, Trash2, Users } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { TOURS, WHATSAPP_NUMBER_E164 } from '../data/toursData';
import { BookingRecord, CharterInquiry } from '../types/tours';
import { slugifyFilename, TripPdfDocumentData } from '../utils/pdfGenerator';
import { PdfPreviewModal } from './PdfPreviewModal';

interface BookingsScreenProps {
  account: boolean;
  loading: boolean;
  error: boolean;
  refresh: () => void;
  bookings: BookingRecord[];
  charters: CharterInquiry[];
  onCancelBooking: (reference: string) => void;
  onExploreExcursions: () => void;
}

export const BookingsScreen: React.FC<BookingsScreenProps> = ({
  account, loading, error, refresh,
  bookings,
  charters,
  onCancelBooking,
  onExploreExcursions,
}) => {
  const { formatPrice } = useCurrency();
  const [copiedRef, setCopiedRef] = useState<string | null>(null);
  const [activePdfData, setActivePdfData] = useState<TripPdfDocumentData | null>(null);

  function receiptLines(row:BookingRecord|CharterInquiry) {
    const p=row.payment;
    const lines=[{label:"Payment status",amount:paymentLabel(p)}];
    if(p?.state==="paid"){
      lines.push({label:p.phase==="full"?"Full payment received":"Deposit received",amount:p.currency+" "+p.deposit.toFixed(2)});
      if(p.settlement?.state==="paid")lines.push({label:"Final payment received",amount:p.currency+" "+p.settlement.amount.toFixed(2)});
      if(row.status!=="Cancelled") lines.push({label:"Outstanding balance",amount:p.currency+" "+(p.settlement?.state==="paid"?0:p.balance).toFixed(2)});
    }
    const c=row.cancellation;
    if(c){
      lines.push({label:"Cancellation",amount:c.state});
      if(c.state!=="Declined") lines.push({label:c.state==="Requested"?"Estimated refund":"Refund",amount:refundLabel(c.state==="Requested"?refund(p):c)});
    }
    return lines;
  }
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
        label: isInquire ? 'Pricing Status' : 'Trip total',
        totalLabel: isInquire ? 'Quote Pending' : formatPrice(b.totalPrice, { includeCode: true }),
        breakdownLines: b.payment || b.cancellation ? receiptLines(b) : depositLines(isInquire ? null : b.totalPrice, value => formatPrice(value, {includeCode: true})),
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
      documentTitle: c.quoted?'Custom Combo & Charter Summary':'Custom Combo & Charter Estimate',
      referenceCode: c.reference,
      statusLabel: c.status ?? 'Estimate Saved',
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
        label: c.quoted ? 'Trip total' : 'Estimated Total (Fixed Items)',
        totalLabel: formatPrice(c.estimatedTotal, { includeCode: true }),
        breakdownLines: c.payment||c.cancellation?receiptLines(c):c.quote?depositLines(c.estimatedTotal,value=>formatPrice(value,{includeCode:true})):c.stops.map((s) => ({
          label: s,
          amount: c.inquiryStops?.includes(s) ? 'Quote Requested' : 'Fixed Estimate',
        })),
        note:
          !c.quote && c.inquiryStops && c.inquiryStops.length > 0
            ? `Inquiry activities excluded from estimate: ${c.inquiryStops.join(', ')}`
            : undefined,
      },
      sections: [
        {
          title: 'Selected Activities',
          items: c.quote?c.quote.items.map(i=>({title:i.label,detail:formatPrice(i.amount)})):c.stops.map((s) => ({ title: s })),
        },
      ],
      whatsappSummary: `Hi Prezzitours! Following up on combo/charter ${c.reference} (${c.tierName}) on ${c.date} from ${c.pickupHub} for ${partySummary}. Activities: ${c.stops.join(', ')}.`,
    });
  };

  const copyReference = async (ref: string) => {
    try {
      await navigator.clipboard.writeText(ref);
    } catch {
      return;
    }
    setCopiedRef(ref);
    setTimeout(() => setCopiedRef(null), 1800);
  };

  const [updates, setUpdates] = useState<Record<string,Summary>>({});
  const sync = React.useCallback((id:string,data:Summary) => {
    setUpdates(old => ({...old,[id]:data}));
  }, []);
  function synced<T extends BookingRecord | CharterInquiry>(trip:T):T {
    const last = trip.id && updates[trip.id];
    if (!last || (trip.version??0)>(last.version??0)) return trip;
    const revised = last.amount === null ? {} : "tourId" in trip
      ? { totalPrice:last.amount, pricingType:"fixed" }
      : { estimatedTotal:last.amount, quoted:!!last.quote||last.status !== "New" };
    const q=last.quote;
    const details=q?{date:q.date,pickupHub:q.pickup,adults:q.adults,children:q.children,underFiveCount:0,underFive:0,passengers:q.adults+q.children}:{};
    return {...trip,...revised,...details,quote:q,version:last.version,status:last.status,payment:last.payment,cancellation:last.cancellation??trip.cancellation};
  }
  const [view, setView] = useState('all');
  const [removing, askRemove] = useState<string>();
  const records = [
    ...bookings.map((b) => ({ kind: 'tour' as const, item: synced(b) })),
    ...charters.map((c) => ({ kind: 'combo' as const, item: synced(c) })),
  ].sort((a, b) => a.item.date.localeCompare(b.item.date));
  const shown = records.filter((row) => view === 'all' || row.kind === view);
  return (
    <div className="trip-planner wallet max-w-[1200px] mx-auto px-4 md:px-8 py-10 space-y-7">
      <header className="flex items-center justify-between flex-wrap gap-5">
        <div className="space-y-3">
          <span className="planner-label">Prezzi Tours</span>
          <h1>My bookings</h1>
          {account ? (
            <p>Your account bookings and guest requests made with your verified primary email.</p>
          ) : !loading && (
            <p>Showing trips saved in this browser. <a href="/sign-in?view=bookings" className="underline">Sign in</a> to see bookings across devices.</p>
          )}
        </div>
        <Button className="prezzi-primary" onClick={onExploreExcursions}>
          Browse all activities
        </Button>
      </header>
      <details className="rounded-xl border border-[#d8e4dc] bg-white/80 p-4 text-sm leading-relaxed">
        <summary className="cursor-pointer font-semibold">Cancellations and refunds</summary>
        <p className="mt-2">{refundTerms} Sign in to request cancellation here or contact Prezzi Tours with your booking reference. Removing a browser copy does not cancel a trip.</p>
      </details>
      {error && (
        <Card role="alert">
          <CardContent className="flex flex-wrap gap-4 items-center">
            We couldn't refresh your bookings. {records.length > 0 && 'Details may be out of date.'}
            <Button variant="outline" onClick={refresh}>Try again</Button>
          </CardContent>
        </Card>
      )}
      {loading ? <p role="status">Loading your bookings…</p> : error && !records.length ? null : records.length === 0 ? (
        <Card className="wallet-empty">
          <CardContent className="space-y-4">
            <Compass size={30} />
            <CardTitle>No trips saved yet</CardTitle>
            <p>Choose an excursion or build a combo to keep the details here.</p>
            <Button variant="outline" onClick={onExploreExcursions}>
              Explore excursions
            </Button>
          </CardContent>
          <OptimizedImage
            alt=""
            src="/src/assets/images/tour_bamboo_rafting_1794811647467.jpg"
            sizes="550px"
          />
        </Card>
      ) : (
        <Tabs value={view} onValueChange={setView}>
          <TabsList className="planner-tabs" aria-label="Saved trip type">
            <TabsTrigger value="all">All ({records.length})</TabsTrigger>
            <TabsTrigger value="tour">Excursions ({bookings.length})</TabsTrigger>
            <TabsTrigger value="combo">Combos &amp; charters ({charters.length})</TabsTrigger>
          </TabsList>
          <TabsContent value={view} className="wallet-grid mt-6">
            {!shown.length && <p>No saved trips in this category.</p>}
            {shown.map((row) => {
              const t = row.kind === 'tour' ? row.item : null;
              const c = row.kind === 'combo' ? row.item : null;
              const { reference, date, pickupHub, guestName } = row.item;
              const title = t?.tourTitle ?? c?.tierName;
              const count = t ? t.adults + t.children + (t.underFiveCount || 0) : c?.passengers;
              const image = t?.tourImage ?? TOURS.find((x) => x.title === c?.stops[0])?.image;
              return (
                <Card key={row.item.id ?? reference} className="trip-record">
                  <CardHeader>
                    {image && <OptimizedImage alt="" loading="lazy" src={image} sizes="96px" />}
                    <div>
                      <span className="record-status">Booking · {row.item.status ?? 'Combo estimate'}</span>
                      <CardTitle>{title}</CardTitle>
                      <Button
                        size="sm"
                        variant="link"
                        className="p-0"
                        onClick={() => copyReference(reference)}
                        aria-label={'Copy reference ' + reference}
                      >
                        {reference}
                        {copiedRef === reference ? <Check /> : <Copy />}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 flex-1">
                    <p>
                      <Calendar animateOnHover size={16} />
                      {new Date(date + 'T12:00Z').toLocaleDateString('en-GB', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        timeZone: 'UTC',
                      })}
                    </p>
                    <p>
                      <MapPin />
                      {pickupHub}
                      {t?.resortOrShip && ' · ' + t.resortOrShip}
                    </p>
                    <p>
                      <Users />
                      {count} {count === 1 ? 'guest' : 'guests'} · {guestName}
                    </p>
                    {c && !c.quote && (
                      <Table aria-label={'Activities for ' + reference}>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Activity</TableHead>
                            <TableHead className="text-right">Pricing</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {c.stops.map((stop) => (
                            <TableRow key={stop}>
                              <TableCell className="whitespace-normal">{stop}</TableCell>
                              <TableCell className="text-right">
                                {c.inquiryStops?.includes(stop) ? 'On request' : 'In estimate'}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                  <CardFooter className="flex-col items-stretch gap-4">
                    <div className="flex justify-between items-center gap-3 flex-wrap">
                      <span>{c && !c.quoted ? 'Fixed-price estimate' : 'Trip total'}</span>
                      <strong>
                        {t?.pricingType === 'inquire'
                          ? 'Quote pending'
                          : formatPrice(t?.totalPrice ?? c?.estimatedTotal ?? 0, {
                              includeCode: true,
                            })}
                      </strong>
                    </div>
                    <TripPayment trip={row.item} onSync={sync} />
                    {account&&<CustomerCancellation trip={row.item} refresh={refresh}/>}
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        className="prezzi-primary"
                        onClick={() => {
                          if (t) openBookingPdf(t);
                          if (c) openCharterPdf(c);
                        }}
                      >
                        <FileText size={16} animateOnHover />
                        Preview PDF
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <a
                          target="_blank"
                          rel="noopener noreferrer"
                          href={
                            'https://wa.me/' +
                            WHATSAPP_NUMBER_E164 +
                            '?text=' +
                            encodeURIComponent(
                              'Hi Prezzi Tours! Following up on ' +
                                reference +
                                ' (' +
                                title +
                                ') on ' +
                                date +
                                '.',
                            )
                          }
                        >
                          <MessageCircle />
                          WhatsApp
                        </a>
                      </Button>
                      {t && !account && (
                        <Button variant="ghost" size="sm" onClick={() => askRemove(reference)}>
                          <Trash2 />
                          Remove
                        </Button>
                      )}
                    </div>
                    {removing === reference && (
                      <div className="space-y-2">
                        <p>
                          Remove this copy from your browser? Your reservation with Prezzi Tours
                          will stay active.
                        </p>
                        <Button variant="outline" size="sm" onClick={() => askRemove(undefined)}>
                          Keep
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="ml-2"
                          onClick={() => {
                            onCancelBooking(reference);
                            askRemove(undefined);
                          }}
                        >
                          Remove copy
                        </Button>
                      </div>
                    )}
                  </CardFooter>
                </Card>
              );
            })}
          </TabsContent>
        </Tabs>
      )}
      <PdfPreviewModal
        isOpen={Boolean(activePdfData)}
        data={activePdfData}
        onClose={() => setActivePdfData(null)}
      />
    </div>
  );
};
