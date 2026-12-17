import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Button } from './ui/button';

import React, { useState } from 'react';
import { Anchor, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { PORT_HUBS, TOURS } from '../data/toursData';
import { PortId, Tour } from '../types/tours';
import { JamaicaPickupMap } from './JamaicaPickupMap';

interface PortsHubScreenProps {
  target?: { id: Exclude<PortId, 'all'> };
  clearTarget: () => void;
  onSelectPortTours: (portId: Exclude<PortId, 'all'>) => void;
  onSelectTour: (tour: Tour) => void;
}

export const PortsHubScreen: React.FC<PortsHubScreenProps> = ({
  target,
  clearTarget,
  onSelectPortTours,
  onSelectTour,
}) => {
  const { formatPrice } = useCurrency();
  const [selectedPortId, setSelectedPortId] = useState<Exclude<PortId, 'all'>>('ocho-rios');

  React.useEffect(() => {
    if (!target) return;
    setSelectedPortId(target.id);
    clearTarget();
  }, [target]);

  const activeHub = PORT_HUBS.find((h) => h.id === selectedPortId) || PORT_HUBS[0];
  const portTours = TOURS.filter((t) => t.ports.includes(activeHub.id));

  return (
    <div className="trip-planner max-w-[1280px] mx-auto px-4 md:px-8 py-10 space-y-6">
      <div className="max-w-2xl space-y-3">
        <span className="text-xs font-bold text-[#00843d] tracking-wide">
          Cruise Piers &amp; Resort Corridors
        </span>
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#151a16] tracking-tight">
          Ports &amp; pickups
        </h1>
        <p className="text-base text-[#505b52] leading-relaxed">
          Choose a port or resort area to see where to meet your driver, pickup windows and
          estimated travel times.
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
        <Card className="lg:col-span-7">
          <CardContent className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#00843d]/10">
              <div>
                <span className="text-xs font-semibold text-[#169447]">{activeHub.region}</span>
                <h2 className="text-2xl font-extrabold text-[#151a16] mt-1">{activeHub.name}</h2>
                <p className="text-sm text-[#505b52] mt-1">{activeHub.terminalName}</p>
              </div>
              <div className="inline-flex items-center gap-2 text-[#00843d] text-xs font-bold">
                <Anchor className="w-4 h-4" />
                <span>Licensed Port Dispatch</span>
              </div>
            </div>

            <p className="text-sm md:text-base text-[#3f5445] leading-relaxed">
              {activeHub.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#edf5e8]">
                <div className="flex items-center gap-2 text-xs font-bold text-[#00843d] mb-1">
                  <Clock className="w-4 h-4" />
                  <span>Dispatch Window</span>
                </div>
                <p className="text-sm font-semibold text-[#151a16]">{activeHub.pickupWindow}</p>
              </div>

              <div className="p-4 rounded-xl bg-[#edf5e8]">
                <div className="flex items-center gap-2 text-xs font-bold text-[#00843d] mb-1">
                  <MapPin className="w-4 h-4" />
                  <span>Verified Meeting Point</span>
                </div>
                <p className="text-sm font-semibold text-[#151a16]">{activeHub.meetingPoint}</p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#151a16] mb-3">Hub Highlights</h3>
              <ul className="space-y-2 text-sm text-[#3f5445]">
                {activeHub.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#00843d] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Transfer Times + Quick Tours */}
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Drive times from {activeHub.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table aria-label="Estimated drive times">
                <TableHeader>
                  <TableRow>
                    <TableHead>Destination</TableHead>
                    <TableHead className="text-right">Travel time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeHub.transferTimes.map((tt) => (
                    <TableRow key={tt.destination}>
                      <TableCell className="whitespace-normal">{tt.destination}</TableCell>
                      <TableCell className="text-right tabular-nums">{tt.minutes} min</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="port-tours">
            <CardContent className="space-y-4">
              <h3 className="text-lg font-bold">
                {portTours.length} Excursions Departing from {activeHub.name}
              </h3>
              <div className="space-y-2.5">
                {portTours.slice(0, 3).map((tour) => (
                  <Button
                    variant="ghost"
                    size="auto"
                    key={tour.id}
                    type="button"
                    onClick={() => onSelectTour(tour)}
                    className="w-full text-left p-3 rounded-xl bg-white/10 hover:bg-white/15 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div>
                      <span className="text-sm font-semibold block">{tour.title}</span>
                      <span className="text-xs text-[#c9d8ba] tabular-nums">
                        {tour.durationLabel} ·{' '}
                        {tour.pricingType === 'fixed'
                          ? `${formatPrice(tour.priceAdult)} / guest`
                          : 'Inquire for Price'}
                      </span>
                    </div>
                  </Button>
                ))}
              </div>
              <Button
                variant="ghost"
                size="auto"
                type="button"
                onClick={() => onSelectPortTours(activeHub.id)}
                className="w-full py-2.5 px-4 text-sm font-bold prezzi-secondary rounded-lg transition-colors cursor-pointer"
              >
                Filter All {activeHub.name} Excursions
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
