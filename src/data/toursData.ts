import {
  CategoryId,
  CharterTier,
  FaqItem,
  PortHub,
  RegionTravelTips,
  Tour,
} from '../types/tours';

export const WHATSAPP_NUMBER_DISPLAY = '+1 876-216-5284';
export const WHATSAPP_NUMBER_E164 = '18762165284';
export const CONTACT_LINES = [
  { label: 'Business', number: WHATSAPP_NUMBER_E164, display: WHATSAPP_NUMBER_DISPLAY },
  { label: 'Dispatch', number: '18767901243', display: '+1 876-790-1243' },
];
export const BRAND_LOGO_PATH = '/assets/prezzi-tours.png';
export const POSTER_IMAGE_PATH = '/assets/aistudio/image_22b430d5.png';

export const CATEGORY_FILTERS: { id: CategoryId; label: string }[] = [
  { id: 'all', label: 'All Activities' },
  { id: 'waterfalls', label: 'Waterfalls & Rivers' },
  { id: 'thrill', label: 'ATV, Jet Car & Thrill' },
  { id: 'marine', label: 'Beach, Reef & Dolphin' },
  { id: 'culture', label: 'Bob Marley & Heritage' },
  { id: 'nightlife', label: 'Lagoon & Nightlife' },
];

export const PORT_OPTIONS: {
  id: 'all' | 'montego-bay' | 'ocho-rios' | 'falmouth' | 'negril';
  label: string;
}[] = [
  { id: 'all', label: 'All Departure Ports' },
  { id: 'montego-bay', label: 'Montego Bay' },
  { id: 'ocho-rios', label: 'Ocho Rios' },
  { id: 'falmouth', label: 'Falmouth Port' },
  { id: 'negril', label: 'Negril Seven Mile' },
];

export const TOURS: Tour[] = [
  {
    id: 'dunns-river-falls',
    slug: 'dunns-river-falls',
    title: "Dunn's River Falls",
    subtitle: 'Climb Jamaica’s iconic 600-foot terraced limestone waterfall with entry fee & transport included.',
    category: 'waterfalls',
    categoryLabel: 'Waterfalls & Rivers',
    highlightLabel: 'USD $100 / Adult',
    image: '/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.41.09_PM_6b4192a8.jpeg',
    imagePosition: 'object-[50%_22%]',
    pricingType: 'fixed',
    priceAdult: 100,
    priceChild: 17,
    priceNote: 'Includes park entry fee & round trip transportation',
    childPolicyNote: 'Children (4 to 12 yrs): USD $17 entry fee',
    durationHours: 4.5,
    durationLabel: '4.5 hrs',
    ports: ['ocho-rios', 'montego-bay', 'falmouth'],
    primaryPortLabel: 'Montego Bay · Ocho Rios · Falmouth',
    maxGroupSize: 14,
    difficulty: 'Moderate',
    shipReturnGuaranteed: true,
    overview:
      "Experience Jamaica's world famous cascading waterfall in Ocho Rios. Your USD $100 adult rate covers round trip air conditioned transportation from your hotel or cruise port plus official Dunn's River Falls park admission.",
    included: [
      "Official Dunn's River Falls park admission ticket",
      'Round trip air conditioned private or small group transportation',
      'Licensed waterfall guide & secure dry storage guidance',
      'Children (4 to 12 yrs) billed at USD $17 entry fee',
    ],
    whatToBring: [
      'Water shoes with rubber grip (available at park entrance)',
      'Swimwear & microfiber towel',
      'Waterproof phone pouch',
    ],
    itinerary: [
      {
        step: '01',
        time: '08:30 AM',
        title: 'Hotel or Cruise Terminal Pickup',
        description: 'Direct pickup from Montego Bay, Falmouth, or Ocho Rios in an AC vehicle.',
      },
      {
        step: '02',
        time: '09:30 AM',
        title: "Dunn's River Falls Guided Climb",
        description: 'Ascend the cool limestone cascades or enjoy the shaded boardwalk trail and beach.',
      },
      {
        step: '03',
        time: '12:15 PM',
        title: 'Optional Craft Market & Return Transfer',
        description: 'Relaxed ride back with guaranteed timely arrival at your resort or pier.',
      },
    ],
    reviews: [],
  },
  {
    id: 'atv-adventure',
    slug: 'atv-adventure-jamaica',
    title: 'ATV Off Road Adventure',
    subtitle: 'Ride rugged rainforest trails and scenic hillside tracks through authentic Jamaican terrain.',
    category: 'thrill',
    categoryLabel: 'ATV, Jet Car & Thrill',
    highlightLabel: 'USD $150 pp',
    image: '/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.53.47_PM_f3027268.jpeg',
    imagePosition: 'object-[50%_20%]',
    pricingType: 'fixed',
    priceAdult: 150,
    priceChild: 150,
    priceNote: 'USD $150 per person · Can be paired with Zipline combo',
    durationHours: 3.5,
    durationLabel: '3.5 hrs',
    ports: ['montego-bay', 'ocho-rios', 'falmouth'],
    primaryPortLabel: 'Montego Bay · Ocho Rios · Falmouth',
    maxGroupSize: 10,
    difficulty: 'Active',
    shipReturnGuaranteed: true,
    overview:
      'Take the handlebars on a powerful 4x4 ATV and carve through red dirt mountain trails, tropical groves, and rural village paths with an experienced trail lead. Ask us about adding zipline or bamboo rafting combos!',
    included: [
      'Round trip hotel or cruise port transportation',
      '4x4 automatic ATV & safety helmet briefing',
      'Experienced lead and tail trail guides',
    ],
    whatToBring: [
      'Closed toe sneakers or trail shoes',
      'Clothes you do not mind getting dusty or muddy',
      'Sunglasses or bandana',
    ],
    itinerary: [
      {
        step: '01',
        time: '09:00 AM',
        title: 'Pickup & Base Camp Arrival',
        description: 'Transfer to the hillside ATV ranch for safety briefing and practice loop.',
      },
      {
        step: '02',
        time: '09:45 AM',
        title: 'Guided Rainforest Trail Ride',
        description: 'Splash through countryside trails and pause at scenic island overlooks.',
      },
      {
        step: '03',
        time: '11:45 AM',
        title: 'Refresh & Return Transfer',
        description: 'Cool down at base camp before heading back to your resort or pier.',
      },
    ],
    reviews: [],
  },
  {
    id: 'bamboo-river-rafting',
    slug: 'bamboo-river-rafting',
    title: 'Bamboo River Rafting',
    subtitle: 'Glide down tranquil emerald waters on a handcrafted bamboo raft with your river captain.',
    category: 'waterfalls',
    categoryLabel: 'Waterfalls & Rivers',
    highlightLabel: 'USD $100 pp',
    image: '/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.54.45_PM_4af5991f.jpeg',
    imagePosition: 'object-[50%_25%]',
    pricingType: 'fixed',
    priceAdult: 100,
    priceChild: 100,
    priceNote: 'USD $100 per person',
    durationHours: 3.5,
    durationLabel: '3.5 hrs',
    ports: ['montego-bay', 'falmouth', 'ocho-rios'],
    primaryPortLabel: 'Montego Bay · Falmouth',
    maxGroupSize: 12,
    difficulty: 'Relaxed',
    shipReturnGuaranteed: true,
    overview:
      'Sit back on a traditional 30-foot bamboo raft poled gently down Jamaica’s serene emerald riverways. Enjoy soothing river views, limestone massages (optional), and laid back island hospitality.',
    included: [
      'Round trip air conditioned transfer',
      'Handcrafted bamboo raft & licensed river captain',
      'Riverside welcome & heritage commentary',
    ],
    whatToBring: [
      'Light summer attire & sandals',
      'Camera & sunscreen',
    ],
    itinerary: [
      {
        step: '01',
        time: '09:30 AM',
        title: 'Resort or Port Departure',
        description: 'Scenic drive inland to the river embarkation village.',
      },
      {
        step: '02',
        time: '10:15 AM',
        title: 'Guided Bamboo Raft Drift',
        description: 'Float peacefully under arching tropical trees with optional river dip.',
      },
      {
        step: '03',
        time: '12:15 PM',
        title: 'Return Transfer',
        description: 'Relaxed drop off back at your hotel or port gate.',
      },
    ],
    reviews: [],
  },
  {
    id: 'blue-hole-secret-falls',
    slug: 'blue-hole-secret-falls',
    title: 'Blue Hole & Secret Falls',
    subtitle: 'Swim in mineral rich turquoise pools, swing on jungle ropes, and explore hidden cascades.',
    category: 'waterfalls',
    categoryLabel: 'Waterfalls & Rivers',
    highlightLabel: 'USD $100 pp',
    image: '/src/assets/images/hero_jamaica_waterfall_1794811645114.jpg',
    pricingType: 'fixed',
    priceAdult: 100,
    priceChild: 100,
    priceNote: 'USD $100 per person',
    durationHours: 4.5,
    durationLabel: '4.5 hrs',
    ports: ['ocho-rios', 'falmouth', 'montego-bay'],
    primaryPortLabel: 'Ocho Rios · Falmouth · Montego Bay',
    maxGroupSize: 12,
    difficulty: 'Moderate',
    shipReturnGuaranteed: true,
    overview:
      'Tucked high in the lush hills of St. Ann, the Blue Hole (Island Gully Falls) offers natural turquoise swimming holes, Tarzan rope swings, gentle cliff jumps, and cave exploration with a local guide.',
    included: [
      'Round trip hotel or cruise port pickup',
      'Blue Hole admission & private local swim guide',
      'Chilled bottled water',
    ],
    whatToBring: [
      'Water shoes & swimwear',
      'Towel and change of dry clothes',
    ],
    itinerary: [
      {
        step: '01',
        time: '08:45 AM',
        title: 'Pickup & Rainforest Ascent',
        description: 'Scenic climb into the cool Ocho Rios hills.',
      },
      {
        step: '02',
        time: '09:45 AM',
        title: 'Blue Hole Pools & Secret Falls',
        description: 'Swim, rope swing, and hike along upper and lower cascades.',
      },
      {
        step: '03',
        time: '12:45 PM',
        title: 'Return Transfer',
        description: 'Comfortable ride back to your resort or cruise terminal.',
      },
    ],
    reviews: [],
  },
  {
    id: 'bird-sanctuary-adventure',
    slug: 'bird-sanctuary-adventure-tour',
    title: 'Bird Sanctuary Adventure Tour',
    subtitle: 'Hand feed vibrant Jamaican hummingbirds in lush hillside botanical gardens.',
    category: 'culture',
    categoryLabel: 'Bob Marley & Heritage',
    highlightLabel: 'USD $100 pp · Kids <5 Free',
    image: '/src/assets/images/tour_blue_mountains_1794811646876.jpg',
    pricingType: 'fixed',
    priceAdult: 100,
    priceChild: 100,
    priceNote: 'USD $100 pp · Kids under 5 free',
    childPolicyNote: 'Children under 5 enter FREE',
    durationHours: 3,
    durationLabel: '3.0 hrs',
    ports: ['montego-bay', 'falmouth'],
    primaryPortLabel: 'Montego Bay · Falmouth',
    maxGroupSize: 12,
    difficulty: 'Relaxed',
    shipReturnGuaranteed: true,
    overview:
      'Step into a peaceful tropical sanctuary just outside Montego Bay where Jamaica’s national bird, the streamer tail Doctor Bird, along with grassquits and doves perch right on your fingertip to sip nectar.',
    included: [
      'Round trip air conditioned pickup & drop off',
      'Sanctuary admission & nectar feeding bottle',
      'Kids under 5 years old join free of charge',
    ],
    whatToBring: [
      'Comfortable walking shoes',
      'Camera (silent shutter recommended)',
    ],
    itinerary: [
      {
        step: '01',
        time: '09:30 AM',
        title: 'Montego Bay or Falmouth Pickup',
        description: 'Short hillside drive up to Anchovy’s verdant garden sanctuary.',
      },
      {
        step: '02',
        time: '10:00 AM',
        title: 'Hummingbird Feeding & Garden Walk',
        description: 'Watch Doctor Birds and exotic songbirds land directly on your hand.',
      },
      {
        step: '03',
        time: '12:00 PM',
        title: 'Return to Resort or Port',
        description: 'Smooth transfer back in time for lunch.',
      },
    ],
    reviews: [],
  },
  {
    id: 'mystic-luminous-lagoon',
    slug: 'mystic-luminous-lagoon',
    title: 'Mystic Luminous Lagoon',
    subtitle: 'Evening boat cruise across glowing bioluminescent waters in Falmouth.',
    category: 'nightlife',
    categoryLabel: 'Lagoon & Nightlife',
    highlightLabel: 'USD $75 pp',
    image: '/src/assets/images/tour_luminous_lagoon_1794811648006.jpg',
    pricingType: 'fixed',
    priceAdult: 75,
    priceChild: 75,
    priceNote: 'USD $75 per person',
    durationHours: 3,
    durationLabel: '3.0 hrs',
    ports: ['montego-bay', 'falmouth', 'ocho-rios'],
    primaryPortLabel: 'Montego Bay · Falmouth · Ocho Rios',
    maxGroupSize: 16,
    difficulty: 'Relaxed',
    shipReturnGuaranteed: false,
    overview:
      'Witness one of nature’s rarest wonders after sunset. Swim or dip your hands into the warm brackish waters of Falmouth’s Luminous Lagoon as microscopic dinoflagellates shimmer bright neon blue around you.',
    included: [
      'Round trip evening resort transportation',
      'Lagoon boat admission & captain',
      'Complimentary welcome drink & life jackets',
    ],
    whatToBring: [
      'Swimwear & dry towel for after the swim',
      'Light sweater for the evening boat breeze',
    ],
    itinerary: [
      {
        step: '01',
        time: '06:00 PM',
        title: 'Evening Hotel Pickup',
        description: 'Direct evening ride timed for sunset arrival at the lagoon dock.',
      },
      {
        step: '02',
        time: '06:45 PM',
        title: 'Bioluminescent Boat & Swim',
        description: 'Cruise into dark waters and swim in shimmering electric blue ripples.',
      },
      {
        step: '03',
        time: '08:45 PM',
        title: 'Return Drop Off',
        description: 'Direct ride straight back to your hotel lobby.',
      },
    ],
    reviews: [],
  },
  {
    id: 'jet-car-jamaica',
    slug: 'jet-car-ocean-experience',
    title: 'Jet Car Ocean Experience',
    subtitle: 'Cruise across crystal clear Caribbean waters behind the wheel of a luxury watercraft car.',
    category: 'thrill',
    categoryLabel: 'ATV, Jet Car & Thrill',
    highlightLabel: 'Inquire for Price',
    image: '/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.51.51_PM_407fb346.jpeg',
    imagePosition: 'object-center',
    pricingType: 'inquire',
    priceAdult: 0,
    priceChild: 0,
    priceNote: 'Inquire about the price · Custom session & photo options',
    durationHours: 2.5,
    durationLabel: '2.5 hrs',
    ports: ['montego-bay', 'ocho-rios', 'negril'],
    primaryPortLabel: 'Montego Bay · Ocho Rios · Negril',
    maxGroupSize: 6,
    difficulty: 'Active',
    shipReturnGuaranteed: true,
    overview:
      'Turn heads along the Caribbean coastline in a high performance yellow or pink Aqua Jet Car. Perfect for couples, birthday celebrations, and unforgettable coastal photoshoots, message Prezzitours for live session availability and pricing.',
    included: [
      'Round trip transportation to the beachfront launch bay',
      'Safety orientation & life vests',
      'Instructor escort boat & photo op pause',
    ],
    whatToBring: [
      'Swimwear & sunglasses',
      'Waterproof camera or phone case',
    ],
    itinerary: [
      {
        step: '01',
        time: 'Flexible',
        title: 'Resort or Port Pickup',
        description: 'Transfer to the beachfront water sports bay.',
      },
      {
        step: '02',
        time: 'Session',
        title: 'Jet Car Coastal Ride',
        description: 'Drive across turquoise shallows with panoramic mountain views.',
      },
    ],
    reviews: [],
  },
  {
    id: 'horseback-riding-swim',
    slug: 'horseback-riding-swimming',
    title: 'Horseback Riding & Swimming',
    subtitle: 'Trail ride from tropical pastures straight into warm Caribbean surf on horseback.',
    category: 'marine',
    categoryLabel: 'Beach, Reef & Dolphin',
    highlightLabel: 'Inquire for Price',
    image: '/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.41.05_PM_10571703.jpeg',
    imagePosition: 'object-[50%_20%]',
    pricingType: 'inquire',
    priceAdult: 0,
    priceChild: 0,
    priceNote: 'Inquire about the price · Includes beach trail & ocean ride',
    durationHours: 3.5,
    durationLabel: '3.5 hrs',
    ports: ['montego-bay', 'ocho-rios', 'falmouth'],
    primaryPortLabel: 'Montego Bay · Ocho Rios · Falmouth',
    maxGroupSize: 10,
    difficulty: 'Relaxed',
    shipReturnGuaranteed: true,
    overview:
      'Saddle up with gentle, well cared for horses along coastal trails before riding barefoot right into the turquoise sea. Ideal for beginners and experienced riders alike, inquire for current per person rates from your resort or port.',
    included: [
      'Round trip air conditioned transportation',
      'Matched horse & experienced equestrian wrangler',
      'Beach & ocean swim trail',
    ],
    whatToBring: [
      'Swimwear under shorts',
      'Water shoes or strap sandals',
    ],
    itinerary: [
      {
        step: '01',
        time: '09:00 AM',
        title: 'Stables Arrival & Matching',
        description: 'Meet your guide and get paired with a horse suited to your comfort level.',
      },
      {
        step: '02',
        time: '09:45 AM',
        title: 'Coastal Trail & Ocean Swim',
        description: 'Ride along sandy bays and wade into warm turquoise water.',
      },
    ],
    reviews: [],
  },
  {
    id: 'mystic-mountain',
    slug: 'mystic-mountain-sky-explorer',
    title: 'Mystic Mountain',
    subtitle: 'Soar above the rainforest canopy on the Sky Explorer chairlift and ride the Jamaican Bobsled.',
    category: 'thrill',
    categoryLabel: 'ATV, Jet Car & Thrill',
    highlightLabel: 'Inquire for Price',
    image: '/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.41.10_PM_f7f10bda.jpeg',
    imagePosition: 'object-center',
    pricingType: 'inquire',
    priceAdult: 0,
    priceChild: 0,
    priceNote: 'Inquire about the price · Sky Explorer, Bobsled & Zipline passes',
    durationHours: 4,
    durationLabel: '4.0 hrs',
    ports: ['ocho-rios', 'falmouth', 'montego-bay'],
    primaryPortLabel: 'Ocho Rios · Falmouth',
    maxGroupSize: 12,
    difficulty: 'Moderate',
    shipReturnGuaranteed: true,
    overview:
      'Glide 700 feet above Ocho Rios aboard the Sky Explorer chairlift, race gravity driven bobsled tracks inspired by Jamaica’s Olympic team, and enjoy mountaintop infinity pool views. Inquire for package options.',
    included: [
      'Round trip transport from cruise ship or hotel',
      'Custom Mystic Mountain pass coordination (Sky Explorer, Bobsled, Zipline)',
    ],
    whatToBring: [
      'Sneakers or secure sandals',
      'Sunglasses & swimwear for the mountaintop slide',
    ],
    itinerary: [
      {
        step: '01',
        time: '09:00 AM',
        title: 'Sky Explorer Canopy Ascent',
        description: 'Take in sweeping views of Ocho Rios Bay from the treetop lift.',
      },
      {
        step: '02',
        time: '10:00 AM',
        title: 'Bobsled & Canopy Activities',
        description: 'Control your own speed down 3,280 feet of rainforest steel track.',
      },
    ],
    reviews: [],
  },
  {
    id: 'dolphin-cove',
    slug: 'dolphin-cove-encounter',
    title: 'Dolphin Cove',
    subtitle: 'Swim, play, and share an unforgettable close up encounter with friendly bottlenose dolphins.',
    category: 'marine',
    categoryLabel: 'Beach, Reef & Dolphin',
    highlightLabel: 'Inquire for Price',
    image: '/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.41.04_PM_13969ad5.jpeg',
    imagePosition: 'object-[50%_20%]',
    pricingType: 'inquire',
    priceAdult: 0,
    priceChild: 0,
    priceNote: 'Inquire about the price · Touch, Swim & Royal Swim tiers',
    durationHours: 4,
    durationLabel: '4.0 hrs',
    ports: ['ocho-rios', 'montego-bay', 'negril'],
    primaryPortLabel: 'Ocho Rios · Montego Bay · Negril',
    maxGroupSize: 12,
    difficulty: 'Relaxed',
    shipReturnGuaranteed: true,
    overview:
      'Spend the day at Jamaica’s marine attraction swimming alongside dolphins in a natural sea lagoon, exploring the Jungle Trail, and relaxing on white sand beaches. Inquire for Touch, Swim Adventure, or Royal Swim pricing.',
    included: [
      'Round trip air conditioned transportation',
      'Coordinated entry time slots with Dolphin Cove',
      'Guaranteed timely return for cruise passengers',
    ],
    whatToBring: [
      'Swimwear & towel',
      'Biodegradable sunscreen (no jewelry in lagoon)',
    ],
    itinerary: [
      {
        step: '01',
        time: '09:30 AM',
        title: 'Park Arrival & Orientation',
        description: 'Check in for your scheduled dolphin lagoon session.',
      },
      {
        step: '02',
        time: '10:30 AM',
        title: 'Dolphin Lagoon Encounter',
        description: 'Interact, swim, and capture keepsake dolphin moments.',
      },
    ],
    reviews: [],
  },
  {
    id: 'nine-miles-bob-marley',
    slug: 'nine-miles-bob-marley-st-ann',
    title: '9 Miles Bob Marley (St. Ann)',
    subtitle: 'Pilgrimage to the mountain birthplace, childhood home, and mausoleum of Bob Marley.',
    category: 'culture',
    categoryLabel: 'Bob Marley & Heritage',
    highlightLabel: 'Inquire for Price',
    image: '/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.44.14_PM_e8843d1a.jpeg',
    imagePosition: 'object-center',
    pricingType: 'inquire',
    priceAdult: 0,
    priceChild: 0,
    priceNote: 'Inquire about the price · Guided St. Ann highland drive',
    durationHours: 5.5,
    durationLabel: '5.5 hrs',
    ports: ['ocho-rios', 'falmouth', 'montego-bay'],
    primaryPortLabel: 'Ocho Rios · Falmouth · Montego Bay',
    maxGroupSize: 12,
    difficulty: 'Relaxed',
    shipReturnGuaranteed: true,
    overview:
      'Journey through the scenic hills of St. Ann Parish to Nine Mile, where reggae legend Bob Marley was born and laid to rest. Walk Mt. Zion Rock and hear live acoustic stories from Rastafarian guides.',
    included: [
      'Round trip scenic mountain transport',
      'Coordinated entry with official Nine Mile cultural guides',
    ],
    whatToBring: [
      'Comfortable shoes & light layer for mountain breeze',
      'Camera',
    ],
    itinerary: [
      {
        step: '01',
        time: '09:00 AM',
        title: 'Scenic Drive into St. Ann Hills',
        description: 'Pass rural Jamaican villages and lush hillside farmland.',
      },
      {
        step: '02',
        time: '10:30 AM',
        title: '9 Miles Guided Cultural Tour',
        description: 'Visit the childhood homestead, meditation rock, and mausoleum.',
      },
    ],
    reviews: [],
  },
  {
    id: 'bob-marley-museum',
    slug: 'bob-marley-museum-kingston',
    title: 'Bob Marley Museum (Kingston)',
    subtitle: 'Step inside 56 Hope Road, the legendary Tuff Gong home and studio in Kingston.',
    category: 'culture',
    categoryLabel: 'Bob Marley & Heritage',
    highlightLabel: 'Inquire for Price',
    image: '/assets/aistudio/image_922db58d.png',
    imagePosition: 'object-center',
    pricingType: 'inquire',
    priceAdult: 0,
    priceChild: 0,
    priceNote: 'Inquire about the price · Private highway transfer to Kingston',
    durationHours: 7,
    durationLabel: '7.0 hrs',
    ports: ['ocho-rios', 'montego-bay', 'falmouth'],
    primaryPortLabel: 'Ocho Rios · Montego Bay',
    maxGroupSize: 10,
    difficulty: 'Relaxed',
    shipReturnGuaranteed: false,
    overview:
      'Travel across the island to Kingston’s famed 56 Hope Road, Bob Marley’s former residence, rehearsal yard, and recording studio preserved with original gold records, stage outfits, and theater screenings.',
    included: [
      'Private air conditioned round trip highway transport',
      'Optional lunch stop at Devon House or Kingston waterfront',
    ],
    whatToBring: [
      'Comfortable walking shoes',
      'Light snacks & camera',
    ],
    itinerary: [
      {
        step: '01',
        time: '08:00 AM',
        title: 'Resort Pickup & Cross Island Drive',
        description: 'Relaxed private drive across Jamaica’s scenic north south highway.',
      },
      {
        step: '02',
        time: '10:30 AM',
        title: '56 Hope Road Museum Tour',
        description: 'Explore Bob Marley’s personal rooms, studio, and memorabilia.',
      },
    ],
    reviews: [],
  },
  {
    id: 'ricks-cafe-seven-mile',
    slug: 'ricks-cafe-seven-mile-beach',
    title: "Rick's Café & Seven Mile Beach",
    subtitle: 'White sand relaxation in Negril paired with iconic West End cliff diving at sunset.',
    category: 'marine',
    categoryLabel: 'Beach, Reef & Dolphin',
    highlightLabel: 'Inquire for Price',
    image: '/assets/aistudio/image_35ad20af.png',
    gallery: [
      '/assets/aistudio/image_35ad20af.png',
      '/assets/aistudio/image_7749bfbd.png',
      '/assets/aistudio/image_268f562a.png',
    ],
    imagePosition: 'object-center',
    pricingType: 'inquire',
    priceAdult: 0,
    priceChild: 0,
    priceNote: 'Inquire about the price · Private day & sunset transfer',
    durationHours: 6.5,
    durationLabel: '6.5 hrs',
    ports: ['montego-bay', 'negril', 'falmouth'],
    primaryPortLabel: 'Montego Bay · Negril',
    maxGroupSize: 14,
    difficulty: 'Relaxed',
    shipReturnGuaranteed: false,
    overview:
      "Spend your afternoon lounging on Negril’s powdery Seven Mile Beach before heading up to the famous West End cliffs at Rick’s Café for live reggae rhythms, cliff jumpers, and Jamaica’s finest ocean sunset.",
    included: [
      'Round trip air conditioned coastal transport',
      'Flexible timing between Seven Mile Beach and Rick’s Café',
    ],
    whatToBring: [
      'Swimwear, towel & sunglasses',
      'Evening light layer for ride back',
    ],
    itinerary: [
      {
        step: '01',
        time: '12:00 PM',
        title: 'Coastal Pickup to Negril',
        description: 'Scenic drive west past coastal fishing towns.',
      },
      {
        step: '02',
        time: '01:30 PM',
        title: 'Seven Mile Beach Swim & Lunch',
        description: 'Unwind on calm turquoise waters and powder soft sand.',
      },
      {
        step: '03',
        time: '04:30 PM',
        title: "Rick's Café Sunset & Cliff Diving",
        description: 'Watch pro divers leap 35 feet into clear blue cove waters at sunset.',
      },
    ],
    reviews: [],
  },
  {
    id: 'catamaran-snorkelling',
    slug: 'catamaran-cruise-snorkelling',
    title: 'Catamaran Cruise & Snorkelling',
    subtitle: 'Sail across turquoise waters, snorkel vibrant coral reefs, and unwind with island music.',
    category: 'marine',
    categoryLabel: 'Beach, Reef & Dolphin',
    highlightLabel: 'Inquire for Price',
    image: '/src/assets/images/tour_catamaran_negril_1794811646098.jpg',
    pricingType: 'inquire',
    priceAdult: 0,
    priceChild: 0,
    priceNote: 'Inquire about the price · Shared or private sail',
    durationHours: 4.5,
    durationLabel: '4.5 hrs',
    ports: ['montego-bay', 'negril', 'ocho-rios'],
    primaryPortLabel: 'Montego Bay · Negril · Ocho Rios',
    maxGroupSize: 20,
    difficulty: 'Relaxed',
    shipReturnGuaranteed: true,
    overview:
      'Step aboard a spacious sailing catamaran with open bar, tropical fruit, sanitized snorkel gear, and upbeat island music as you cruise over crystal Caribbean reefs.',
    included: [
      'Round trip transport to boarding pier',
      'Snorkel gear & onboard beverages',
    ],
    whatToBring: ['Swimwear, sunglasses & reef safe sunscreen'],
    itinerary: [
      {
        step: '01',
        time: '01:00 PM',
        title: 'Pier Boarding & Sail',
        description: 'Set sail along the North or West Coast reef line.',
      },
      {
        step: '02',
        time: '02:15 PM',
        title: 'Reef Snorkel & Sunset Cruise',
        description: 'Dive in with tropical fish before enjoying music back to dock.',
      },
    ],
    reviews: [],
  },
  {
    id: 'jamwest-motorsports',
    slug: 'jamwest-motorsports-adventure',
    title: 'Jamwest Motorsports (Go Karting & More)',
    subtitle: 'High speed go kart racing, ATV trails, and adventure park thrills near Negril.',
    category: 'thrill',
    categoryLabel: 'ATV, Jet Car & Thrill',
    highlightLabel: 'Inquire for Price',
    image: '/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.53.48_PM_a5e0b9cf.jpeg',
    imagePosition: 'object-center',
    pricingType: 'inquire',
    priceAdult: 0,
    priceChild: 0,
    priceNote: 'Inquire about the price · Go Karting, Zipline & Safari',
    durationHours: 4.5,
    durationLabel: '4.5 hrs',
    ports: ['negril', 'montego-bay'],
    primaryPortLabel: 'Negril · Montego Bay',
    maxGroupSize: 12,
    difficulty: 'Active',
    shipReturnGuaranteed: true,
    overview:
      'Compete on the Caribbean’s premier go kart circuit or stack ATV, zipline, and mineral bath experiences at Jamwest Adventure Park.',
    included: ['Round trip transport & adventure pass coordination'],
    whatToBring: ['Closed toe shoes & swimwear'],
    itinerary: [
      {
        step: '01',
        time: '09:30 AM',
        title: 'Track Arrival & Gear Check',
        description: 'Suit up with racing helmets and briefing.',
      },
      {
        step: '02',
        time: '10:15 AM',
        title: 'Go Kart Heats & Park Add ons',
        description: 'Hit the asphalt track and enjoy optional park combos.',
      },
    ],
    reviews: [],
  },
  {
    id: 'rose-hall-great-house',
    slug: 'rose-hall-great-house',
    title: 'Rose Hall Great House',
    subtitle: 'Step inside Montego Bay’s restored 18th century Georgian mansion overlooking the sea.',
    category: 'culture',
    categoryLabel: 'Bob Marley & Heritage',
    highlightLabel: 'Inquire for Price',
    image: '/assets/aistudio/image_6ae46f3a.png',
    pricingType: 'inquire',
    priceAdult: 0,
    priceChild: 0,
    priceNote: 'Inquire about the price · Day history or evening candlelit tour',
    durationHours: 2.5,
    durationLabel: '2.5 hrs',
    ports: ['montego-bay', 'falmouth'],
    primaryPortLabel: 'Montego Bay · Falmouth',
    maxGroupSize: 14,
    difficulty: 'Relaxed',
    shipReturnGuaranteed: true,
    overview:
      'Explore manicured seaside lawns, period antiques, and the storied legends of Annie Palmer at Montego Bay’s iconic Rose Hall Great House, available as a daytime history walk or spine tingling evening tour.',
    included: ['Round trip resort or port transfer & tour coordination'],
    whatToBring: ['Comfortable walking shoes & camera'],
    itinerary: [
      {
        step: '01',
        time: 'Flexible',
        title: 'Great House Guided Tour',
        description: 'Tour the grand ballroom, veranda, and historic dungeon.',
      },
    ],
    reviews: [],
  },
  {
    id: 'jamaica-nightlife',
    slug: 'jamaica-nightlife-experience',
    title: 'Jamaica Nightlife & VIP Transfers',
    subtitle: 'Safe, round trip late night transportation to Montego Bay Hip Strip, Pier 1, and live music spots.',
    category: 'nightlife',
    categoryLabel: 'Lagoon & Nightlife',
    highlightLabel: 'Inquire for Price',
    image: '/src/assets/images/tour_jamaica_nightlife_1794812835195.jpg',
    pricingType: 'inquire',
    priceAdult: 0,
    priceChild: 0,
    priceNote: 'Inquire about the price · Dedicated wait and return driver',
    durationHours: 4,
    durationLabel: 'Evening / Flexible',
    ports: ['montego-bay', 'ocho-rios', 'negril'],
    primaryPortLabel: 'Montego Bay · Ocho Rios · Negril',
    maxGroupSize: 12,
    difficulty: 'Relaxed',
    shipReturnGuaranteed: false,
    overview:
      'Experience authentic Jamaican reggae nights, beachfront lounges, Pier 1 Fridays, or local street food stops with a dedicated Prezzitours driver waiting for you until you are ready to head back to your hotel.',
    included: [
      'Private door to door evening transportation',
      'Dedicated standby driver, no waiting for taxis late at night',
    ],
    whatToBring: ['Smart casual evening wear & ID'],
    itinerary: [
      {
        step: '01',
        time: '09:00 PM',
        title: 'Hotel Lobby Pickup',
        description: 'Start your evening at your chosen lounge, beach club, or Hip Strip venue.',
      },
      {
        step: '02',
        time: '01:00 AM',
        title: 'Direct Safe Return',
        description: 'Your driver takes your group straight back inside your resort gate.',
      },
    ],
    reviews: [],
  },
];

export function getTourReviewSummary(tour: Tour): {
  average: number | null;
  count: number;
} {
  const count = tour.reviewCount ?? tour.reviews.length;
  if (count <= 0) {
    return { average: null, count: 0 };
  }
  const average =
    tour.rating ??
    (tour.reviews.length > 0
      ? tour.reviews.reduce((sum, item) => sum + item.rating, 0) / tour.reviews.length
      : null);
  return { average, count };
}

export function getOverallReviewSummary(tours: Tour[]): {
  average: number | null;
  count: number;
} {
  let totalCount = 0;
  let weightedSum = 0;

  for (const tour of tours) {
    const { average, count } = getTourReviewSummary(tour);
    if (count > 0 && average !== null) {
      totalCount += count;
      weightedSum += average * count;
    }
  }

  return totalCount > 0
    ? { average: weightedSum / totalCount, count: totalCount }
    : { average: null, count: 0 };
}

export const PORT_HUBS: PortHub[] = [
  {
    id: 'montego-bay',
    name: 'Montego Bay',
    region: 'St. James Parish · Prezzitours HQ',
    terminalName: 'Montego Bay Cruise Terminal, MBJ Airport & Resort Corridor',
    pickupWindow: 'Exact lobby or pier pickup confirmed via WhatsApp',
    meetingPoint: 'Main Resort Porte Cochère or Cruise Terminal Gate B',
    highlights: [
      'Prezzitours home base, fastest dispatch across Rose Hall & Hip Strip',
      'Easy access to Bamboo Rafting, Bird Sanctuary & Luminous Lagoon',
      'Private transfers to Negril, Ocho Rios & Kingston',
    ],
    transferTimes: [
      { destination: 'Bird Sanctuary (Anchovy)', minutes: 20 },
      { destination: 'Rose Hall Great House', minutes: 15 },
      { destination: 'Luminous Lagoon', minutes: 40 },
      { destination: 'Negril Seven Mile / Rick’s Café', minutes: 75 },
    ],
    description:
      'Our Montego Bay headquarters serves resort guests from Negril to Rose Hall as well as Montego Bay cruise arrivals and Sangster International Airport (MBJ) pickups.',
  },
  {
    id: 'ocho-rios',
    name: 'Ocho Rios',
    region: 'St. Ann Parish',
    terminalName: 'Ocho Rios Cruise Terminal & Reynold’s Pier',
    pickupWindow: '15 to 30 mins after ship clearance',
    meetingPoint: 'Independent Tour Operator Courtyard (Prezzitours Sign)',
    highlights: [
      "10 minutes from Dunn's River Falls & Mystic Mountain",
      'Direct route to Blue Hole & Dolphin Cove',
      'Gateway to 9 Miles Bob Marley in St. Ann',
    ],
    transferTimes: [
      { destination: "Dunn's River Falls", minutes: 10 },
      { destination: 'Mystic Mountain / Dolphin Cove', minutes: 8 },
      { destination: 'Blue Hole & Secret Falls', minutes: 25 },
      { destination: '9 Miles Bob Marley (St. Ann)', minutes: 65 },
    ],
    description:
      'Surrounded by lush waterfalls, Mystic Mountain, and Dolphin Cove, Ocho Rios keeps travel times short so you maximize every hour ashore.',
  },
  {
    id: 'falmouth',
    name: 'Falmouth Port',
    region: 'Trelawny Parish',
    terminalName: 'Historic Falmouth Cruise Port',
    pickupWindow: '20 mins after gangway opens',
    meetingPoint: 'Independent Tours Pavilion inside port gates',
    highlights: [
      '15 minutes from Martha Brae Bamboo Rafting',
      'Home to the evening Luminous Lagoon',
      'Central access to both Montego Bay & Ocho Rios excursions',
    ],
    transferTimes: [
      { destination: 'Martha Brae Bamboo Rafting', minutes: 15 },
      { destination: 'Luminous Lagoon', minutes: 10 },
      { destination: "Dunn's River Falls", minutes: 55 },
      { destination: 'Montego Bay Resorts', minutes: 35 },
    ],
    description:
      'Positioned between Montego Bay and Ocho Rios, Falmouth is ideal for bamboo rafting, ATV trails, or combining Dunn’s River with Blue Hole.',
  },
  {
    id: 'negril',
    name: 'Negril Seven Mile',
    region: 'Westmoreland Parish',
    terminalName: 'Seven Mile Beach & West End Cliff Resorts',
    pickupWindow: 'Confirmed lobby pickup via WhatsApp (+1 876-216-5284)',
    meetingPoint: 'Your Resort Front Lobby or Beachfront Dock',
    highlights: [
      "Minutes from Rick's Café cliff diving & Seven Mile Beach",
      'Quick drive to Jamwest Motorsports Go Karting',
      'Catamaran reef sails & Jet Car sessions',
    ],
    transferTimes: [
      { destination: "Rick's Café West End", minutes: 12 },
      { destination: 'Jamwest Motorsports', minutes: 20 },
      { destination: 'Montego Bay (MBJ)', minutes: 75 },
    ],
    description:
      'Famous for seven miles of white sand, calm turquoise reefs, Jamwest adventure tracks, and golden sunsets at Rick’s Café.',
  },
];

export const CHARTER_TIERS: CharterTier[] = [
  {
    id: 'custom-combo',
    name: 'Build Any Excursion Combo',
    vehicleType: 'Private Transportation + Custom Activity Mix',
    capacityLabel: 'Any Group Size',
    maxPassengers: 16,
    baseRate: 0,
    durationLabel: 'Flexible Full Day',
    features: [
      "Pair any 2+ activities (e.g., Dunn's River + Blue Hole, ATV + Bamboo Rafting)",
      'Save on bundled round trip private transportation',
      'Instant WhatsApp quote from Prezzitours (+1 876-216-5284)',
    ],
  },
  {
    id: 'sprinter-vip',
    name: 'Private Island Van & Driver Guide',
    vehicleType: 'Air Conditioned Private Vehicle',
    capacityLabel: '1 to 12 Guests',
    maxPassengers: 12,
    baseRate: 0,
    durationLabel: 'Custom Hours',
    features: [
      'Direct pickup at Montego Bay, Ocho Rios, Falmouth, or Negril',
      'Guaranteed timely cruise ship return buffer',
      'Add local food stops, shopping, or nightlife wait and return',
    ],
  },
  {
    id: 'private-catamaran',
    name: 'Private Group Catamaran & Reef Sail',
    vehicleType: 'Dedicated Crew + Open Bar + Snorkelling',
    capacityLabel: 'Up to 20 Guests',
    maxPassengers: 20,
    baseRate: 0,
    durationLabel: 'Half or Full Day',
    features: [
      'Private coastal sail off Montego Bay, Ocho Rios, or Negril',
      'Sanitized snorkel gear, island music & drinks onboard',
      'Custom celebration & birthday options available',
    ],
  },
];

export const COMBO_ACTIVITY_OPTIONS = TOURS.map((t) => t.title);

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-pickup-locations',
    category: 'pickups',
    categoryLabel: 'Pickups & Ports',
    question: 'Where do pickups take place for cruise ships, hotels, and villas?',
    answer:
      'We pick up directly at Montego Bay (including MBJ Airport and all Rose Hall/Hip Strip resorts), Ocho Rios Cruise Terminal & Reynold’s Pier, Historic Falmouth Cruise Port, and Negril Seven Mile Beach resorts. Your driver meets you at the main resort lobby or the Independent Tour Operator Pavilion inside port gates, exact pickup time and driver details are confirmed via WhatsApp (1876-216-5284).',
  },
  {
    id: 'faq-ship-return',
    category: 'pickups',
    categoryLabel: 'Pickups & Ports',
    question: 'Do cruise port excursions guarantee on time return to the ship?',
    answer:
      'Yes. All daytime port excursions, including Dunn’s River Falls, ATV Off Road, Bamboo River Rafting, Blue Hole, Dolphin Cove, and 9 Miles, schedule departure 15 to 30 minutes after ship clearance and build a safe return buffer before your vessel’s all aboard call. Evening tours such as Mystic Luminous Lagoon and full day Kingston trips are best suited for resort guests or overnight port stays.',
  },
  {
    id: 'faq-fixed-vs-inquire',
    category: 'payments',
    categoryLabel: 'Payments & Pricing',
    question: 'How do fixed-rate excursions differ from "Inquire About Price" activities?',
    answer:
      'Published fixed rate excursions include Dunn’s River Falls ($100 per adult with entry fee & transport; children 4 to 12 pay $17 entry fee), ATV ($150 pp), Bamboo River Rafting ($100 pp), Blue Hole ($100 pp), Bird Sanctuary ($100 pp; kids under 5 free), and Mystic Luminous Lagoon ($75 pp). Inquiry only activities, such as Jet Car, Horseback Riding, Mystic Mountain, Dolphin Cove, Rick’s Café, Catamaran Cruise, Bob Marley 9 Miles & Museum, Jamwest, Rose Hall, and Nightlife, are quoted transparently based on your pickup zone, group size, and activity tier.',
  },
  {
    id: 'faq-payment-process',
    category: 'payments',
    categoryLabel: 'Payments & Pricing',
    question: 'How do payments work, and does the Combo Calculator include inquiry items?',
    answer:
      'When you build a combo in Combos & Charters, the Estimated Combo Bill calculates published fixed price activities automatically and clearly lists any selected inquiry only activities separately as excluded from the estimated total. After submitting your booking or combo request, our Montego Bay dispatch team sends your finalized quote and payment/deposit confirmation directly on WhatsApp.',
  },
  {
    id: 'faq-child-policies',
    category: 'policies',
    categoryLabel: 'Activity Policies',
    question: 'What are the child rates and age policies across activities?',
    answer:
      'At Dunn’s River Falls, children ages 4 to 12 pay only the USD $17 park entry fee when accompanying adults. On the Bird Sanctuary Adventure Tour, children under 5 years old enter completely free. For ATV, Jet Car, Horseback Riding, and Dolphin Cove, minimum age or height guidelines apply for safety, let us know your kids’ ages when inquiring so we match the best options.',
  },
  {
    id: 'faq-custom-combos-changes',
    category: 'policies',
    categoryLabel: 'Activity Policies',
    question: 'Can we combine multiple excursions or adjust plans for weather or ship delays?',
    answer:
      'Yes, you can pair any two or more activities (for example, Dunn’s River + Blue Hole, ATV + Bamboo Rafting, or Jet Car + Rick’s Café) in a single private ride to save on bundled transportation. If your cruise ship itinerary shifts or tropical weather affects an outdoor activity, message 1876-216-5284 on WhatsApp as early as possible and we will reschedule or adjust stops cleanly.',
  },
];

export const PRO_TRAVELER_TIPS: RegionTravelTips[] = [
  {
    portId: 'ocho-rios',
    title: 'Ocho Rios Waterfall & Highland Tips',
    shortLabel: 'Ocho Rios',
    regionTag: 'St. Ann Parish · Waterfalls, Blue Hole & 9 Miles',
    summary:
      'Home to Jamaica’s signature wet and dry climbs, Dunn’s River Falls, Blue Hole, Mystic Mountain, Dolphin Cove, and mountain drives to 9 Miles.',
    packingEssentials: [
      'Closed toe rubber grip water shoes are a must for Dunn’s River Falls wet limestone steps and Blue Hole river rocks.',
      'Bring a dry change of clothes and a quick dry towel if pairing Dunn’s River Falls with Mystic Mountain Bobsled or 9 Miles.',
      'Pack a waterproof phone pouch with neck lanyard plus biodegradable sunscreen (required at Dolphin Cove; remove jewelry before swimming).',
      'Carry a light outer layer for 9 Miles Bob Marley tours, the St. Ann mountains sit noticeably cooler than the bayfront.',
    ],
    timingAndPortAdvice: [
      'Step off the cruise ship within 15 to 30 minutes of clearance to climb Dunn’s River Falls ahead of large afternoon coach crowds.',
      'Combining Dunn’s River Falls + Blue Hole takes ~5.5 hours; Prezzitours keeps a safe return buffer before all aboard call.',
      'Ocho Rios Cruise Terminal and Reynold’s Pier sit just 8 to 10 minutes from Dunn’s River, Mystic Mountain, and Dolphin Cove.',
    ],
    excursionNotes: [
      {
        tourId: 'dunns-river-falls',
        title: "Dunn's River Falls",
        tip: 'Use park lockers or leave dry bags securely locked in your Prezzitours vehicle during the 600-foot cascade climb.',
      },
      {
        tourId: 'blue-hole-secret-falls',
        title: 'Blue Hole & Secret Falls',
        tip: 'Natural mineral pools run refreshing and deep, secure water shoes help on muddy hillside paths between upper and lower falls.',
      },
      {
        tourId: 'nine-miles-bob-marley',
        title: '9 Miles Bob Marley (St. Ann)',
        tip: 'Expect winding scenic mountain roads (~65 mins each way); comfortable sneakers are best for the homestead rock walk.',
      },
    ],
  },
  {
    portId: 'falmouth',
    title: 'Falmouth Port, River & City Tour Tips',
    shortLabel: 'Falmouth Port',
    regionTag: 'Trelawny Parish · Historic Streets, Rafting & Lagoon',
    summary:
      'Step from Historic Falmouth Cruise Port straight into Georgian stone streets, tranquil Martha Brae bamboo rafting, or glowing evening waters.',
    packingEssentials: [
      'Breathable cotton clothes, wide brim hat, and comfortable walking sneakers for Falmouth’s sunlit Georgian courthouse & market squares.',
      'Wear swimwear under light shorts or a sundress for Martha Brae Bamboo Rafting, most guests dip their feet or swim mid drift.',
      'Pack light bug spray and a dry towel for evening Luminous Lagoon boat tours, though wait to apply heavy spray until after swimming.',
      'Keep small USD bills ($5, $10) handy for artisan crafts, fresh jelly coconuts, or optional riverbank limestone massages.',
    ],
    timingAndPortAdvice: [
      'Martha Brae Bamboo Rafting sits only 15 minutes inland, easy to pair with a morning Falmouth heritage stroll even on tighter port calls.',
      'Mystic Luminous Lagoon operates after sunset (6:00 PM pickup), making it ideal for resort guests rather than daytime cruise stops.',
      'Falmouth sits centrally between Montego Bay (35 mins) and Ocho Rios (55 mins), making East or West combos effortless.',
    ],
    excursionNotes: [
      {
        tourId: 'bamboo-river-rafting',
        title: 'Bamboo River Rafting',
        tip: 'Afternoon sun filters gently through the bamboo canopy, bring polarized sunglasses and let your captain know if you want a swim stop.',
      },
      {
        tourId: 'mystic-luminous-lagoon',
        title: 'Mystic Luminous Lagoon',
        tip: 'Microscopic bioluminescence glows brightest when you splash lightly without heavy lotions on your skin.',
      },
    ],
  },
  {
    portId: 'montego-bay',
    title: 'Montego Bay Resort, Heritage & Nightlife Tips',
    shortLabel: 'Montego Bay',
    regionTag: 'St. James Parish · Prezzitours HQ, Rose Hall & Hip Strip',
    summary:
      'Our home dispatch hub connecting Rose Hall resorts, MBJ Airport, rugged ATV trails, hummingbird gardens, and Hip Strip evenings.',
    packingEssentials: [
      'Wear closed toe sneakers and older clothes you do not mind getting dusty or muddy on ATV Off Road Adventure trails.',
      'Skip strong perfumes before visiting the Bird Sanctuary, Doctor Birds perch best on quiet, calm hands holding nectar feeders.',
      'Pack smart casual evening wear and photo ID for Hip Strip lounges, Pier 1 Fridays, or candlelit Rose Hall night tours.',
      'Carry a compact crossbody bag for historic estate walks and coastal craft stops.',
    ],
    timingAndPortAdvice: [
      'Montego Bay Cruise Gate B dispatches within 15 minutes of Rose Hall resorts and 20 minutes of Anchovy Bird Sanctuary.',
      'For Hip Strip or Pier 1 nightlife, Prezzitours provides a dedicated standby driver waiting through your return inside your resort gate.',
      'Traveling east to Ocho Rios or west to Negril takes ~75 to 90 minutes each way, start by 8:30 AM for stress free full day combos.',
    ],
    excursionNotes: [
      {
        tourId: 'atv-adventure',
        title: 'ATV Off Road Adventure',
        tip: 'Sunglasses or a bandana keep red dirt trail dust out of your eyes on dry season afternoon rides.',
      },
      {
        tourId: 'rose-hall-great-house',
        title: 'Rose Hall Great House',
        tip: 'Choose a daytime tour for sunlit sea veranda photography, or book the evening tour for candlelit Annie Palmer storytelling.',
      },
      {
        tourId: 'bird-sanctuary-adventure',
        title: 'Bird Sanctuary Adventure Tour',
        tip: 'Set phone cameras to silent shutter so hummingbirds stay perched on your fingertip, kids under 5 enter free.',
      },
    ],
  },
  {
    portId: 'negril',
    title: 'Negril Beach, Cliffs & Motorsports Tips',
    shortLabel: 'Negril Seven Mile',
    regionTag: 'Westmoreland Parish · Seven Mile Beach & West End Cliffs',
    summary:
      'Laid back white sand beaches, coral reef catamaran sails, West End cliff jumping at Rick’s Café, and high speed Jamwest go karts.',
    packingEssentials: [
      'Reef safe sunscreen, polarized sunglasses, and a light cover up are essential along exposed white sand on Seven Mile Beach.',
      'Water shoes and secure fit swimwear help if stepping down West End coral rock stairs or cliff jumping at Rick’s Café.',
      'Closed toe sneakers are mandatory for Jamwest Motorsports Go Kart heats and off road circuits.',
      'Bring a light evening wrap, sunset sea breezes cool down noticeably on the cliff deck and ride home.',
    ],
    timingAndPortAdvice: [
      'Arrive at Rick’s Café at least 45 to 60 minutes before sunset to claim a clear oceanfront rail spot as live reggae builds.',
      'From Montego Bay, allow ~75 minutes each way along the coastal road, Negril trips fit hotel stays best, or full day early charters.',
      'Always check with on duty cliff lifeguards before attempting any jump platform at Rick’s Café.',
    ],
    excursionNotes: [
      {
        tourId: 'ricks-cafe-seven-mile',
        title: "Rick's Café & Seven Mile Beach",
        tip: 'Enjoy calm Seven Mile swimming early afternoon before heading 12 minutes south to the West End cliffs for sunset.',
      },
      {
        tourId: 'catamaran-snorkelling',
        title: 'Catamaran Cruise & Snorkelling',
        tip: 'Pack motion bands if sensitive to gentle swells, plus a dry bag for phones during reef snorkel stops.',
      },
      {
        tourId: 'jamwest-motorsports',
        title: 'Jamwest Motorsports (Go Karting & More)',
        tip: 'No open toe flip flops are allowed on the asphalt kart track, wear laced athletic sneakers.',
      },
    ],
  },
  {
    portId: 'all',
    title: 'Islandwide Jamaica Pro Traveler Checklist',
    shortLabel: 'All Jamaica',
    regionTag: 'Montego Bay · Ocho Rios · Falmouth · Negril',
    summary:
      'Select a specific departure port or resort zone to load hyper local packing & timing advice, or start with these islandwide essentials.',
    packingEssentials: [
      'Pack rubber grip water shoes (falls & caves) AND closed toe sneakers (ATV, Jamwest Go Karting, historic walks).',
      'Carry small denomination USD bills ($1, $5, $10, $20) for park tips, roadside fruit stops, and local craft markets.',
      'Bring reef safe sunscreen, waterproof phone protection, and a quick dry towel for beach and river excursions.',
    ],
    timingAndPortAdvice: [
      'Save Prezzitours WhatsApp (+1 876-216-5284) offline so your driver and dispatch team are one tap away at any terminal gate.',
      'Pair two nearby attractions on the same corridor (like Dunn’s River + Blue Hole or Seven Mile + Rick’s Café) to cut highway drive time.',
      'Always confirm your ship’s local Jamaica time vs. shipboard clock before scheduling cruise pickups.',
    ],
    excursionNotes: [
      {
        tourId: 'dunns-river-falls',
        title: "Dunn's River Falls",
        tip: 'Select Ocho Rios or Falmouth in the port filter to view waterfall gear & early arrival tips.',
      },
      {
        tourId: 'bamboo-river-rafting',
        title: 'Bamboo River Rafting',
        tip: 'Select Falmouth Port or Montego Bay for river village and historic town preparation tips.',
      },
    ],
  },
];
