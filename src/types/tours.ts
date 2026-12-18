export type ScreenView =
  | 'home'
  | 'about'
  | 'excursions'
  | 'detail'
  | 'ports'
  | 'charters'
  | 'bookings'
  | 'policies';

export type CategoryId =
  | 'all'
  | 'waterfalls'
  | 'thrill'
  | 'marine'
  | 'culture'
  | 'nightlife';

export type PortId = 'all' | 'montego-bay' | 'ocho-rios' | 'falmouth' | 'negril';

export type PricingType = 'fixed' | 'inquire';

export type CurrencyCode = 'USD' | 'JMD';

export interface ItineraryStep {
  step: string;
  time: string;
  title: string;
  description: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  origin: string;
  date: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPort: string;
}

export interface Tour {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: Exclude<CategoryId, 'all'>;
  categoryLabel: string;
  highlightLabel?: string;
  image?: string;
  gallery?: string[];
  imagePosition?: string;
  pricingType: PricingType;
  priceAdult: number;
  priceChild: number;
  priceNote: string;
  childPolicyNote?: string;
  durationHours: number;
  durationLabel: string;
  ports: Exclude<PortId, 'all'>[];
  primaryPortLabel: string;
  maxGroupSize: number;
  rating?: number;
  reviewCount?: number;
  difficulty: 'Relaxed' | 'Moderate' | 'Active';
  shipReturnGuaranteed: boolean;
  overview: string;
  included: string[];
  whatToBring: string[];
  itinerary: ItineraryStep[];
  reviews: ReviewItem[];
}

export interface PortHub {
  id: Exclude<PortId, 'all'>;
  name: string;
  region: string;
  terminalName: string;
  pickupWindow: string;
  meetingPoint: string;
  highlights: string[];
  transferTimes: { destination: string; minutes: number }[];
  description: string;
}

export interface CharterTier {
  id: string;
  name: string;
  vehicleType: string;
  capacityLabel: string;
  maxPassengers: number;
  baseRate: number;
  durationLabel: string;
  features: string[];
}

export interface BookingRecord {
  reference: string;
  tourId: string;
  tourTitle: string;
  tourImage?: string;
  pricingType: PricingType;
  date: string;
  pickupHub: string;
  resortOrShip: string;
  adults: number;
  children: number;
  underFiveCount?: number;
  totalPrice: number;
  guestName: string;
  guestEmail: string;
  preferredCurrency?: CurrencyCode;
  quote?: import("../quotes").Quote | null;
  version?: number;
  payToken?: string;
  cancellation?: import("../cancellation").Cancellation | null;
  payment?: import("../deposit").Payment | null;
  guestPhone: string;
  notes: string;
  createdAt: string;
  id?: string;
  status: 'Price Inquiry Sent' | typeof import('../bookings').statuses[number];
}

export interface CharterInquiry {
  id?: string;
  status?: typeof import('../bookings').statuses[number];
  quoted?: boolean;
  reference: string;
  tierName: string;
  date: string;
  pickupHub: string;
  passengers: number;
  adults?: number;
  children?: number;
  underFive?: number;
  stops: string[];
  inquiryStops?: string[];
  guestName: string;
  guestEmail: string;
  preferredCurrency?: CurrencyCode;
  quote?: import("../quotes").Quote | null;
  version?: number;
  payToken?: string;
  cancellation?: import("../cancellation").Cancellation | null;
  payment?: import("../deposit").Payment | null;
  guestPhone: string;
  estimatedTotal: number;
  isCustomCombo?: boolean;
  createdAt: string;
}

export type FaqCategory = 'all' | 'pickups' | 'payments' | 'policies';

export interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'all'>;
  categoryLabel: string;
  question: string;
  answer: string;
}

export type PolicySectionId = 'refund' | 'terms' | 'safety' | 'privacy' | 'child';

export interface PolicyClause {
  heading: string;
  body: string;
}

export interface PolicyDocument {
  id: PolicySectionId;
  title: string;
  shortLabel: string;
  summary: string;
  lastUpdated: string;
  clauses: PolicyClause[];
}

export interface RegionTravelTips {
  portId: PortId;
  title: string;
  shortLabel: string;
  regionTag: string;
  summary: string;
  packingEssentials: string[];
  timingAndPortAdvice: string[];
  excursionNotes: { tourId: string; title: string; tip: string }[];
}
