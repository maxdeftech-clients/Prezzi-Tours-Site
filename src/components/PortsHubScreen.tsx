import React, { useState } from 'react';
import { Anchor, ArrowRight, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { PORT_HUBS, TOURS } from '../data/toursData';
import { PortId, Tour } from '../types/tours';
import { JamaicaPickupMap } from './JamaicaPickupMap';

interface PortsHubScreenProps {
  onSelectPortTours: (portId: Exclude<PortId, 'all'>) => void;
  onSelectTour: (tour: Tour) => void;
}

export const PortsHubScreen: React.FC<PortsHubScreenProps> = ({
  onSelectPortTours,
  onSelectTour,
}) => {
  const { formatPrice } = useCurrency();
  const [selectedPortId, setSelectedPortId] = useState<Exclude<PortId, 'all'>>('ocho-rios');

  const activeHub = PORT_HUBS.find((h) => h.id === selectedPortId) || PORT_HUBS[0];
  const portTours = TOURS.filter((t) => t.ports.includes(activeHub.id));

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-10 space-y-10">
      <div className="max-w-2xl space-y-3">
        <span className="text-xs font-bold text-[#005A36] tracking-wide">
          Cruise Piers &amp; Resort Corridors
        </span>
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#111827] tracking-tight">
          Direct Port &amp; Resort Pickups Across Jamaica
        </h1>
        <p className="text-base text-[#4B5563] leading-relaxed">
          Select your arrival terminal or hotel corridor on the map below to inspect verified
          meet-up gates, dispatch windows, nearby excursion pickup points, and drive times.
        </p>
      </div>

      {/* Interactive Regional Visual Map */}
      <JamaicaPickupMap
        selectedRegion={selectedPortId}
        onSelectRegion={setSelectedPortId}
        onFilterByRegion={onSelectPortTours}
        onSelectTour={onSelectTour}
      />

      {/* Active Hub Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 p-6 md:p-8 rounded-2xl bg-white border border-[#005A36]/10 shadow-emerald-low space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#005A36]/10">
            <div>
              <span className="text-xs font-semibold text-[#00A3C4]">{activeHub.region}</span>
              <h2 className="text-2xl font-extrabold text-[#111827] mt-1">{activeHub.name}</h2>
              <p className="text-sm text-[#4B5563] mt-1">{activeHub.terminalName}</p>
            </div>
            <div className="inline-flex items-center gap-2 text-[#005A36] text-xs font-bold">
              <Anchor className="w-4 h-4" />
              <span>Licensed Port Dispatch</span>
            </div>
          </div>

          <p className="text-sm md:text-base text-[#3F4942] leading-relaxed">
            {activeHub.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#F3F4F0]">
              <div className="flex items-center gap-2 text-xs font-bold text-[#005A36] mb-1">
                <Clock className="w-4 h-4" />
                <span>Dispatch Window</span>
              </div>
              <p className="text-sm font-semibold text-[#111827]">{activeHub.pickupWindow}</p>
            </div>

            <div className="p-4 rounded-xl bg-[#F3F4F0]">
              <div className="flex items-center gap-2 text-xs font-bold text-[#005A36] mb-1">
                <MapPin className="w-4 h-4" />
                <span>Verified Meeting Point</span>
              </div>
              <p className="text-sm font-semibold text-[#111827]">{activeHub.meetingPoint}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#111827] mb-3">Hub Highlights</h3>
            <ul className="space-y-2 text-sm text-[#3F4942]">
              {activeHub.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#005A36] shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Transfer Times + Quick Tours */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-[#005A36]/10 shadow-emerald-low space-y-4">
            <h3 className="text-lg font-bold text-[#111827]">Drive Times from {activeHub.name}</h3>
            <div className="divide-y divide-[#005A36]/10">
              {activeHub.transferTimes.map((tt) => (
                <div
                  key={tt.destination}
                  className="py-3 flex items-center justify-between text-sm"
                >
                  <span className="text-[#3F4942] font-medium">{tt.destination}</span>
                  <span className="font-mono font-bold text-[#005A36] tabular-nums">
                    {tt.minutes} mins
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#004025] text-white space-y-4 shadow-emerald-mid">
            <h3 className="text-lg font-bold">
              {portTours.length} Excursions Departing from {activeHub.name}
            </h3>
            <div className="space-y-2.5">
              {portTours.slice(0, 3).map((tour) => (
                <button
                  key={tour.id}
                  type="button"
                  onClick={() => onSelectTour(tour)}
                  className="w-full text-left p-3 rounded-xl bg-white/10 hover:bg-white/15 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div>
                    <span className="text-sm font-semibold block">{tour.title}</span>
                    <span className="text-xs text-[#A7F3C3] tabular-nums">
                      {tour.durationLabel} ·{' '}
                      {tour.pricingType === 'fixed'
                        ? `${formatPrice(tour.priceAdult)} / guest`
                        : 'Inquire for Price'}
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#FFB800] shrink-0" />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onSelectPortTours(activeHub.id)}
              className="w-full py-2.5 px-4 text-sm font-bold text-[#111827] bg-[#FFB800] hover:bg-[#FFBA20] rounded-lg transition-colors cursor-pointer"
            >
              Filter All {activeHub.name} Excursions
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
