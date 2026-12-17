import { Card, CardContent, CardFooter } from './ui/card';
import { Button } from './ui/button';

import { OptimizedImage } from './OptimizedImage';
import React, { useState } from 'react';
import { Compass, Landmark, Maximize2, Moon, Star, Sun } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { getTourReviewSummary } from '../data/toursData';
import { Tour } from '../types/tours';

interface TourCardProps {
  tour: Tour;
  onSelectTour: (tour: Tour) => void;
  onQuickBook: (tour: Tour) => void;
  onViewFullImage?: (tour: Tour) => void;
}

const renderEditorialHeader = (tour: Tour) => {
  if (tour.id === 'ricks-cafe-seven-mile') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#00843d] via-[#063b21] to-[#695200] flex flex-col justify-end p-5 text-white relative">
        <Sun className="w-9 h-9 text-[#f4cf24] mb-2" />
        <span className="text-xs font-semibold text-[#FFDEA8]">
          Negril West End · Seven Mile Beach
        </span>
        <span className="text-base font-extrabold leading-snug">
          Cliff Diving & Caribbean Sunset
        </span>
      </div>
    );
  }
  if (tour.id === 'rose-hall-great-house') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#063b21] via-[#00843d] to-[#151a16] flex flex-col justify-end p-5 text-white relative">
        <Landmark className="w-9 h-9 text-[#f4cf24] mb-2" />
        <span className="text-xs font-semibold text-[#c9d8ba]">Montego Bay Heritage Estate</span>
        <span className="text-base font-extrabold leading-snug">
          18th-Century Georgian Great House
        </span>
      </div>
    );
  }
  if (tour.id === 'jamaica-nightlife') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#151a16] via-[#063b21] to-[#063b21] flex flex-col justify-end p-5 text-white relative">
        <Moon className="w-9 h-9 text-[#e0d75d] mb-2" />
        <span className="text-xs font-semibold text-[#B3EBFF]">
          Hip Strip · Pier 1 · Live Reggae
        </span>
        <span className="text-base font-extrabold leading-snug">
          Round-Trip Standby Evening Driver
        </span>
      </div>
    );
  }
  return (
    <div className="w-full h-full bg-gradient-to-br from-[#063b21] via-[#00843d] to-[#00843d] flex flex-col items-center justify-center p-6 text-center text-white">
      <Compass className="w-8 h-8 text-[#f4cf24] mb-2" />
      <span className="text-sm font-semibold">{tour.title}</span>
    </div>
  );
};

export const TourCard = React.memo(function TourCard({
  tour,
  onSelectTour,
  onQuickBook,
  onViewFullImage,
}: TourCardProps) {
  const [imgError, setImgError] = useState(false);
  const { currency, formatPrice } = useCurrency();
  const { average: reviewAverage, count: reviewCount } = getTourReviewSummary(tour);

  const highlightText =
    tour.pricingType === 'fixed'
      ? tour.id === 'dunns-river-falls'
        ? `${formatPrice(tour.priceAdult, { includeCode: true })} / Adult`
        : tour.id === 'bird-sanctuary-adventure'
          ? `${formatPrice(tour.priceAdult, { includeCode: true })} pp · Kids <5 Free`
          : `${formatPrice(tour.priceAdult, { includeCode: true })} pp`
      : tour.highlightLabel;

  const childPolicyText =
    tour.id === 'dunns-river-falls'
      ? `Children (4–12 yrs): ${formatPrice(tour.priceChild, { includeCode: true })} entry fee`
      : tour.childPolicyNote;

  return (
    <Card role="article" className="tour-tile group">
      {/* 4:3 Media Viewport */}
      <div
        onClick={() => onSelectTour(tour)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#edf5e8] cursor-pointer"
      >
        {tour.image && !imgError ? (
          <>
            <OptimizedImage
              sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 400px"
              src={tour.image}
              alt={tour.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full h-full object-cover ${
                tour.imagePosition || 'object-center'
              } group-hover:scale-[1.03] transition-transform duration-300 ease-out`}
            />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/40 via-black/10 to-transparent pointer-events-none" />
          </>
        ) : (
          renderEditorialHeader(tour)
        )}

        {highlightText && (
          <span
            className={`absolute top-3 left-3 px-2.5 py-1 rounded-md text-xs font-bold tracking-tight shadow-sm tabular-nums ${
              tour.pricingType === 'fixed'
                ? 'bg-[#f4cf24] text-[#151a16]'
                : 'bg-[#063b21] text-white'
            }`}
          >
            {highlightText}
          </span>
        )}

        {tour.image && !imgError && onViewFullImage && (
          <Button
            variant="ghost"
            size="auto"
            type="button"
            aria-label={`View full photo of ${tour.title}`}
            title="View full uncropped photo"
            onClick={(e) => {
              e.stopPropagation();
              onViewFullImage(tour);
            }}
            className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-black/55 hover:bg-black/80 text-white flex items-center justify-center transition-colors shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Maximize2 className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Card Body */}
      <CardContent className="flex flex-col flex-1 px-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#3f5445] mb-2">
          <span className="font-semibold text-[#169447]">{tour.categoryLabel}</span>
          {reviewCount > 0 && reviewAverage !== null ? (
            <span className="inline-flex items-center gap-1 font-semibold text-[#151a16] tabular-nums">
              <Star className="w-3.5 h-3.5 fill-[#f4cf24] text-[#f4cf24]" />
              {reviewAverage.toFixed(1)}
              <span className="text-[#657567] font-normal">({reviewCount})</span>
            </span>
          ) : (
            <span className="text-xs font-medium text-[#505b52]">{tour.difficulty}</span>
          )}
        </div>

        <h3
          onClick={() => onSelectTour(tour)}
          className="text-lg font-bold text-[#151a16] leading-snug mb-1.5 group-hover:text-[#00843d] transition-colors cursor-pointer"
        >
          {tour.title}
        </h3>

        <p className="text-sm text-[#505b52] leading-relaxed line-clamp-2 mb-3">{tour.subtitle}</p>

        {/* Clean Unboxed Metadata */}
        <div className="text-xs text-[#505b52] flex flex-wrap items-center gap-x-2 gap-y-1 mb-4 mt-auto">
          <span className="font-medium text-[#151a16] tabular-nums">{tour.durationLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{tour.primaryPortLabel}</span>
          {childPolicyText && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#00843d] font-semibold tabular-nums">{childPolicyText}</span>
            </>
          )}
        </div>

        {/* Footer Price + Dual CTAs */}
      </CardContent>
      <CardFooter className="flex-wrap justify-between gap-3 border-t px-5 py-4">
        <div>
          {tour.pricingType === 'fixed' ? (
            <>
              <span className="text-xs text-[#505b52] block">
                {tour.id === 'dunns-river-falls' ? 'Adult (Entry + Ride)' : 'Per Person'}
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-extrabold text-[#151a16] font-mono tabular-nums">
                  {formatPrice(tour.priceAdult)}
                </span>
                <span className="text-xs text-[#505b52]">{currency}</span>
              </div>
            </>
          ) : (
            <>
              <span className="text-xs text-[#505b52] block">Custom Rate</span>
              <span className="text-sm font-extrabold text-[#00843d]">Inquire for Price</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={() => onSelectTour(tour)}
            className="text-xs border border-stone-200 px-3 py-2"
          >
            Details
          </Button>
          <Button
            variant="ghost"
            size="auto"
            type="button"
            onClick={() => onQuickBook(tour)}
            className="px-4 py-2 text-xs prezzi-primary"
          >
            {tour.pricingType === 'fixed' ? 'Book Now' : 'Inquire Price'}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
});
