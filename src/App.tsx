import { useAuth } from '@clerk/react';
import { useTrips, type Session } from './useTrips';
import { Card, CardHeader, CardContent } from './components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './components/ui/tabs';
import { Calendar } from './components/ui/calendar-icon';
import { FileText } from './components/ui/file-text-icon';
import { Button } from './components/ui/button';
import './components/planner.css';
import { ImageLightboxModal } from './components/ImageLightboxModal';
import { OverlayPanel, PanelClose } from './components/ui/overlay-panel';
import { OptimizedImage } from './components/OptimizedImage';
import { AboutScreen } from './components/AboutScreen';
import { Label } from './components/ui/label';
import { Input, Select } from './components/ui/input';
import { CenteredFooter } from './components/CenteredFooter';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Film,
  Images,
  Lightbulb,
  MapPin,
  MessageCircle,
  Moon,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { useCurrency } from './context/CurrencyContext';
import { FaqSection } from './components/FaqSection';

import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { TourCard } from './components/TourCard';
import {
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

function NearViewport({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [ready, mount] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) {
      mount(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          mount(true);
          observer.disconnect();
        }
      },
      { rootMargin: '700px' },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="min-h-[420px]">
      {ready && children}
    </div>
  );
}
const featured = [
  {
    tour: TOURS[0],
    image: '/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.41.09_PM_6b4192a8.jpeg',
  },
  {
    tour: TOURS[6],
    image: '/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.51.51_PM_407fb346.jpeg',
  },
  {
    tour: TOURS[2],
    image: '/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.54.45_PM_4af5991f.jpeg',
  },
  {
    tour: TOURS[1],
    image: '/assets/aistudio/WhatsApp_Image_2026-11-12_at_6.53.47_PM_f3027268.jpeg',
  },
];
const BOOKINGS_STORAGE_KEY = 'prezzi_tours_bookings_v2';
const CHARTERS_STORAGE_KEY = 'prezzi_tours_charters_v2';

const HeroMarketingVideo = React.lazy(() =>
  import('./components/HeroMarketingVideo').then((m) => ({ default: m.HeroMarketingVideo })),
);
const HeroWeatherWidget = React.lazy(() =>
  import('./components/HeroWeatherWidget').then((m) => ({ default: m.HeroWeatherWidget })),
);
const BookingsScreen = React.lazy(() =>
  import('./components/BookingsScreen').then(({ BookingsScreen }) => ({
    default: BookingsScreen,
  })),
);
const CheckoutDrawer = React.lazy(() =>
  import('./components/CheckoutDrawer').then(({ CheckoutDrawer }) => ({
    default: CheckoutDrawer,
  })),
);
const ConciergeModal = React.lazy(() =>
  import('./components/ConciergeModal').then(({ ConciergeModal }) => ({
    default: ConciergeModal,
  })),
);
const ExcursionDetailScreen = React.lazy(() =>
  import('./components/ExcursionDetailScreen').then(({ ExcursionDetailScreen }) => ({
    default: ExcursionDetailScreen,
  })),
);
const JamaicaPickupMap = React.lazy(() =>
  import('./components/JamaicaPickupMap').then(({ JamaicaPickupMap }) => ({
    default: JamaicaPickupMap,
  })),
);
const PoliciesScreen = React.lazy(() =>
  import('./components/PoliciesScreen').then(({ PoliciesScreen }) => ({
    default: PoliciesScreen,
  })),
);
const PortsHubScreen = React.lazy(() =>
  import('./components/PortsHubScreen').then(({ PortsHubScreen }) => ({
    default: PortsHubScreen,
  })),
);
const PrivateChartersScreen = React.lazy(() =>
  import('./components/PrivateChartersScreen').then(({ PrivateChartersScreen }) => ({
    default: PrivateChartersScreen,
  })),
);
const ProTravelerTipsDrawer = React.lazy(() =>
  import('./components/ProTravelerTipsDrawer').then(({ ProTravelerTipsDrawer }) => ({
    default: ProTravelerTipsDrawer,
  })),
);

export default function App() {
  return import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.startsWith('pk_live_')
    ? <AccountSite />
    : <Site session={{ isLoaded: true, getToken: async () => null }} />;
}

function AccountSite() {
  const session = useAuth();
  useEffect(() => {
    const url = new URL(location.href);
    if (!session.isSignedIn || !url.searchParams.has('signedIn')) return;
    let active = true;
    async function routeAccount() {
      const token = await session.getToken();
      if (!token) throw new Error();
      const response = await fetch('/api/bookings?scope=role', {headers:{ Authorization:'Bearer '+token }});
      if (!response.ok) throw new Error();
      const {admin} = await response.json();
      if (!active) return;
      if (admin) location.replace('/admin');
      else {
        url.searchParams.delete('signedIn');
        history.replaceState(history.state, '', url);
      }
    }
    void routeAccount().catch(() => console.warn('Unable to verify account role.'));
    return () => {active = false};
  }, [session.userId, session.isSignedIn]);
  return <Site key={session.userId ?? 'guest'} session={session} />;
}

function Site({session}: {session: Session}) {
  const { currency, toggleCurrency, formatPrice, exchangeRate } = useCurrency();
  const [faqTarget, setFaqTarget] = useState<{ id: string }>();
  const [portTarget, setPortTarget] = useState<{ id: Exclude<PortId, 'all'> }>();
  const [activeScreen, setActiveScreen] = useState<ScreenView>(() => {
    const view = new URLSearchParams(location.search).get('view');
    return view === 'excursions' || view === 'charters' ? view : view === 'bookings' ? 'bookings' : view === 'contact' ? 'about' : 'home';
  });
  useEffect(() => {
    if (new URLSearchParams(location.search).get('view') === 'contact') {
      document.getElementById('contact-form')?.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }, []);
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

  const trips = useTrips(session, activeScreen === 'bookings');
  const account = Boolean(session.userId);
  // Local copies belong only to guest checkout.
  const [localBookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      if (account) return [];
      const saved = localStorage.getItem(BOOKINGS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [localCharters, setCharters] = useState<CharterInquiry[]>(() => {
    try {
      if (account) return [];
      const saved = localStorage.getItem(CHARTERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      if (account || !session.isLoaded) return;
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(localBookings));
    } catch {
      // ignore storage errors
    }
  }, [localBookings, account, session.isLoaded]);

  useEffect(() => {
    try {
      if (account || !session.isLoaded) return;
      localStorage.setItem(CHARTERS_STORAGE_KEY, JSON.stringify(localCharters));
    } catch {
      // ignore storage errors
    }
  }, [localCharters, account, session.isLoaded]);

  const bookings = account ? trips.tours : session.isLoaded ? localBookings : [];
  const charters = account ? trips.combos : session.isLoaded ? localCharters : [];
  const filteredTours = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = TOURS.filter((tour) => {
      const matchesCategory = selectedCategory === 'all' || tour.category === selectedCategory;
      const matchesPort =
        selectedPort === 'all' || tour.ports.includes(selectedPort as Exclude<PortId, 'all'>);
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

  const handleOpenTourDetail = React.useCallback((tour: Tour) => {
    setSelectedTour(tour);
    setActiveScreen('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleQuickBook = React.useCallback(
    (tour: Tour) => {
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
    },
    [selectedDate, selectedPort],
  );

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
    <div className="island-site-canvas min-h-screen flex flex-col text-[#151a16]">
      <Navbar
        searchActions={{
          page: handleNavigate,
          policy: handleOpenPolicy,
          tour: handleOpenTourDetail,
          port: (id) => {
            setPortTarget({ id });
            handleNavigate('ports');
          },
          faq: (id) => {
            setFaqTarget({ id });
            setActiveScreen('excursions');
          },
          tips: (id) => {
            setSelectedPort(id);
            setTipsDrawerOpen(true);
          },
          contact: () => {
            setActiveScreen('about');
            requestAnimationFrame(() =>
              document.getElementById('contact-title')?.scrollIntoView({ block: 'center' }),
            );
          },
          plan: () => {
            setConciergeTourPrefill(undefined);
            setConciergeOpen(true);
          },
        }}
        activeScreen={activeScreen}
        bookingCount={bookings.length + charters.length}
        onNavigate={handleNavigate}
        onOpenConcierge={() => {
          setConciergeTourPrefill(undefined);
          setConciergeOpen(true);
        }}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {activeScreen === 'about' && <AboutScreen onNavigate={handleNavigate} />}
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
          <div className="trip-planner">
            {/* Hero Section · Balanced 2-column split */}
            <section className="max-w-[1280px] mx-auto px-4 md:px-8 pt-8 pb-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Left Hero Copy */}
                <Card className="intro-card lg:col-span-6">
                  <CardHeader>
                    <span className="planner-label">Montego Bay · Jamaica</span>
                    <h1>Island excursions</h1>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <p className="text-base md:text-lg text-[#3f5445] leading-relaxed max-w-xl">
                      Climb Dunn’s River Falls, ride the ATV trails or drift downriver on a bamboo
                      raft. Choose one tour or build a day around your pickup point.
                    </p>

                    <div className="intro-actions">
                      <Button
                        onClick={() =>
                          document
                            .getElementById('excursions-grid')
                            ?.scrollIntoView({ behavior: 'smooth' })
                        }
                      >
                        Browse {TOURS.length} tours
                      </Button>
                      <Button variant="outline" onClick={() => handleNavigate('charters')}>
                        Build a combo
                      </Button>
                      <Button variant="link" onClick={() => setPosterOpen(true)}>
                        <FileText animateOnHover size={16} />
                        View Flyer
                      </Button>
                    </div>
                    {/* Hero Currency Switcher */}
                    <div className="pt-1 flex flex-wrap items-center gap-3">
                      <Button
                        variant="ghost"
                        size="auto"
                        type="button"
                        onClick={toggleCurrency}
                        aria-label={`Switch display currency to ${
                          currency === 'USD' ? 'Jamaican Dollars (JMD)' : 'US Dollars (USD)'
                        }`}
                        aria-pressed={currency === 'JMD'}
                        className="px-3.5 py-2 text-xs font-bold rounded-lg border border-[#00843d]/20 bg-white hover:bg-[#e0f2d9] text-[#151a16] inline-flex items-center gap-2 transition-colors shadow-emerald-low cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00843d]"
                      >
                        <span>Currency:</span>
                        <span className={currency === 'USD' ? 'text-[#00843d]' : 'text-[#657567]'}>
                          USD ($)
                        </span>
                        <span className="text-[#929b88]" aria-hidden="true">
                          /
                        </span>
                        <span className={currency === 'JMD' ? 'text-[#00843d]' : 'text-[#657567]'}>
                          JMD (J$)
                        </span>
                      </Button>
                      <span className="text-xs text-[#505b52] tabular-nums">
                        {currency === 'JMD'
                          ? `JMD estimate (1 USD ≈ J$${exchangeRate})`
                          : 'Switch currency'}
                      </span>
                    </div>

                    {/* Quiet Trust Line (Unboxed) */}
                    <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#505b52]">
                      {overallReviews.count > 0 && overallReviews.average !== null && (
                        <>
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#151a16] tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-[#f4cf24] text-[#f4cf24]" />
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
                        className="font-mono font-semibold text-[#00843d] hover:underline"
                      >
                        WhatsApp: {WHATSAPP_NUMBER_DISPLAY}
                      </a>
                      <span aria-hidden="true">·</span>
                      <span>Montego Bay · Ocho Rios · Falmouth · Negril</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Right Hero Showcase: Animated WebM Marketing Reel or Photo Mosaic */}
                <Card className="media-card lg:col-span-6">
                  <Tabs
                    value={heroMediaMode}
                    onValueChange={(v) => setHeroMediaMode(v as typeof heroMediaMode)}
                    className="flex flex-col h-full gap-3"
                  >
                    <TabsList aria-label="Hero showcase view" className="planner-tabs">
                      <TabsTrigger value="video">
                        <Film />
                        Tour reel
                      </TabsTrigger>
                      <TabsTrigger value="mosaic">
                        <Images />
                        Photos
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value={heroMediaMode} className="flex flex-col flex-1 mt-0">
                      {heroMediaMode === 'video' ? (
                        <React.Suspense fallback={<Card className="min-h-52" aria-busy="true" />}>
                          <HeroMarketingVideo onSelectTour={handleOpenTourDetail} />
                        </React.Suspense>
                      ) : (
                        <div className="activity-mosaic">
                          {featured.map(({ tour, image }) => (
                            <Button
                              variant="ghost"
                              size="auto"
                              className="group relative overflow-hidden p-0"
                              key={tour.id}
                              onClick={() => handleOpenTourDetail(tour)}
                            >
                              <OptimizedImage
                                src={image}
                                alt=""
                                sizes="(max-width: 780px) 45vw, 320px"
                                className="absolute inset-0 w-full h-full object-cover transition-transform motion-safe:group-hover:scale-105"
                              />
                              <span className="absolute bottom-0 inset-x-0 text-left p-3 pt-10 bg-gradient-to-t from-black/85 to-transparent text-white">
                                {tour.title}
                                <small className="block mt-1">
                                  {tour.pricingType === 'fixed'
                                    ? formatPrice(tour.priceAdult, { includeCode: true })
                                    : 'Request pricing'}
                                </small>
                              </span>
                            </Button>
                          ))}
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                </Card>
              </div>

              {/* Full-width Quick Search & Port Availability Bar below Hero Split */}
              <Card className="mt-5">
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                    <div className="md:col-span-4">
                      <Label
                        htmlFor="hero-search"
                        className="block text-xs font-semibold text-[#151a16] mb-1.5"
                      >
                        Search Activity or Sight
                      </Label>
                      <div className="relative">
                        <Search className="w-4 h-4 text-[#00843d] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <Input
                          id="hero-search"
                          type="text"
                          placeholder="ATV, Dunn's River, Jet Car, Bob Marley, Dolphin..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d]"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-3">
                      <Label
                        htmlFor="hero-port"
                        className="block text-xs font-semibold text-[#151a16] mb-1.5"
                      >
                        Cruise Port or Resort Zone
                      </Label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-[#169447] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <Select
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
                          className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d]"
                        >
                          {PORT_OPTIONS.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.label}
                            </option>
                          ))}
                        </Select>
                      </div>
                    </div>

                    <div className="md:col-span-3">
                      <Label
                        htmlFor="hero-date"
                        className="block text-xs font-semibold text-[#151a16] mb-1.5"
                      >
                        <Calendar animateOnHover size={15} className="inline mr-2" />
                        Preferred date
                      </Label>
                      <div className="relative">
                        <Input
                          id="hero-date"
                          type="date"
                          value={selectedDate}
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className="w-full px-3 py-2.5 text-sm bg-white border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d] tabular-nums"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <Button
                        variant="ghost"
                        size="auto"
                        type="button"
                        onClick={() =>
                          document
                            .getElementById('excursions-grid')
                            ?.scrollIntoView({ behavior: 'smooth' })
                        }
                        className="w-full py-2.5 px-4 text-sm font-bold prezzi-primary rounded-lg transition-colors cursor-pointer"
                      >
                        Find Tours
                      </Button>
                    </div>
                  </div>

                  {/* Context-Aware Pro-Traveler Tips Trigger Strip */}
                  <div className="mt-3 pt-3 border-t border-[#00843d]/10 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#505b52]">
                      {selectedPort === 'all'
                        ? 'Select a port or resort zone above to get tailored packing & timing tips.'
                        : `Viewing ${
                            PORT_OPTIONS.find((p) => p.id === selectedPort)?.label || selectedPort
                          } pickups. See local packing & timing advice.`}
                    </span>
                    <Button
                      variant="ghost"
                      size="auto"
                      type="button"
                      onClick={() => setTipsDrawerOpen(true)}
                      className="px-3.5 py-1.5 text-xs font-bold text-[#063b21] bg-[#e0f2d9] hover:bg-[#e2f3ce] border border-[#00843d]/20 rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00843d]"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-[#f4cf24] fill-[#f4cf24]" />
                      <span>
                        Pro-Traveler Tips:{' '}
                        {selectedPort === 'all'
                          ? 'All Jamaica'
                          : PORT_OPTIONS.find((p) => p.id === selectedPort)?.label || selectedPort}
                      </span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
              {/* Regional Weather Forecast Widget inside Hero Section */}
              <React.Suspense fallback={<Card className="min-h-52" aria-busy="true" />}>
                <HeroWeatherWidget
                  selectedPort={selectedPort}
                  onFilterByRegion={(regionId) => {
                    setMapRegion(regionId);
                    handleSelectPortTours(regionId);
                  }}
                />
              </React.Suspense>
            </section>

            {/* Excursions Grid & Interactive Filter Chips */}
            <section
              id="excursions-grid"
              style={{ scrollMarginTop: 100 }}
              className="max-w-[1280px] mx-auto px-4 md:px-8 py-10 space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-[#151a16] tracking-tight">
                    Jamaica Excursions & Activities
                  </h2>
                  <p className="text-sm text-[#505b52] mt-1 tabular-nums">
                    Showing {filteredTours.length} of {TOURS.length} activities · Book fixed rates
                    or inquire for custom group pricing
                  </p>
                </div>

                {/* Sort Select */}
                <div className="flex items-center gap-2 self-start md:self-auto">
                  <SlidersHorizontal className="w-4 h-4 text-[#505b52]" />
                  <Label htmlFor="sort-select" className="text-xs font-semibold text-[#505b52]">
                    Sort:
                  </Label>
                  <Select
                    id="sort-select"
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(e.target.value as 'popular' | 'price-low' | 'duration-short')
                    }
                    className="px-3 py-1.5 text-xs font-semibold bg-white border border-[#cfe0ca] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#00843d]"
                  >
                    <option value="popular">Featured Order</option>
                    <option value="price-low">Fixed Price: Low to High</option>
                    <option value="duration-short">Shortest Duration</option>
                  </Select>
                </div>
              </div>

              <Tabs
                value={selectedCategory}
                onValueChange={(v) => setSelectedCategory(v as CategoryId)}
              >
                <TabsList className="planner-tabs" aria-label="Activity category">
                  {CATEGORY_FILTERS.map((cat) => (
                    <TabsTrigger key={cat.id} value={cat.id}>
                      {cat.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <TabsContent className="mt-6" value={selectedCategory}>
                  {/* 3-Column Grid */}
                  {filteredTours.length === 0 ? (
                    <div className="p-10 rounded-2xl bg-white border border-[#00843d]/10 text-center space-y-3">
                      <p className="text-base font-bold text-[#151a16]">
                        No activities match those exact filters.
                      </p>
                      <p className="text-sm text-[#505b52]">
                        Try clearing your search keyword or switching to All Departure Ports.
                      </p>
                      <Button
                        variant="ghost"
                        size="auto"
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedCategory('all');
                          setSelectedPort('all');
                        }}
                        className="px-4 py-2 text-xs font-bold prezzi-primary rounded-lg cursor-pointer"
                      >
                        Reset Filters
                      </Button>
                    </div>
                  ) : (
                    <div className="tour-grid grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                      {filteredTours.map((tour) => (
                        <TourCard
                          key={tour.id}
                          tour={tour}
                          onSelectTour={handleOpenTourDetail}
                          onQuickBook={handleQuickBook}
                          onViewFullImage={setFullImageTour}
                        />
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </section>

            {/* Visual Map View: Pickup Regions Across Jamaica */}
            <section
              id="pickup-regions-map"
              className="max-w-[1280px] mx-auto px-4 md:px-8 py-6 space-y-5"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#00843d] tracking-wide">
                    Islandwide Coverage
                  </span>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-[#151a16] tracking-tight mt-1">
                    Excursion Pickup Points Across the Four Main Regions
                  </h2>
                  <p className="text-sm text-[#505b52] mt-1">
                    Explore hotel corridors and cruise ship meeting gates in Negril, Montego Bay,
                    Falmouth, and Ocho Rios.
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="auto"
                  type="button"
                  onClick={() => handleNavigate('ports')}
                  className="text-xs font-bold text-[#00843d] hover:underline inline-flex items-center gap-1 self-start md:self-auto cursor-pointer"
                >
                  <span>Full Ports &amp; Drive Times Guide</span>
                </Button>
              </div>

              <NearViewport>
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
              </NearViewport>
            </section>

            {/* Custom Combos, Nightlife & Hospitality Band */}
            <section className="max-w-[1280px] mx-auto px-4 md:px-8 py-12">
              <div className="p-8 md:p-10 rounded-3xl bg-[#063b21] text-white grid grid-cols-1 md:grid-cols-3 gap-8 shadow-emerald-mid">
                <div className="space-y-2.5">
                  <h3 className="text-lg font-bold">Any Excursion Combos</h3>
                  <p className="text-sm text-[#e2f3ce] leading-relaxed">
                    Want to pair Dunn’s River Falls + Blue Hole, ATV + Bamboo Rafting, or Jet Car +
                    Rick’s Café? Build any combo and inquire for bundled pricing.
                  </p>
                  <Button
                    variant="ghost"
                    size="auto"
                    type="button"
                    onClick={() => handleNavigate('charters')}
                    className="text-xs font-bold text-[#f4cf24] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Build Your Custom Combo</span>
                  </Button>
                </div>

                <div className="space-y-2.5">
                  <Moon className="w-6 h-6 text-[#e0d75d]" />
                  <h3 className="text-lg font-bold">Nightlife & Evening Rides</h3>
                  <p className="text-sm text-[#e2f3ce] leading-relaxed">
                    Pair Mystic Luminous Lagoon ({formatPrice(75)} pp) with Montego Bay Hip Strip,
                    Pier 1, or Rick’s Café sunset nightlife with a dedicated standby driver.
                  </p>
                  <Button
                    variant="ghost"
                    size="auto"
                    type="button"
                    onClick={() => {
                      setConciergeTourPrefill('Jamaica Nightlife & VIP Transfers');
                      setConciergeOpen(true);
                    }}
                    className="text-xs font-bold text-[#e0d75d] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Inquire About Nightlife</span>
                  </Button>
                </div>

                <div className="space-y-2.5">
                  <ShieldCheck className="w-6 h-6 text-[#f4cf24]" />
                  <h3 className="text-lg font-bold">Call or WhatsApp Dispatch</h3>
                  <p className="text-sm text-[#e2f3ce] leading-relaxed">
                    Direct Montego Bay coordination for cruise piers & resorts. Need a quote for
                    Horseback Riding, Mystic Mountain, Dolphin Cove, or 9 Miles?
                  </p>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER_E164}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-[#f4cf24] hover:underline inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp {WHATSAPP_NUMBER_DISPLAY}</span>
                  </a>
                </div>
              </div>
            </section>

            <FaqSection
              target={faqTarget}
              clearTarget={() => setFaqTarget(undefined)}
              onOpenConcierge={() => {
                setConciergeTourPrefill(undefined);
                setConciergeOpen(true);
              }}
              onOpenPolicies={handleOpenPolicy}
            />
          </div>
        )}

        {activeScreen === 'detail' && selectedTour && (
          <React.Suspense
            fallback={
              <div className="min-h-[40vh]" role="status">
                Loading excursion...
              </div>
            }
          >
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
          <React.Suspense
            fallback={
              <div className="min-h-[40vh]" role="status">
                Loading ports guide...
              </div>
            }
          >
            <PortsHubScreen
              target={portTarget}
              clearTarget={() => setPortTarget(undefined)}
              onSelectPortTours={handleSelectPortTours}
              onSelectTour={handleOpenTourDetail}
            />
          </React.Suspense>
        )}

        {activeScreen === 'charters' && (
          <React.Suspense
            fallback={
              <div className="min-h-[40vh]" role="status">
                Loading charters...
              </div>
            }
          >
            <PrivateChartersScreen
              onSubmitInquiry={async (inquiry) => {
                const saved = { ...inquiry, ...await trips.save(inquiry) };
                if (!account) setCharters((prev) => [saved, ...prev]);
                return saved;
              }}
            />
          </React.Suspense>
        )}

        {activeScreen === 'bookings' && (
          <React.Suspense
            fallback={
              <div className="min-h-[40vh]" role="status">
                Loading bookings...
              </div>
            }
          >
            <BookingsScreen
              account={account}
              loading={trips.loading}
              error={trips.error}
              refresh={trips.refresh}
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
          <React.Suspense
            fallback={
              <div className="min-h-[40vh]" role="status">
                Loading policies...
              </div>
            }
          >
            <PoliciesScreen
              key={activePolicySection}
              initialSection={activePolicySection}
              onBack={() => handleNavigate('excursions')}
            />
          </React.Suspense>
        )}
      </main>

      {/* Quiet Footer */}
      <CenteredFooter onNavigate={handleNavigate} onOpenPolicy={handleOpenPolicy} />

      {/* Official Poster Lightbox Modal */}
      {posterOpen && (
        <OverlayPanel
          variant="poster"
          title="Official Prezzi Tours Excursions Poster"
          onClose={() => setPosterOpen(false)}
        >
          <div onClick={(e) => e.stopPropagation()} className="pt-poster-body">
            <div className="pt-heading">
              <span className="text-sm font-bold">Prezzi Tours · Excursions</span>
              <PanelClose label="Close flyer preview" />
            </div>
            <OptimizedImage
              src={POSTER_IMAGE_PATH}
              alt="Prezzitours Jamaica Excursions and Activities Poster"
              className="w-full max-h-[80vh] object-contain bg-[#063b21]"
            />
          </div>
        </OverlayPanel>
      )}

      {checkoutSelection && (
        <React.Suspense fallback={null}>
          <CheckoutDrawer
            selection={checkoutSelection}
            onClose={() => setCheckoutSelection(null)}
            onConfirmBooking={async (booking) => {
              const saved = { ...booking, ...await trips.save(booking) };
              if (!account) setBookings((prev) => [saved, ...prev]);
              return saved;
            }}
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
