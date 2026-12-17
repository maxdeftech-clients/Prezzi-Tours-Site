import { PolicyDocument } from '../types/tours';

export const TOUR_POLICIES: PolicyDocument[] = [
  {
    id: 'refund',
    title: 'Refund & Cancellation Policy',
    shortLabel: 'Refund Policy',
    summary:
      'Transparent cancellation windows, 100% cruise missed port protection, and weather rescheduling for Prezzi Tours excursions across Jamaica.',
    lastUpdated: 'November 2026',
    clauses: [
      {
        heading: '1. Cruise Ship Missed Port & Late Docking Guarantee (100% Refund)',
        body: 'If your cruise ship skips Montego Bay, Ocho Rios, or Falmouth, alters its port of call due to sea conditions, or docks too late to complete your scheduled excursion, you receive a 100% refund of any prepaid booking amount or deposit upon notifying Prezzi Tours via WhatsApp (+1 876-216-5284).',
      },
      {
        heading: '2. Standard Advance Cancellation Windows',
        body: 'Cancellations received 48 hours or more prior to scheduled pickup qualify for a full refund or free date change (less non refundable third party park tickets already issued). Cancellations between 24 and 48 hours prior receive a 50% refund or complimentary rescheduling within the same trip.',
      },
      {
        heading: '3. Less Than 24 Hours & No Show Policy',
        body: 'Cancellations made under 24 hours before pickup or missed pickups after the 20-minute driver grace period without prior notice are non refundable for reserved private transport and guide allocation.',
      },
      {
        heading: '4. Severe Weather & Park Closures',
        body: 'If heavy rain, rough surf, or river swells close an attraction (such as Martha Brae Bamboo Rafting, Catamaran Reef Sails, or Luminous Lagoon), Prezzi Tours will offer a free reschedule, an alternate inland excursion, or a full refund of the affected segment.',
      },
      {
        heading: '5. Pre Purchased Attraction & Special Event Passes',
        body: 'Certain partner venues (including Dolphin Cove encounter slots, Mystic Mountain passes, and Bob Marley Museum admissions) enforce their own non refundable ticketing windows once issued. Any prepaid admission fees will be disclosed clearly before confirmation.',
      },
    ],
  },
  {
    id: 'terms',
    title: 'Terms of Service',
    shortLabel: 'Terms of Service',
    summary:
      'Governing terms for booking excursions, requesting custom combo quotes, ground transportation, and guided tours with Prezzi Tours in Jamaica.',
    lastUpdated: 'November 2026',
    clauses: [
      {
        heading: '1. Scope of Services & Tour Operator Relationship',
        body: 'Prezzi Tours (Montego Bay, St. James, Jamaica) provides private and small group ground transportation, guided sightseeing, and coordinated excursion access across Montego Bay, Ocho Rios, Falmouth, Negril, St. Ann, and Kingston. Third party parks and attractions operate under their own facility safety rules.',
      },
      {
        heading: '2. Fixed Rate Excursions vs. Inquiry Only Quotes',
        body: 'Published fixed rates (e.g., Dunn’s River Falls USD $100 adult / $17 child 4–12 entry, ATV USD $150 pp, Bamboo River Rafting USD $100 pp, Blue Hole USD $100 pp, Bird Sanctuary USD $100 pp, Mystic Luminous Lagoon USD $75 pp) apply to standard departures. Activities labeled "Inquire About Price" are quoted individually based on pickup hub, group size, and selected pass tier. In the Combos & Charters Calculator, inquiry-only stops are explicitly excluded from the instant estimated total until quoted by dispatch.',
      },
      {
        heading: '3. Pickup Punctuality & Itinerary Adjustments',
        body: 'Resort guests should be ready at their main lobby 10 minutes prior to pickup (drivers wait up to 20 minutes). Cruise passengers meet at the Independent Tour Pavilion 15 to 30 minutes after ship clearance. Prezzi Tours reserves the right to adjust stop sequence to avoid highway congestion or ensure safe on time ship return.',
      },
      {
        heading: '4. Assumption of Risk & Guest Conduct',
        body: 'Adventure excursions, including waterfall climbing, cliff jumping, ATV trails, Jet Car rides, horseback ocean swims, and bobsledding, carry inherent outdoor risks. Guests must follow all guide and venue safety instructions. Drivers may refuse service without refund to anyone displaying unsafe, abusive, or severely intoxicated behavior.',
      },
      {
        heading: '5. Governing Law & Jurisdiction',
        body: 'These Terms of Service and any dispute arising from excursion or charter services provided by Prezzi Tours shall be governed by and construed in accordance with the laws of Jamaica.',
      },
    ],
  },
  {
    id: 'safety',
    title: 'Safety & Excursion Guidelines Policy',
    shortLabel: 'Safety Policy',
    summary:
      'Mandatory visitor safety standards, water/trail precautions, licensed ground transport compliance, and cruise port return guarantees.',
    lastUpdated: 'November 2026',
    clauses: [
      {
        heading: '1. Licensed Ground Transportation & Driver Standards',
        body: 'All Prezzi Tours vehicles are air conditioned, regularly inspected, and operated by licensed Jamaican tour drivers familiar with north coast, mountain, and cross island routes. Seatbelts must remain fastened whenever vehicles are in motion.',
      },
      {
        heading: '2. Waterfall & River Safety (Dunn’s River Falls & Blue Hole)',
        body: 'Rubber soled water shoes are mandatory when climbing wet limestone cascades at Dunn’s River Falls and wading at Blue Hole. Follow your certified waterfall guide’s handholds and depth cues; cliff jumps and rope swings are strictly optional and undertaken at the guest’s discretion.',
      },
      {
        heading: '3. Motorsports, ATV, Jet Car & Equestrian Rules',
        body: 'Closed toe shoes and helmets are required for ATV trails and Jamwest Go Karting; U.S. Coast Guard, approved life vests are mandatory for Jet Car rides, Bamboo Rafting, Catamaran snorkeling, and Luminous Lagoon swims. For Horseback Riding, riders are matched by experience level and must obey wrangler spacing rules.',
      },
      {
        heading: '4. Health, Pregnancy & Medical Disclosures',
        body: 'Guests who are pregnant or have back, neck, heart, or mobility conditions should avoid high impact rides (ATV, Mystic Mountain Bobsled, Blue Hole cliff jumps, Horseback Riding) and notify Prezzi Tours beforehand so suitable relaxed alternatives can be arranged.',
      },
      {
        heading: '5. Back to Ship On Time Return Guarantee',
        body: 'Every daytime cruise port itinerary incorporates a minimum 60-to-90-minute buffer prior to your ship’s all aboard time. Guests must adhere to agreed return departure times from each attraction.',
      },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy & Data Protection Policy',
    shortLabel: 'Privacy Policy',
    summary:
      'How traveler booking details, WhatsApp inquiries, and local itinerary records are handled in alignment with the Jamaica Data Protection Act.',
    lastUpdated: 'November 2026',
    clauses: [
      {
        heading: '1. Information We Collect',
        body: 'When you reserve an activity, calculate a combo, or submit an inquiry, we collect only the details required to coordinate pickup and pricing: your name, email address, WhatsApp/mobile number, preferred date, pickup port or resort name, and guest age group counts.',
      },
      {
        heading: '2. Purpose & Use of Traveler Data',
        body: 'Your contact details are used solely to dispatch your driver, confirm resort/port gate clearance, prepare custom excursion quotes, and notify you of weather or schedule updates. Prezzi Tours never sells, rents, or trades traveler personal data to third party marketers.',
      },
      {
        heading: '3. My Bookings & Direct WhatsApp Messaging',
        body: 'Prezzi Tours stores submitted bookings and contact messages to manage reservations and respond to inquiries. My Bookings shows account bookings and guest bookings linked to your verified primary email. Guest checkout also keeps a copy in your browser. Sending a reservation or inquiry via WhatsApp opens a direct encrypted chat with Prezzi Tours (+1 876-216-5284).',
      },
      {
        heading: '4. Data Retention & Deletion Requests',
        body: 'In accordance with Jamaica’s Data Protection Act, you may request access to, correction of, or deletion of your trip inquiry details at any time by messaging +1 876-216-5284 on WhatsApp. Clearing your trip wallet removes only the copy stored in your browser.',
      },
    ],
  },
  {
    id: 'child',
    title: 'Child, Youth & Accessibility Policy',
    shortLabel: 'Child & Accessibility',
    summary:
      'Official age based pricing, minor supervision rules, and advance vehicle accommodations for families and accessible travel in Jamaica.',
    lastUpdated: 'November 2026',
    clauses: [
      {
        heading: '1. Published Child & Infant Rates',
        body: 'At Dunn’s River Falls, children ages 4 to 12 pay the USD $17 park entry fee when riding with ticketed adults (children under 4 enter free). On the Bird Sanctuary Adventure Tour, kids under 5 enter FREE. All other fixed rate tours apply standard per person seat/ticket rates unless quoted otherwise for infants.',
      },
      {
        heading: '2. Supervision & Minimum Age Restrictions',
        body: 'Minors under 18 must be accompanied by a parent or legal guardian. Drivers on ATVs, Go Karts, and Jet Cars must meet venue age and valid ID requirements (younger guests may ride as passengers where tandem units are permitted).',
      },
      {
        heading: '3. Strollers, Car Seats & Mobility Support',
        body: 'Please mention foldable strollers, infant/toddler car seats, or wheelchair/walker storage requirements in your booking notes or WhatsApp inquiry so Prezzi Tours dispatches an appropriately sized van and guides you toward accessible boardwalk attractions (such as Dunn’s River viewing deck, Bamboo Rafting, Bird Sanctuary, and Rose Hall grounds).',
      },
    ],
  },
];
