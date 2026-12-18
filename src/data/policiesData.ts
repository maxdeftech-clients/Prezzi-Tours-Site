import { depositTerms, refundTerms } from "../deposit";
import { PolicyDocument } from '../types/tours';

export const TOUR_POLICIES: PolicyDocument[] = [
  {
    id: 'refund',
    title: 'Refund & Cancellation Policy',
    shortLabel: 'Refund Policy',
    summary: depositTerms,
    lastUpdated: 'December 2026',
    clauses: [
      {
        heading: 'Payment options',
        body: 'You can pay the entire trip total upfront or choose a 30% deposit and pay the rest through My Bookings. For custom trips, we calculate it once you have a final quote. For example, a $200 trip requires a $60 deposit, leaving $140 to pay.',
      },
      {
        heading: 'If Prezzi Tours cancels',
        body: 'We refund 100% of everything you paid to Prezzi Tours for the cancelled booking, including your deposit.',
      },
      {
        heading: 'If you cancel after paying only the deposit',
        body: 'If you paid only the 30% deposit, we refund 50% of that deposit. For a $200 trip, you receive $30 back from a $60 deposit.',
      },
      {
        heading: 'If you cancel after paying in full',
        body: 'We refund 85% of the trip total whether you paid upfront or paid the deposit and then the balance. For a $200 trip, you receive $170 back.',
      },
      {
        heading: 'How to cancel',
        body: 'Sign in to My Bookings, select Request cancellation and submit your reason, or contact Prezzi Tours with your booking reference. Your booking remains active while we review the request. We email you the decision. Approved refunds are processed manually and you can track progress in My Bookings. Removing a trip from your browser does not cancel your reservation or request a refund.',
      },
    ],
  },
  {
    id: 'terms',
    title: 'Terms of Service',
    shortLabel: 'Terms of Service',
    summary: `Booking terms for excursions, custom trips and transfers. ${depositTerms}`,
    lastUpdated: 'December 2026',
    clauses: [
      {
        heading: '1. Scope of Services & Tour Operator Relationship',
        body: 'Prezzi Tours (Montego Bay, St. James, Jamaica) provides private and small group ground transportation, guided sightseeing, and coordinated excursion access across Montego Bay, Ocho Rios, Falmouth, Negril, St. Ann, and Kingston. Third party parks and attractions operate under their own facility safety rules.',
      },
      {
        heading: '2. Fixed Rate Excursions vs. Inquiry Only Quotes',
        body: 'Review the price and inclusions at checkout. Combo estimates exclude activities marked for inquiry. For custom bookings, review and accept your final quote in My Bookings before it expires. Accepting a quote does not charge your card.',
      },
      {
        heading: 'Payment and cancellation',
        body: `${depositTerms} WiPay shows the payment currency before you pay. We confirm your booking once we verify the deposit or full payment. ${refundTerms}`,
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
    lastUpdated: 'December 2026',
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
      {
        heading: 'Weather and safety cancellations',
        body: `Our standard cancellation policy also applies to weather and safety cancellations. ${refundTerms}`,
      },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy & Data Protection Policy',
    shortLabel: 'Privacy Policy',
    summary:
      'How we handle your account, inquiries, bookings and payment records.',
    lastUpdated: 'December 2026',
    clauses: [
      {
        heading: '1. Information We Collect',
        body: 'When you reserve an activity, calculate a combo, or submit an inquiry, we collect only the details required to coordinate pickup and pricing: your name, email address, WhatsApp/mobile number, preferred date, pickup port or resort name, and guest age group counts.',
      },
      {
        heading: '2. Purpose & Use of Traveler Data',
        body: 'We use your details to arrange pickup, prepare quotes, manage bookings, send updates and handle cancellations or refunds. Prezzi Tours never sells, rents, or trades traveler personal data to third party marketers.',
      },
      {
        heading: '3. My Bookings & Direct WhatsApp Messaging',
        body: 'Prezzi Tours stores submitted bookings and contact messages to manage reservations and respond to inquiries. My Bookings shows account bookings and guest bookings linked to your verified primary email. Guest checkout also keeps a copy in your browser. If you contact us through WhatsApp, we receive the details you send there.',
      },
      {
        heading: 'Booking and payment services',
        body: 'Clerk manages sign-in. We use Supabase for booking records, WiPay for payments and Resend for email. We use payment amounts, statuses and transaction references to verify payments and handle refund requests.',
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
    lastUpdated: 'December 2026',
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
      {
        heading: 'Family bookings',
        body: `Include all children and any accessibility needs when requesting a quote. The same cancellation terms apply to family bookings. ${refundTerms}`,
      },
    ],
  },
];
