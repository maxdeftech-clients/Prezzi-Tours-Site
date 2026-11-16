import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import {
  Anchor,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Globe,
  Info,
  Layers,
  MapPin,
  Navigation,
} from 'lucide-react';
import { PORT_HUBS, TOURS } from '../data/toursData';
import { PortId, Tour } from '../types/tours';

// Ensure Leaflet's bundled default marker icon URLs resolve cleanly in Vite
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

type RegionId = Exclude<PortId, 'all'>;
type PinCategory = 'cruise-port' | 'resort-zone' | 'excursion-spot';

interface PickupSpotPin {
  id: string;
  label: string;
  sublabel: string;
  spotType: PinCategory;
  lat: number;
  lng: number;
  tourId?: string;
}

interface RegionMapConfig {
  id: RegionId;
  shortLabel: string;
  tag: string;
  hubType: Extract<PinCategory, 'cruise-port' | 'resort-zone'>;
  lat: number;
  lng: number;
  pickupSpots: PickupSpotPin[];
}

const JAMAICA_BOUNDS: L.LatLngBoundsExpression = [
  [17.68, -78.42],
  [18.58, -76.16],
];

const REGION_MAP_DATA: RegionMapConfig[] = [
  {
    id: 'negril',
    shortLabel: 'Negril',
    tag: 'West End & Seven Mile',
    hubType: 'resort-zone',
    lat: 18.2995,
    lng: -78.342,
    pickupSpots: [
      {
        id: 'negril-resorts',
        label: 'Seven Mile Beach Resorts',
        sublabel: 'Main hotel lobby pickup',
        spotType: 'resort-zone',
        lat: 18.308,
        lng: -78.3388,
      },
      {
        id: 'ricks-cafe-pin',
        label: "Rick's Café West End",
        sublabel: 'Cliff sunset & Seven Mile tour drop-off',
        spotType: 'excursion-spot',
        lat: 18.2529,
        lng: -78.3631,
        tourId: 'ricks-cafe-seven-mile',
      },
      {
        id: 'jamwest-pin',
        label: 'Jamwest Motorsports Park',
        sublabel: 'Go-Karting & adventure park (20 mins)',
        spotType: 'excursion-spot',
        lat: 18.2345,
        lng: -78.2292,
        tourId: 'jamwest-motorsports',
      },
    ],
  },
  {
    id: 'montego-bay',
    shortLabel: 'Montego Bay',
    tag: 'Prezzitours HQ & Cruise Gate',
    hubType: 'cruise-port',
    lat: 18.4638,
    lng: -77.9325,
    pickupSpots: [
      {
        id: 'mbj-port',
        label: 'Montego Bay Cruise Terminal (Gate B)',
        sublabel: 'Primary cruise & airport dispatch hub',
        spotType: 'cruise-port',
        lat: 18.4589,
        lng: -77.9397,
      },
      {
        id: 'hip-strip-pin',
        label: 'Hip Strip & Sangster Airport (MBJ)',
        sublabel: 'Resort corridor & evening nightlife pickups',
        spotType: 'resort-zone',
        lat: 18.5037,
        lng: -77.9134,
        tourId: 'jamaica-nightlife',
      },
      {
        id: 'rose-hall-pin',
        label: 'Rose Hall Great House & Resort Corridor',
        sublabel: '15 mins east along north coast',
        spotType: 'resort-zone',
        lat: 18.5186,
        lng: -77.8172,
        tourId: 'rose-hall-great-house',
      },
      {
        id: 'bird-sanctuary-pin',
        label: 'Rocklands / Anchovy Bird Sanctuary',
        sublabel: '20 mins hillside drive south',
        spotType: 'excursion-spot',
        lat: 18.4146,
        lng: -77.9438,
        tourId: 'bird-sanctuary-adventure',
      },
    ],
  },
  {
    id: 'falmouth',
    shortLabel: 'Falmouth Port',
    tag: 'Trelawny Cruise Pier',
    hubType: 'cruise-port',
    lat: 18.4936,
    lng: -77.6542,
    pickupSpots: [
      {
        id: 'falmouth-pavilion',
        label: 'Historic Falmouth Cruise Port',
        sublabel: 'Independent tours gate inside pier',
        spotType: 'cruise-port',
        lat: 18.4936,
        lng: -77.6542,
      },
      {
        id: 'martha-brae-pin',
        label: 'Martha Brae Bamboo Rafting',
        sublabel: '15 mins inland river embarkation',
        spotType: 'excursion-spot',
        lat: 18.473,
        lng: -77.6531,
        tourId: 'bamboo-river-rafting',
      },
      {
        id: 'luminous-lagoon-pin',
        label: 'Mystic Luminous Lagoon',
        sublabel: '10 mins east dockside',
        spotType: 'excursion-spot',
        lat: 18.4882,
        lng: -77.6256,
        tourId: 'mystic-luminous-lagoon',
      },
    ],
  },
  {
    id: 'ocho-rios',
    shortLabel: 'Ocho Rios',
    tag: 'St. Ann Pier & Waterfalls',
    hubType: 'cruise-port',
    lat: 18.4098,
    lng: -77.1105,
    pickupSpots: [
      {
        id: 'ochorios-pier',
        label: "Ocho Rios Cruise Terminal & Reynold's Pier",
        sublabel: 'Independent tour operator courtyard',
        spotType: 'cruise-port',
        lat: 18.4098,
        lng: -77.1105,
      },
      {
        id: 'dunns-river-pin',
        label: "Dunn's River Falls & Mystic Mountain",
        sublabel: '8–10 mins west along coastal bay',
        spotType: 'excursion-spot',
        lat: 18.415,
        lng: -77.1376,
        tourId: 'dunns-river-falls',
      },
      {
        id: 'dolphin-cove-pin',
        label: 'Dolphin Cove Ocho Rios',
        sublabel: '8 mins west coastal lagoon',
        spotType: 'excursion-spot',
        lat: 18.4143,
        lng: -77.1333,
        tourId: 'dolphin-cove',
      },
      {
        id: 'blue-hole-pin',
        label: 'Blue Hole & Secret Falls',
        sublabel: '25 mins into St. Ann hills',
        spotType: 'excursion-spot',
        lat: 18.3536,
        lng: -77.0642,
        tourId: 'blue-hole-secret-falls',
      },
      {
        id: 'nine-miles-pin',
        label: '9 Miles Bob Marley (St. Ann)',
        sublabel: '65 mins highland cultural route',
        spotType: 'excursion-spot',
        lat: 18.2995,
        lng: -77.2167,
        tourId: 'nine-miles-bob-marley',
      },
    ],
  },
];

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

interface JamaicaPickupMapProps {
  selectedRegion: RegionId;
  onSelectRegion: (regionId: RegionId) => void;
  onFilterByRegion?: (regionId: RegionId) => void;
  onSelectTour?: (tour: Tour) => void;
  onOpenPortsPage?: () => void;
  compactMode?: boolean;
}

export const JamaicaPickupMap: React.FC<JamaicaPickupMapProps> = ({
  selectedRegion,
  onSelectRegion,
  onFilterByRegion,
  onSelectTour,
  onOpenPortsPage,
  compactMode = false,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const spotMarkersRef = useRef<Record<string, L.Marker>>({});
  const hasInitializedCameraRef = useRef(false);

  const onSelectRegionRef = useRef(onSelectRegion);
  onSelectRegionRef.current = onSelectRegion;
  const onSelectTourRef = useRef(onSelectTour);
  onSelectTourRef.current = onSelectTour;

  const [baseLayer, setBaseLayer] = useState<'street' | 'satellite'>('street');
  const [viewMode, setViewMode] = useState<'island' | 'region'>('island');
  const [legendExpanded, setLegendExpanded] = useState(true);

  const activeMapRegion =
    REGION_MAP_DATA.find((r) => r.id === selectedRegion) || REGION_MAP_DATA[1];
  const activeHub = PORT_HUBS.find((h) => h.id === selectedRegion) || PORT_HUBS[0];
  const matchingTours = TOURS.filter((t) => t.ports.includes(selectedRegion));

  // Initialize Leaflet map once following Leaflet 1.9.4 quick-start setup
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    const map = L.map(container, {
      center: [18.18, -77.38],
      zoom: 9,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    map.fitBounds(JAMAICA_BOUNDS, { padding: [24, 24] });

    // Coastal pickup route connecting the four main regions
    const coastalPath: L.LatLngExpression[] = [
      [18.2995, -78.342],
      [18.45, -78.17],
      [18.4638, -77.9325],
      [18.4936, -77.6542],
      [18.46, -77.41],
      [18.4098, -77.1105],
    ];
    L.polyline(coastalPath, {
      color: '#005A36',
      weight: 3,
      opacity: 0.6,
      dashArray: '6 8',
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    // Ensure Leaflet calculates final container dimensions after layout/tab paint
    const rafId = requestAnimationFrame(() => map.invalidateSize());
    const timerId = window.setTimeout(() => map.invalidateSize(), 180);
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      hasInitializedCameraRef.current = false;
    };
  }, []);

  // Swap Street (OpenStreetMap per Leaflet docs) vs Satellite real map tiles cleanly
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    const tileUrl =
      baseLayer === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

    const attribution =
      baseLayer === 'satellite'
        ? 'Imagery &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics'
        : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

    const layer = L.tileLayer(tileUrl, {
      attribution,
      maxZoom: 19,
    });

    // Fallback to CARTO Voyager if a street tile request fails
    let fallbackApplied = false;
    layer.on('tileerror', () => {
      if (!fallbackApplied && baseLayer === 'street' && mapInstanceRef.current) {
        fallbackApplied = true;
        map.removeLayer(layer);
        const cartoFallback = L.tileLayer(
          'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
          {
            attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
            maxZoom: 19,
          }
        );
        cartoFallback.addTo(map);
        tileLayerRef.current = cartoFallback;
      }
    });

    layer.addTo(map);
    tileLayerRef.current = layer;
  }, [baseLayer]);

  // Render region hubs & pickup markers whenever selectedRegion changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = markersLayerRef.current;
    if (!map || !group) return;

    group.clearLayers();
    spotMarkersRef.current = {};

    // Render all 4 primary regional hub pins
    for (const region of REGION_MAP_DATA) {
      const isSelected = region.id === selectedRegion;
      const isHQ = region.id === 'montego-bay';
      const isResortHub = region.hubType === 'resort-zone';

      const dotColorClass = isResortHub ? 'bg-[#00A3C4]' : 'bg-[#005A36]';
      const selectedRingClass = isSelected ? 'ring-4 ring-[#FFB800]/75 scale-110' : '';

      const iconHtml = `
        <div class="flex flex-col items-center -translate-x-1/2 -translate-y-full pointer-events-auto">
          <span class="px-2 py-0.5 rounded-md text-[11px] font-bold whitespace-nowrap shadow-sm border ${
            isSelected
              ? 'bg-[#004025] text-[#FFB800] border-[#FFB800]'
              : isResortHub
              ? 'bg-white/95 text-[#005669] border-[#00A3C4]/40'
              : 'bg-white/95 text-[#111827] border-[#005A36]/30'
          }">${escapeHtml(region.shortLabel)}${isHQ ? ' · HQ' : ''}</span>
          <span class="mt-1 w-4 h-4 rounded-full border-2 border-white shadow-md transition-transform ${dotColorClass} ${selectedRingClass}"></span>
        </div>
      `;

      const hubIcon = L.divIcon({
        className: 'prezzi-div-icon',
        html: iconHtml,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([region.lat, region.lng], {
        icon: hubIcon,
        zIndexOffset: isSelected ? 500 : 200,
      });

      marker.on('click', () => {
        onSelectRegionRef.current(region.id);
        setViewMode('region');
      });

      marker.addTo(group);
    }

    // Render sub-markers for the active region's pickup points (color-coded by type)
    const currentRegion =
      REGION_MAP_DATA.find((r) => r.id === selectedRegion) || REGION_MAP_DATA[1];

    for (const spot of currentRegion.pickupSpots) {
      const spotColorClass =
        spot.spotType === 'cruise-port'
          ? 'bg-[#005A36] border-white'
          : spot.spotType === 'resort-zone'
          ? 'bg-[#00A3C4] border-white'
          : 'bg-[#FFB800] border-[#111827]';

      const spotIcon = L.divIcon({
        className: 'prezzi-div-icon',
        html: `<div class="w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-sm hover:scale-125 transition-transform ${spotColorClass}"></div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const spotMarker = L.marker([spot.lat, spot.lng], {
        icon: spotIcon,
        zIndexOffset: 350,
      });

      const popupEl = document.createElement('div');
      popupEl.className = 'space-y-1.5 min-w-[180px]';

      const titleEl = document.createElement('p');
      titleEl.className = 'text-xs font-extrabold text-[#111827] m-0 leading-snug';
      titleEl.textContent = spot.label;
      popupEl.appendChild(titleEl);

      const subEl = document.createElement('p');
      subEl.className = 'text-[11px] text-[#4B5563] m-0';
      subEl.textContent = spot.sublabel;
      popupEl.appendChild(subEl);

      if (spot.tourId && onSelectTourRef.current) {
        const linkedTour = TOURS.find((t) => t.id === spot.tourId);
        if (linkedTour) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className =
            'mt-1 px-2.5 py-1 text-[11px] font-bold text-white bg-[#005A36] hover:bg-[#00472A] rounded-md cursor-pointer inline-block';
          btn.textContent = 'View Excursion Details';
          btn.onclick = () => {
            onSelectTourRef.current?.(linkedTour);
          };
          popupEl.appendChild(btn);
        }
      }

      spotMarker.bindPopup(popupEl);
      spotMarker.addTo(group);
      spotMarkersRef.current[spot.id] = spotMarker;
    }
  }, [selectedRegion]);

  // Smoothly focus camera when user selects a region or switches back to All Jamaica
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (!hasInitializedCameraRef.current) {
      hasInitializedCameraRef.current = true;
      map.fitBounds(JAMAICA_BOUNDS, { padding: [24, 24] });
      return;
    }

    if (viewMode === 'island') {
      map.flyToBounds(JAMAICA_BOUNDS, { padding: [24, 24], duration: 0.7 });
      return;
    }

    const currentRegion =
      REGION_MAP_DATA.find((r) => r.id === selectedRegion) || REGION_MAP_DATA[1];
    const points: L.LatLngTuple[] = [
      [currentRegion.lat, currentRegion.lng],
      ...currentRegion.pickupSpots.map((s): L.LatLngTuple => [s.lat, s.lng]),
    ];
    map.flyToBounds(L.latLngBounds(points), {
      padding: [48, 48],
      maxZoom: 12,
      duration: 0.75,
    });
  }, [selectedRegion, viewMode]);

  const handleSelectRegionTab = (regionId: RegionId) => {
    onSelectRegion(regionId);
    setViewMode('region');
  };

  const handleFocusSpot = (spot: PickupSpotPin) => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.flyTo([spot.lat, spot.lng], 14, { duration: 0.65 });
    const marker = spotMarkersRef.current[spot.id];
    if (marker) {
      setTimeout(() => marker.openPopup(), 300);
    }
  };

  const handleOpenSpotTour = (tourId?: string) => {
    if (!tourId || !onSelectTour) return;
    const found = TOURS.find((t) => t.id === tourId);
    if (found) onSelectTour(found);
  };

  return (
    <div className="rounded-3xl bg-white border border-[#005A36]/12 shadow-emerald-low overflow-hidden">
      {/* Top Bar: Region Quick-Select Controls */}
      <div className="px-5 py-4 md:px-7 border-b border-[#005A36]/10 flex flex-wrap items-center justify-between gap-4 bg-[#FBFBF9]">
        <div className="flex items-center gap-2.5">
          <Compass className="w-5 h-5 text-[#005A36] shrink-0" />
          <div>
            <h3 className="text-base font-bold text-[#111827] leading-tight">
              Interactive Jamaica Pickup Map
            </h3>
            <p className="text-xs text-[#4B5563]">
              Zoom, pan, and click any region pin to inspect pickup gates &amp; excursion locations
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('island')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'island'
                ? 'bg-[#003D4B] text-white'
                : 'bg-white text-[#111827] border border-[#E5E7EB] hover:border-[#005A36]/40'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>All Jamaica</span>
          </button>

          <div
            role="tablist"
            aria-label="Pickup regions on map"
            className="flex flex-wrap items-center gap-1.5"
          >
            {REGION_MAP_DATA.map((region) => {
              const isActive = region.id === selectedRegion;
              return (
                <button
                  key={region.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectRegionTab(region.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005A36] ${
                    isActive
                      ? 'bg-[#005A36] text-white shadow-emerald-low'
                      : 'bg-white text-[#111827] border border-[#E5E7EB] hover:border-[#005A36]/40'
                  }`}
                >
                  {region.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Real Map + Active Region Panel Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Leaflet Real Map Viewport (7 cols) */}
        <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-[#005A36]/10">
          <div className="relative isolate z-0 w-full flex-1 min-h-[360px] sm:min-h-[420px] bg-[#E5E7EB]">
            <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />

            {/* Map Layer Switcher (Street vs Satellite) */}
            <div className="absolute top-3 right-3 z-[450] flex items-center gap-1 p-1 rounded-lg bg-white/95 border border-[#005A36]/15 shadow-emerald-low">
              <Layers className="w-3.5 h-3.5 text-[#005A36] ml-1.5 mr-0.5" />
              <button
                type="button"
                onClick={() => setBaseLayer('street')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  baseLayer === 'street'
                    ? 'bg-[#005A36] text-white'
                    : 'text-[#3F4942] hover:bg-[#F3F4F0]'
                }`}
              >
                Map
              </button>
              <button
                type="button"
                onClick={() => setBaseLayer('satellite')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  baseLayer === 'satellite'
                    ? 'bg-[#005A36] text-white'
                    : 'text-[#3F4942] hover:bg-[#F3F4F0]'
                }`}
              >
                Satellite
              </button>
            </div>
            {/* Floating Map Legend Overlay (Bottom-Left) */}
            <div className="absolute bottom-8 left-3 z-[450] max-w-[240px] rounded-xl bg-white/95 backdrop-blur-xs border border-[#005A36]/15 shadow-emerald-low text-[#111827] sm:bottom-3">
              <button
                type="button"
                aria-expanded={legendExpanded}
                onClick={() => setLegendExpanded((prev) => !prev)}
                className="w-full px-3 py-2 flex items-center justify-between gap-3 text-xs font-bold text-[#111827] cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#005A36]" />
                  <span>Map Key</span>
                </span>
                {legendExpanded ? (
                  <ChevronDown className="w-3.5 h-3.5 text-[#4B5563]" />
                ) : (
                  <ChevronUp className="w-3.5 h-3.5 text-[#4B5563]" />
                )}
              </button>

              {legendExpanded && (
                <div className="px-3 pb-2.5 pt-1 border-t border-[#005A36]/10 space-y-1.5 text-[11px] text-[#3F4942]">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#005A36] border-2 border-white shadow-xs shrink-0 inline-block" />
                    <span>Cruise Port Terminals</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#00A3C4] border-2 border-white shadow-xs shrink-0 inline-block" />
                    <span>Resort Zones &amp; Corridors</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#FFB800] border border-[#111827] shrink-0 inline-block" />
                    <span>Excursion Pickup Spots</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#005A36] ring-2 ring-[#FFB800] shrink-0 inline-block" />
                    <span>Active Selected Region</span>
                  </div>
                  <div className="flex items-center gap-2 pt-0.5">
                    <span className="w-3.5 border-t-2 border-dashed border-[#005A36] shrink-0 inline-block" />
                    <span>North Coast Pickup Route</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Compact Map Footer Bar */}
          <div className="px-4 py-2.5 bg-[#FBFBF9] border-t border-[#005A36]/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563]">
            <span>
              Viewing <strong className="text-[#111827]">{activeMapRegion.shortLabel}</strong> · Click
              any pin to focus or open tour details
            </span>
            <span className="font-mono font-semibold text-[#005A36] tabular-nums">
              {matchingTours.length} tours served
            </span>
          </div>
        </div>

        {/* Selected Region Breakdown Panel (5 cols) */}
        <div className="lg:col-span-5 p-6 md:p-7 flex flex-col justify-between space-y-5 bg-white">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#005A36]/10">
              <div>
                <span className="text-xs font-semibold text-[#00A3C4]">{activeHub.region}</span>
                <h4 className="text-2xl font-extrabold text-[#111827] mt-0.5">{activeHub.name}</h4>
                <p className="text-xs text-[#4B5563] mt-1">{activeHub.terminalName}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#005A36] shrink-0">
                <Anchor className="w-3.5 h-3.5" />
                Active Hub
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#005A36] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#111827] block">Verified Meeting Point</span>
                  <span className="text-[#4B5563]">{activeHub.meetingPoint}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#00A3C4] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#111827] block">Dispatch Window</span>
                  <span className="text-[#4B5563]">{activeHub.pickupWindow}</span>
                </div>
              </div>
            </div>

            {/* Pickup Points in Active Region */}
            <div className="pt-2 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#111827] inline-flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-[#005A36]" />
                  <span>Pickup &amp; Excursion Points in {activeHub.name}</span>
                </span>
              </div>
              <div className="divide-y divide-[#005A36]/10 border-y border-[#005A36]/10">
                {activeMapRegion.pickupSpots.map((spot) => {
                  const hasTour = Boolean(spot.tourId && onSelectTour);
                  const dotColor =
                    spot.spotType === 'cruise-port'
                      ? 'bg-[#005A36]'
                      : spot.spotType === 'resort-zone'
                      ? 'bg-[#00A3C4]'
                      : 'bg-[#FFB800] border border-[#111827]';
                  return (
                    <div
                      key={spot.id}
                      onClick={() => handleFocusSpot(spot)}
                      className="py-2.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FBFBF9] -mx-2 px-2 rounded-lg transition-colors"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1.5 ${dotColor}`}
                        />
                        <div className="min-w-0">
                          <span className="text-sm font-semibold text-[#111827] block truncate">
                            {spot.label}
                          </span>
                          <span className="text-xs text-[#4B5563] block">{spot.sublabel}</span>
                        </div>
                      </div>
                      {hasTour ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenSpotTour(spot.tourId);
                          }}
                          className="px-2.5 py-1 text-xs font-semibold text-[#005A36] hover:bg-[#E6F5EE] rounded-md inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <span>Tour</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <MapPin className="w-4 h-4 text-[#00A3C4] shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            {onFilterByRegion && (
              <button
                type="button"
                onClick={() => onFilterByRegion(selectedRegion)}
                className="flex-1 py-2.5 px-4 text-xs font-bold text-[#111827] bg-[#FFB800] hover:bg-[#FFBA20] rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span>Show {activeMapRegion.shortLabel} Tours ({matchingTours.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {compactMode && onOpenPortsPage && (
              <button
                type="button"
                onClick={onOpenPortsPage}
                className="py-2.5 px-4 text-xs font-semibold text-[#005A36] border border-[#005A36]/25 hover:bg-[#E6F5EE] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Drive Times &amp; Gates
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
