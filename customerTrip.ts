import type { Booking } from './src/bookings.ts';
import type { BookingRecord, CharterInquiry } from './src/types/tours.ts';
import { TOURS } from './src/data/toursData.ts';

// Only project fields intended for guests. Older excursions encoded party size in notes.
export function customerTrip(
  row: Omit<Booking, 'internal' | 'version' | 'ages' | 'montego'> & {version?:number},
): BookingRecord | CharterInquiry {
  const details = row.trip_details;
  const [ref, party, ...lines] = row.notes.split('\n');
  const match = /^Children: (\d+) \(under five: (\d+)\)/.exec(party);
  const free = row.quote ? 0 : details?.free ?? Number(match?.[2] ?? 0);
  const common = {
    id: row.id,
    payment: row.payment, cancellation:row.cancellation,
    quote: row.quote, version:row.version,
    preferredCurrency: details?.preferredCurrency,
    reference: details?.reference ?? ref,
    date: row.date,
    guestName: row.name,
    guestPhone: row.phone,
    guestEmail: row.email,
    pickupHub: row.pickup,
    adults: row.adults,
    status: row.status,
    children: row.quote?.children ?? details?.children ?? Math.max(0, Number(match?.[1] ?? 0) - free),
    createdAt: row.created_at.slice(0, 10),
  };
  if (row.service === 'combo') {
    const stops = details?.stops ?? lines[1]?.split(' · ') ?? [];
    return {
      ...common,
      tierName: details?.tier ?? lines[0] ?? 'Custom combo',
      stops,
      underFive: free,
      passengers: row.adults + common.children + free,
      estimatedTotal: row.amount ?? details?.estimate ?? 0,
      quoted: row.amount !== null && row.status !== 'New' && row.status !== 'Contacted',
      inquiryStops:
        row.amount === null
          ? stops.filter((title) =>
              TOURS.some((t) => t.title === title && t.pricingType === 'inquire'),
            )
          : [],
    };
  }
  const tour = TOURS.find((t) => t.id === row.service);
  return {
    ...common,
    tourId: row.service,
    tourTitle: tour?.title ?? row.service,
    tourImage: tour?.image,
    resortOrShip: row.destination,
    underFiveCount: free,
    pricingType: row.amount === null ? ('inquire' as const) : ('fixed' as const),
    totalPrice: row.amount ?? 0,
    notes: details?.notes ?? lines.join('\n'),
  };
}
