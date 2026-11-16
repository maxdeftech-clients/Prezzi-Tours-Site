import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  FileImage,
  Film,
  Images,
  Lightbulb,
  MapPin,
  MessageCircle,
  Moon,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useCurrency } from './context/CurrencyContext';
import { FaqSection } from './components/FaqSection';
import { HeroMarketingVideo } from './components/HeroMarketingVideo';
import { HeroWeatherWidget } from './components/HeroWeatherWidget';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { TourCard } from './components/TourCard';
import {
  BRAND_LOGO_PATH,
  CATEGORY_FILTERS,
  getOverallReviewSummary,
  PORT_OPTIONS,
  POSTER_IMAGE_PATH,
  TOURS,
  WHATSAPP_NUMBER_DISPLAY,
  WHATSAPP_NUMBER_E164,
} from './data/toursData';
import {
  BookingRecord,
  CategoryId,
  CharterInquiry,
  PolicySectionId,
  PortId,
  ScreenView,
  Tour,
} from './types/tours';

const BOOKINGS_STORAGE_KEY = 'prezzi_tours_bookings_v2';
const CHARTERS_STORAGE_KEY = 'prezzi_tours_charters_v2';

const BookingsScreen = React.lazy(() =>
  import('./components/BookingsScreen').then(({ BookingsScreen }) => ({
    default: BookingsScreen,
  }))
);
const CheckoutDrawer = React.lazy(() =>
  import('./components/CheckoutDrawer').then(({ CheckoutDrawer }) => ({
    default: CheckoutDrawer,
  }))
);
const ConciergeModal = React.lazy(() =>
  import('./components/ConciergeModal').then(({ ConciergeModal }) => ({
    default: ConciergeModal,
  }))
);
const ExcursionDetailScreen = React.lazy(() =>
  import('./components/ExcursionDetailScreen').then(({ ExcursionDetailScreen }) => ({
    default: ExcursionDetailScreen,
  }))
);
const JamaicaPickupMap = React.lazy(() =>
  import('./components/JamaicaPickupMap').then(({ JamaicaPickupMap }) => ({
    default: JamaicaPickupMap,
  }))
);
const ImageLightboxModal = React.lazy(() =>
  import('./components/ImageLightboxModal').then(({ ImageLightboxModal }) => ({
    default: ImageLightboxModal,
  }))
);
const PoliciesScreen = React.lazy(() =>
  import('./components/PoliciesScreen').then(({ PoliciesScreen }) => ({
    default: PoliciesScreen,
  }))
);
const PortsHubScreen = React.lazy(() =>
  import('./components/PortsHubScreen').then(({ PortsHubScreen }) => ({
    default: PortsHubScreen,
  }))
);
const PrivateChartersScreen = React.lazy(() =>
  import('./components/PrivateChartersScreen').then(({ PrivateChartersScreen }) => ({
    default: PrivateChartersScreen,
  }))
);
const ProTravelerTipsDrawer = React.lazy(() =>
  import('./components/ProTravelerTipsDrawer').then(({ ProTravelerTipsDrawer }) => ({
    default: ProTravelerTipsDrawer,
  }))
);

export default function App() {
  const { currency, toggleCurrency, formatPrice, exchangeRate } = useCurrency();
  const [activeScreen, setActiveScreen] = useState<ScreenView>('home');
  const [selectedTour, setSelectedTour] = useState<Tour | null>(null);
  const [posterOpen, setPosterOpen] = useState(false);
  const [heroMediaMode, setHeroMediaMode] = useState<'video' | 'mosaic'>('video');
  const [fullImageTour, setFullImageTour] = useState<Tour | null>(null);
  const [activePolicySection, setActivePolicySection] = useState<PolicySectionId>('refund');

  // Discovery filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [selectedPort, setSelectedPort] = useState<PortId>('all');
  const [mapRegion, setMapRegion] = useState<Exclude<PortId, 'all'>>('montego-bay');
  const [selectedDate, setSelectedDate] = useState('2026-12-18');
  const [sortBy, setSortBy] = useState<'popular' | 'price-low' | 'duration-short'>('popular');

  // Checkout & Concierge states
  const [checkoutSelection, setCheckoutSelection] = useState<{
    tour: Tour;
    date: string;
    pickupHub: string;
    adults: number;
    children: number;
    underFiveCount?: number;
    totalPrice: number;
  } | null>(null);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [conciergeTourPrefill, setConciergeTourPrefill] = useState<string | undefined>();
  const [tipsDrawerOpen, setTipsDrawerOpen] = useState(false);

  // Persistent Bookings
  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(BOOKINGS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [charters, setCharters] = useState<CharterInquiry[]>(() => {
    try {
      const saved = localStorage.getItem(CHARTERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // ignore storage errors
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(CHARTERS_STORAGE_KEY, JSON.stringify(charters));
    } catch {
      // ignore storage errors
    }
  }, [charters]);

  const filteredTours = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = TOURS.filter((tour) => {
      const matchesCategory =
        selectedCategory === 'all' || tour.category === selectedCategory;
      const matchesPort =
        selectedPort === 'all' ||
        tour.ports.includes(selectedPort as Exclude<PortId, 'all'>);
      const matchesQuery =
        !q ||
        tour.title.toLowerCase().includes(q) ||
        tour.subtitle.toLowerCase().includes(q) ||
        tour.primaryPortLabel.toLowerCase().includes(q);
      return matchesCategory && matchesPort && matchesQuery;
    });

    if (sortBy === 'price-low') {
      return [...list].sort((a, b) => {
        const pa = a.pricingType === 'fixed' ? a.priceAdult : 9999;
        const pb = b.pricingType === 'fixed' ? b.priceAdult : 9999;
        return pa - pb;
      });
    }
    if (sortBy === 'duration-short') {
      return [...list].sort((a, b) => a.durationHours - b.durationHours);
    }
    return [...list];
  }, [searchQuery, selectedCategory, selectedPort, sortBy]);

  const overallReviews = useMemo(() => getOverallReviewSummary(TOURS), []);

  const handleOpenTourDetail = (tour: Tour) => {
    setSelectedTour(tour);
    setActiveScreen('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickBook = (tour: Tour) => {
    const portLabel =
      selectedPort !== 'all' && tour.ports.includes(selectedPort)
        ? PORT_OPTIONS.find((p) => p.id === selectedPort)?.label || tour.primaryPortLabel
        : PORT_OPTIONS.find((p) => p.id === tour.ports[0])?.label || tour.primaryPortLabel;

    setCheckoutSelection({
      tour,
      date: selectedDate,
      pickupHub: portLabel,
      adults: 2,
      children: 0,
      underFiveCount: 0,
      totalPrice: tour.pricingType === 'fixed' ? tour.priceAdult * 2 : 0,
    });
  };

  const handleNavigate = (screen: ScreenView) => {
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPolicy = (section: PolicySectionId) => {
    setActivePolicySection(section);
    setActiveScreen('policies');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPortTours = (portId: Exclude<PortId, 'all'>) => {
    setSelectedPort(portId);
    setSelectedCategory('all');
    setActiveScreen('excursions');
    setTimeout(() => {
      document.getElementById('excursions-grid')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <div className="island-site-canvas min-h-screen flex flex-col text-[#263e34]">
      <Navbar
        activeScreen={activeScreen}
        bookingCount={bookings.length + charters.length}
        onNavigate={handleNavigate}
        onOpenConcierge={() => {
          setConciergeTourPrefill(undefined);
          setConciergeOpen(true);
        }}
      />

      <main id="main-content" className="flex-1">
        {activeScreen === 'home' && (
          <LandingPage
            onNavigate={handleNavigate}
            onSelectTour={handleOpenTourDetail}
            onSelectPort={handleSelectPortTours}
            onOpenPolicy={handleOpenPolicy}
            onOpenConcierge={() => {
              setConciergeTourPrefill(undefined);
              setConciergeOpen(true);
            }}
          />
        )}
        {activeScreen === 'excursions' && (
          <>
            {/* Hero Section — Balanced 2-column split */}
            <section className="max-w-[1280px] mx-auto px-4 md:px-8 pt-8 pb-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                {/* Left Hero Copy */}
                <div className="lg:col-span-6 flex flex-col justify-center py-2 lg:pr-4 space-y-5">
                  <div className="flex items-center gap-3">
                    <img
                      src={BRAND_LOGO_PATH}
                      alt="Prezzi Tours emblem"
                      className="h-11 w-auto object-contain shrink-0"
                    />
                    <span className="text-sm font-bold text-[#496344]">
                      Your Journey, Our Priority! · Montego Bay & Islandwide
                    </span>
                  </div>

                  <h1 className="text-4xl md:text-5xl font-extrabold text-[#263e34] tracking-[-0.03em] leading-[1.12]">
                    Discover the Best of Jamaica with Prezzitours
                  </h1>

                  <p className="text-base md:text-lg text-[#596951] leading-relaxed max-w-xl">
                    Relax, enjoy, we’ll take you there. Explore Dunn’s River Falls, ATV trails,
                    Bamboo River Rafting, Blue Hole, Jet Cars, Dolphin Cove, Bob Marley 9 Miles,
                    and custom island combos.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        document
                          .getElementById('excursions-grid')
                          ?.scrollIntoView({ behavior: 'smooth' })
                      }
                      className="px-6 py-3 text-sm font-bold text-white bg-[#496344] hover:bg-[#3d5638] rounded-lg transition-colors shadow-emerald-low inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#496344] focus-visible:ring-offset-2"
                    >
                      <span>Browse All {TOURS.length} Activities</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavigate('charters')}
                      className="px-5 py-3 text-sm font-bold text-[#263e34] bg-[#e6c76d] hover:bg-[#d8bd76] rounded-lg transition-colors cursor-pointer"
                    >
                      Build a Custom Combo
                    </button>

                    <button
                      type="button"
                      onClick={() => setPosterOpen(true)}
                      className="px-4 py-3 text-sm font-semibold text-[#496344] bg-white hover:bg-[#e7eddc] border border-[#496344]/20 rounded-lg transition-colors inline-flex items-center gap-2 cursor-pointer"
                    >
                      <FileImage className="w-4 h-4" />
                      <span>View Flyer</span>
                    </button>
                  </div>

                  {/* Hero Currency Switcher */}
                  <div className="pt-1 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={toggleCurrency}
                      aria-label={`Switch display currency to ${
                        currency === 'USD' ? 'Jamaican Dollars (JMD)' : 'US Dollars (USD)'
                      }`}
                      aria-pressed={currency === 'JMD'}
                      className="px-3.5 py-2 text-xs font-bold rounded-lg border border-[#496344]/20 bg-white hover:bg-[#e7eddc] text-[#263e34] inline-flex items-center gap-2 transition-colors shadow-emerald-low cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#496344]"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5 text-[#496344]" />
                      <span>Currency:</span>
                      <span
                        className={currency === 'USD' ? 'text-[#496344]' : 'text-[#76816f]'}
                      >
                        USD ($)
                      </span>
                      <span className="text-[#929b88]" aria-hidden="true">
                        /
                      </span>
                      <span
                        className={currency === 'JMD' ? 'text-[#496344]' : 'text-[#76816f]'}
                      >
                        JMD (J$)
                      </span>
                    </button>
                    <span className="text-xs text-[#647067] tabular-nums">
                      {currency === 'JMD'
                        ? `JMD estimate (1 USD ≈ J$${exchangeRate})`
                        : 'Switch between USD & JMD rates'}
                    </span>
                  </div>

                  {/* Quiet Trust Line (Unboxed) */}
                  <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#647067]">
                    {overallReviews.count > 0 && overallReviews.average !== null && (
                      <>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#263e34] tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-[#e6c76d] text-[#e6c76d]" />
                          {overallReviews.average.toFixed(1)} / 5.0 ({overallReviews.count}{' '}
                          {overallReviews.count === 1 ? 'Review' : 'Reviews'})
                        </span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <a
                      href={`https://wa.me/${WHATSAPP_NUMBER_E164}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono font-semibold text-[#496344] hover:underline"
                    >
                      WhatsApp: {WHATSAPP_NUMBER_DISPLAY}
                    </a>
                    <span aria-hidden="true">·</span>
                    <span>Montego Bay · Ocho Rios · Falmouth · Negril</span>
                  </div>
                </div>

                {/* Right Hero Showcase: Animated WebM Marketing Reel or Photo Mosaic */}
                <div className="lg:col-span-6 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      role="tablist"
                      aria-label="Hero showcase view"
                      className="inline-flex items-center gap-1 p-1 bg-[#eef1e7] rounded-xl"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={heroMediaMode === 'video'}
                        onClick={() => setHeroMediaMode('video')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          heroMediaMode === 'video'
                            ? 'bg-white text-[#263e34] shadow-emerald-low'
                            : 'text-[#647067] hover:text-[#263e34]'
                        }`}
                      >
                        <Film className="w-3.5 h-3.5 text-[#496344]" />
                        <span>Jamaica Reel (WebM)</span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={heroMediaMode === 'mosaic'}
                        onClick={() => setHeroMediaMode('mosaic')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          heroMediaMode === 'mosaic'
                            ? 'bg-white text-[#263e34] shadow-emerald-low'
                            : 'text-[#647067] hover:text-[#263e34]'
                        }`}
                      >
                        <Images className="w-3.5 h-3.5 text-[#7c9870]" />
                        <span>Photo Mosaic</span>
                      </button>
                    </div>
                    <span className="text-xs text-[#647067] hidden sm:inline">
                      All 19 excursion views
                    </span>
                  </div>

                  {heroMediaMode === 'video' ? (
                    <HeroMarketingVideo onSelectTour={handleOpenTourDetail} />
                  ) : (
                    <div className="grid grid-cols-2 gap-3 min-h-[320px] lg:min-h-[420px] flex-1">
                      <div
                        onClick={() => handleOpenTourDetail(TOURS[0])}
                        className="relative rounded-2xl overflow-hidden shadow-emerald-mid border border-[#496344]/10 cursor-pointer group"
                      >
                        <img
                          src="/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.41.09_PM_6b4192a8.jpeg"
                          alt="Prezzitours guests at Dunn's River Falls"
                          className="w-full h-full object-cover object-[50%_20%] group-hover:scale-[1.03] transition-transform duration-300"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/30 to-transparent text-white">
                          <span className="text-[11px] font-bold text-[#e6c76d] block tabular-nums">
                            {formatPrice(100, { includeCode: true })} Adult
                          </span>
                          <span className="text-sm font-bold">Dunn’s River Falls</span>
                        </div>
                      </div>

                      <div className="grid grid-rows-2 gap-3">
                        <div
                          onClick={() => handleOpenTourDetail(TOURS[6])}
                          className="relative rounded-2xl overflow-hidden shadow-emerald-low border border-[#496344]/10 cursor-pointer group"
                        >
                          <img
                            src="/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.51.51_PM_407fb346.jpeg"
                            alt="Aqua Jet Car ocean experience in Jamaica"
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          />
                          <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/25 to-transparent text-white">
                            <span className="text-[11px] font-bold text-[#e6c76d] block">
                              Inquire Price
                            </span>
                            <span className="text-xs font-bold">Jet Car Experience</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div
                            onClick={() => handleOpenTourDetail(TOURS[2])}
                            className="relative rounded-2xl overflow-hidden shadow-emerald-low border border-[#496344]/10 cursor-pointer group"
                          >
                            <img
                              src="/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.54.45_PM_4af5991f.jpeg"
                              alt="Bamboo River Rafting in Jamaica"
                              className="w-full h-full object-cover object-[50%_22%] group-hover:scale-[1.03] transition-transform duration-300"
                            />
                            <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/80 to-transparent text-white">
                              <span className="text-[11px] font-bold block leading-tight tabular-nums">
                                Bamboo Rafting · {formatPrice(100)}
                              </span>
                            </div>
                          </div>

                          <div
                            onClick={() => handleOpenTourDetail(TOURS[1])}
                            className="relative rounded-2xl overflow-hidden shadow-emerald-low border border-[#496344]/10 cursor-pointer group"
                          >
                            <img
                              src="/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.53.47_PM_f3027268.jpeg"
                              alt="ATV Off Road Adventure in Jamaica"
                              className="w-full h-full object-cover object-[50%_20%] group-hover:scale-[1.03] transition-transform duration-300"
                            />
                            <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/80 to-transparent text-white">
                              <span className="text-[11px] font-bold block leading-tight tabular-nums">
                                ATV Ride · {formatPrice(150)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Regional Weather Forecast Widget inside Hero Section */}
              <HeroWeatherWidget
                selectedPort={selectedPort}
                onFilterByRegion={(regionId) => {
                  setMapRegion(regionId);
                  handleSelectPortTours(regionId);
                }}
              />

              {/* Full-width Quick Search & Port Availability Bar below Hero Split */}
              <div className="mt-6 p-4 md:p-5 rounded-2xl glass-surface border border-[#496344]/15 shadow-emerald-mid">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <div className="md:col-span-4">
                    <label
                      htmlFor="hero-search"
                      className="block text-xs font-semibold text-[#263e34] mb-1.5"
                    >
                      Search Activity or Sight
                    </label>
                    <div className="relative">
                      <Search className="w-4 h-4 text-[#496344] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="hero-search"
                        type="text"
                        placeholder="ATV, Dunn's River, Jet Car, Bob Marley, Dolphin..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#dfe3d9] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#496344]"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-3">
                    <label
                      htmlFor="hero-port"
                      className="block text-xs font-semibold text-[#263e34] mb-1.5"
                    >
                      Cruise Port or Resort Zone
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#7c9870] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        id="hero-port"
                        value={selectedPort}
                        onChange={(e) => {
                          const nextPort = e.target.value as PortId;
                          setSelectedPort(nextPort);
                          if (nextPort !== 'all') {
                            setMapRegion(nextPort);
                            setTipsDrawerOpen(true);
                          }
                        }}
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#dfe3d9] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#496344]"
                      >
                        {PORT_OPTIONS.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="md:col-span-3">
                    <label
                      htmlFor="hero-date"
                      className="block text-xs font-semibold text-[#263e34] mb-1.5"
                    >
                      Preferred Date
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-[#496344] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="hero-date"
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#dfe3d9] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#496344] tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <button
                      type="button"
                      onClick={() =>
                        document
                          .getElementById('excursions-grid')
                          ?.scrollIntoView({ behavior: 'smooth' })
                      }
                      className="w-full py-2.5 px-4 text-sm font-bold text-white bg-[#496344] hover:bg-[#3d5638] rounded-lg transition-colors cursor-pointer"
                    >
                      Find Tours
                    </button>
                  </div>
                </div>

                {/* Context-Aware Pro-Traveler Tips Trigger Strip */}
                <div className="mt-3 pt-3 border-t border-[#496344]/10 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#647067]">
                    {selectedPort === 'all'
                      ? 'Select a port or resort zone above to get tailored packing & timing tips.'
                      : `Viewing ${
                          PORT_OPTIONS.find((p) => p.id === selectedPort)?.label || selectedPort
                        } pickups — see local packing & timing advice.`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTipsDrawerOpen(true)}
                    className="px-3.5 py-1.5 text-xs font-bold text-[#344c35] bg-[#e7eddc] hover:bg-[#e4ecd9] border border-[#496344]/20 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#496344]"
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-[#e6c76d] fill-[#e6c76d]" />
                    <span>
                      Pro-Traveler Tips:{' '}
                      {selectedPort === 'all'
                        ? 'All Jamaica'
                        : PORT_OPTIONS.find((p) => p.id === selectedPort)?.label || selectedPort}
                    </span>
                  </button>
                </div>
              </div>
            </section>

            {/* Excursions Grid & Interactive Filter Chips */}
            <section
              id="excursions-grid"
              className="max-w-[1280px] mx-auto px-4 md:px-8 py-10 space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-[#263e34] tracking-tight">
                    Jamaica Excursions & Activities
                  </h2>
                  <p className="text-sm text-[#647067] mt-1 tabular-nums">
                    Showing {filteredTours.length} of {TOURS.length} activities · Book fixed rates
                    or inquire for custom group pricing
                  </p>
                </div>

                {/* Sort Select */}
                <div className="flex items-center gap-2 self-start md:self-auto">
                  <SlidersHorizontal className="w-4 h-4 text-[#647067]" />
                  <label htmlFor="sort-select" className="text-xs font-semibold text-[#647067]">
                    Sort:
                  </label>
                  <select
                    id="sort-select"
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(e.target.value as 'popular' | 'price-low' | 'duration-short')
                    }
                    className="px-3 py-1.5 text-xs font-semibold bg-white border border-[#dfe3d9] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#496344]"
                  >
                    <option value="popular">Featured Order</option>
                    <option value="price-low">Fixed Price: Low to High</option>
                    <option value="duration-short">Shortest Duration</option>
                  </select>
                </div>
              </div>

              {/* Filter Chips */}
              <div className="flex flex-wrap items-center gap-2">
                {CATEGORY_FILTERS.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#496344] text-white shadow-emerald-low'
                          : 'bg-white text-[#263e34] border border-[#dfe3d9] hover:border-[#496344]/40'
                      }`}
                    >
                      {active ? '✓ ' : ''}
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              {/* 3-Column Grid */}
              {filteredTours.length === 0 ? (
                <div className="p-10 rounded-2xl bg-white border border-[#496344]/10 text-center space-y-3">
                  <p className="text-base font-bold text-[#263e34]">
                    No activities match those exact filters.
                  </p>
                  <p className="text-sm text-[#647067]">
                    Try clearing your search keyword or switching to All Departure Ports.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                      setSelectedPort('all');
                    }}
                    className="px-4 py-2 text-xs font-bold text-white bg-[#496344] rounded-lg cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTours.map((tour) => (
                    <TourCard
                      key={tour.id}
                      tour={tour}
                      onSelectTour={handleOpenTourDetail}
                      onQuickBook={handleQuickBook}
                      onViewFullImage={(t) => setFullImageTour(t)}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Visual Map View: Pickup Regions Across Jamaica */}
            <section
              id="pickup-regions-map"
              className="max-w-[1280px] mx-auto px-4 md:px-8 py-6 space-y-5"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#496344] tracking-wide">
                    Islandwide Coverage
                  </span>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-[#263e34] tracking-tight mt-1">
                    Excursion Pickup Points Across the Four Main Regions
                  </h2>
                  <p className="text-sm text-[#647067] mt-1">
                    Explore hotel corridors and cruise ship meeting gates in Negril, Montego Bay,
                    Falmouth, and Ocho Rios.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleNavigate('ports')}
                  className="text-xs font-bold text-[#496344] hover:underline inline-flex items-center gap-1 self-start md:self-auto cursor-pointer"
                >
                  <span>Full Ports &amp; Drive Times Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <React.Suspense
                fallback={
                  <div
                    className="min-h-[320px] rounded-2xl bg-white"
                    role="status"
                    aria-label="Loading pickup map"
                  />
                }
              >
                <JamaicaPickupMap
                  selectedRegion={selectedPort !== 'all' ? selectedPort : mapRegion}
                  onSelectRegion={(regionId) => {
                    setMapRegion(regionId);
                    if (selectedPort !== 'all') {
                      setSelectedPort(regionId);
                    }
                  }}
                  onFilterByRegion={(regionId) => {
                    setMapRegion(regionId);
                    handleSelectPortTours(regionId);
                  }}
                  onSelectTour={handleOpenTourDetail}
                  onOpenPortsPage={() => handleNavigate('ports')}
                  compactMode
                />
              </React.Suspense>
            </section>

            {/* Custom Combos, Nightlife & Hospitality Band */}
            <section className="max-w-[1280px] mx-auto px-4 md:px-8 py-12">
              <div className="p-8 md:p-10 rounded-3xl bg-[#344c35] text-white grid grid-cols-1 md:grid-cols-3 gap-8 shadow-emerald-mid">
                <div className="space-y-2.5">
                  <Sparkles className="w-6 h-6 text-[#e6c76d]" />
                  <h3 className="text-lg font-bold">Any Excursion Combos</h3>
                  <p className="text-sm text-[#e4ecd9] leading-relaxed">
                    Want to pair Dunn’s River Falls + Blue Hole, ATV + Bamboo Rafting, or Jet Car +
                    Rick’s Café? Build any combo and inquire for bundled pricing.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleNavigate('charters')}
                    className="text-xs font-bold text-[#e6c76d] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Build Your Custom Combo</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  <Moon className="w-6 h-6 text-[#c1cd98]" />
                  <h3 className="text-lg font-bold">Nightlife & Evening Rides</h3>
                  <p className="text-sm text-[#e4ecd9] leading-relaxed">
                    Pair Mystic Luminous Lagoon ({formatPrice(75)} pp) with Montego Bay Hip Strip,
                    Pier 1, or Rick’s Café sunset nightlife with a dedicated standby driver.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setConciergeTourPrefill('Jamaica Nightlife & VIP Transfers');
                      setConciergeOpen(true);
                    }}
                    className="text-xs font-bold text-[#c1cd98] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Inquire About Nightlife</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  <ShieldCheck className="w-6 h-6 text-[#e6c76d]" />
                  <h3 className="text-lg font-bold">Call or WhatsApp Dispatch</h3>
                  <p className="text-sm text-[#e4ecd9] leading-relaxed">
                    Direct Montego Bay coordination for cruise piers & resorts. Need a quote for
                    Horseback Riding, Mystic Mountain, Dolphin Cove, or 9 Miles?
                  </p>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER_E164}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-[#e6c76d] hover:underline inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp {WHATSAPP_NUMBER_DISPLAY}</span>
                  </a>
                </div>
              </div>
            </section>

            <FaqSection
              onOpenConcierge={() => {
                setConciergeTourPrefill(undefined);
                setConciergeOpen(true);
              }}
              onOpenPolicies={handleOpenPolicy}
            />
          </>
        )}

        {activeScreen === 'detail' && selectedTour && (
          <React.Suspense fallback={<div className="min-h-[40vh]" role="status">Loading excursion...</div>}>
            <ExcursionDetailScreen
              key={selectedTour.id}
              tour={selectedTour}
              initialDate={selectedDate}
              initialPort={selectedPort}
              onBack={() => handleNavigate('excursions')}
              onProceedToCheckout={(selection) => setCheckoutSelection(selection)}
              onOpenConcierge={(tourTitle) => {
                setConciergeTourPrefill(tourTitle);
                setConciergeOpen(true);
              }}
            />
          </React.Suspense>
        )}

        {activeScreen === 'ports' && (
          <React.Suspense fallback={<div className="min-h-[40vh]" role="status">Loading ports guide...</div>}>
            <PortsHubScreen
              onSelectPortTours={handleSelectPortTours}
              onSelectTour={handleOpenTourDetail}
            />
          </React.Suspense>
        )}

        {activeScreen === 'charters' && (
          <React.Suspense fallback={<div className="min-h-[40vh]" role="status">Loading charters...</div>}>
            <PrivateChartersScreen
              onSubmitInquiry={(inquiry) => setCharters((prev) => [inquiry, ...prev])}
            />
          </React.Suspense>
        )}

        {activeScreen === 'bookings' && (
          <React.Suspense fallback={<div className="min-h-[40vh]" role="status">Loading bookings...</div>}>
            <BookingsScreen
              bookings={bookings}
              charters={charters}
              onCancelBooking={(ref) =>
                setBookings((prev) => prev.filter((item) => item.reference !== ref))
              }
              onExploreExcursions={() => handleNavigate('excursions')}
            />
          </React.Suspense>
        )}

        {activeScreen === 'policies' && (
          <React.Suspense fallback={<div className="min-h-[40vh]" role="status">Loading policies...</div>}>
            <PoliciesScreen
              key={activePolicySection}
              initialSection={activePolicySection}
              onBack={() => handleNavigate('excursions')}
            />
          </React.Suspense>
        )}
      </main>

      {/* Quiet Footer */}
      {activeScreen !== 'home' && <footer className="border-t border-[#496344]/10 bg-white mt-12">
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 space-y-5 text-xs text-[#647067]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={BRAND_LOGO_PATH}
                alt="Prezzi Tours logo"
                className="h-9 w-auto object-contain shrink-0"
              />
              <div className="space-y-0.5">
                <span className="text-sm font-extrabold text-[#344c35] block">Prezzi Tours</span>
                <span>
                  Montego Bay · Ocho Rios · Falmouth · Negril · WhatsApp: {WHATSAPP_NUMBER_DISPLAY}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => handleNavigate('excursions')}
                className="hover:text-[#496344] cursor-pointer"
              >
                Excursions
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('charters')}
                className="hover:text-[#496344] cursor-pointer"
              >
                Combos & Charters
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('ports')}
                className="hover:text-[#496344] cursor-pointer"
              >
                Ports & Pickups
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('bookings')}
                className="hover:text-[#496344] cursor-pointer"
              >
                My Bookings
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#496344]/10 flex flex-wrap items-center justify-between gap-4">
            <span>© 2026 Prezzi Tours Jamaica · Licensed Ground Transport & Guided Excursions</span>
            <div className="flex flex-wrap items-center gap-5 font-medium">
              <button
                type="button"
                onClick={() => handleOpenPolicy('refund')}
                className="hover:text-[#496344] cursor-pointer"
              >
                Refund Policy
              </button>
              <button
                type="button"
                onClick={() => handleOpenPolicy('terms')}
                className="hover:text-[#496344] cursor-pointer"
              >
                Terms of Service
              </button>
              <button
                type="button"
                onClick={() => handleOpenPolicy('safety')}
                className="hover:text-[#496344] cursor-pointer"
              >
                Safety Policy
              </button>
              <button
                type="button"
                onClick={() => handleOpenPolicy('privacy')}
                className="hover:text-[#496344] cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => handleOpenPolicy('child')}
                className="hover:text-[#496344] cursor-pointer"
              >
                Child & Accessibility
              </button>
            </div>
          </div>
        </div>
      </footer>}

      {/* Official Poster Lightbox Modal */}
      {posterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Official Prezzitours Excursions Poster"
          onClick={() => setPosterOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-md w-full bg-white rounded-2xl overflow-hidden shadow-emerald-high"
          >
            <div className="px-4 py-3 bg-[#344c35] text-white flex items-center justify-between">
              <span className="text-sm font-bold">Prezzitours Official Poster</span>
              <button
                type="button"
                aria-label="Close flyer preview"
                onClick={() => setPosterOpen(false)}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={POSTER_IMAGE_PATH}
              alt="Prezzitours Jamaica Excursions and Activities Poster"
              className="w-full max-h-[80vh] object-contain bg-[#344c35]"
            />
          </div>
        </div>
      )}

      {checkoutSelection && (
        <React.Suspense fallback={null}>
          <CheckoutDrawer
            selection={checkoutSelection}
            onClose={() => setCheckoutSelection(null)}
            onConfirmBooking={(booking) => setBookings((prev) => [booking, ...prev])}
            onViewBookings={() => handleNavigate('bookings')}
          />
        </React.Suspense>
      )}

      {conciergeOpen && (
        <React.Suspense fallback={null}>
          <ConciergeModal
            isOpen={conciergeOpen}
            prefilledTour={conciergeTourPrefill}
            onClose={() => setConciergeOpen(false)}
          />
        </React.Suspense>
      )}

      {tipsDrawerOpen && (
        <React.Suspense fallback={null}>
          <ProTravelerTipsDrawer
            isOpen={tipsDrawerOpen}
            selectedPort={selectedPort}
            onSelectPort={(portId) => {
              setSelectedPort(portId);
              if (portId !== 'all') setMapRegion(portId);
            }}
            onClose={() => setTipsDrawerOpen(false)}
            onSelectTour={handleOpenTourDetail}
            onApplyPortFilter={(portId) => {
              setSelectedPort(portId);
              if (portId !== 'all') setMapRegion(portId);
              document.getElementById('excursions-grid')?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        </React.Suspense>
      )}

      {fullImageTour && (
        <React.Suspense fallback={null}>
          <ImageLightboxModal
            isOpen
            title={fullImageTour.title}
            images={
              fullImageTour.gallery && fullImageTour.gallery.length > 0
                ? fullImageTour.gallery
                : fullImageTour.image
                  ? [fullImageTour.image]
                  : []
            }
            onClose={() => setFullImageTour(null)}
          />
        </React.Suspense>
      )}
    </div>
  );
}
