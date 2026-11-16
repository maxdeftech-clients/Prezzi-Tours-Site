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
      <div className="w-full h-full bg-gradient-to-br from-[#496344] via-[#344c35] to-[#786538] flex flex-col justify-end p-5 text-white relative">
        <Sun className="w-9 h-9 text-[#e6c76d] mb-2" />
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
      <div className="w-full h-full bg-gradient-to-br from-[#344c35] via-[#496344] to-[#263e34] flex flex-col justify-end p-5 text-white relative">
        <Landmark className="w-9 h-9 text-[#e6c76d] mb-2" />
        <span className="text-xs font-semibold text-[#c9d8ba]">
          Montego Bay Heritage Estate
        </span>
        <span className="text-base font-extrabold leading-snug">
          18th-Century Georgian Great House
        </span>
      </div>
    );
  }
  if (tour.id === 'jamaica-nightlife') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#263e34] via-[#344c35] to-[#344c35] flex flex-col justify-end p-5 text-white relative">
        <Moon className="w-9 h-9 text-[#c1cd98] mb-2" />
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
    <div className="w-full h-full bg-gradient-to-br from-[#344c35] via-[#496344] to-[#496344] flex flex-col items-center justify-center p-6 text-center text-white">
      <Compass className="w-8 h-8 text-[#e6c76d] mb-2" />
      <span className="text-sm font-semibold">{tour.title}</span>
    </div>
  );
};

export const TourCard: React.FC<TourCardProps> = ({
  tour,
  onSelectTour,
  onQuickBook,
  onViewFullImage,
}) => {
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
    <article className="group flex flex-col bg-white/90 rounded-2xl border border-[#496344]/10 shadow-emerald-low hover:shadow-emerald-mid hover:-translate-y-0.5 transition-all duration-200 overflow-hidden">
      {/* 4:3 Media Viewport */}
      <div
        onClick={() => onSelectTour(tour)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#eef1e7] cursor-pointer"
      >
        {tour.image && !imgError ? (
          <>
            <img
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
                ? 'bg-[#e6c76d] text-[#263e34]'
                : 'bg-[#344c35] text-white'
            }`}
          >
            {highlightText}
          </span>
        )}

        {tour.image && !imgError && onViewFullImage && (
          <button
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
          </button>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#596951] mb-2">
          <span className="font-semibold text-[#7c9870]">{tour.categoryLabel}</span>
          {reviewCount > 0 && reviewAverage !== null ? (
            <span className="inline-flex items-center gap-1 font-semibold text-[#263e34] tabular-nums">
              <Star className="w-3.5 h-3.5 fill-[#e6c76d] text-[#e6c76d]" />
              {reviewAverage.toFixed(1)}
              <span className="text-[#76816f] font-normal">({reviewCount})</span>
            </span>
          ) : (
            <span className="text-xs font-medium text-[#647067]">{tour.difficulty}</span>
          )}
        </div>

        <h3
          onClick={() => onSelectTour(tour)}
          className="text-lg font-bold text-[#263e34] leading-snug mb-1.5 group-hover:text-[#496344] transition-colors cursor-pointer"
        >
          {tour.title}
        </h3>

        <p className="text-sm text-[#647067] leading-relaxed line-clamp-2 mb-3">
          {tour.subtitle}
        </p>

        {/* Clean Unboxed Metadata */}
        <div className="text-xs text-[#647067] flex flex-wrap items-center gap-x-2 gap-y-1 mb-4 mt-auto">
          <span className="font-medium text-[#263e34] tabular-nums">{tour.durationLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{tour.primaryPortLabel}</span>
          {childPolicyText && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#496344] font-semibold tabular-nums">{childPolicyText}</span>
            </>
          )}
        </div>

        {/* Footer Price + Dual CTAs */}
        <div className="pt-4 border-t border-[#496344]/10 flex items-center justify-between gap-3">
          <div>
            {tour.pricingType === 'fixed' ? (
              <>
                <span className="text-xs text-[#647067] block">
                  {tour.id === 'dunns-river-falls' ? 'Adult (Entry + Ride)' : 'Per Person'}
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-extrabold text-[#263e34] font-mono tabular-nums">
                    {formatPrice(tour.priceAdult)}
                  </span>
                  <span className="text-xs text-[#647067]">{currency}</span>
                </div>
              </>
            ) : (
              <>
                <span className="text-xs text-[#647067] block">Custom Rate</span>
                <span className="text-sm font-extrabold text-[#496344]">
                  Inquire for Price
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTour(tour)}
              className="px-3.5 py-2 text-xs font-semibold text-[#496344] border border-[#496344]/25 hover:bg-[#e7eddc] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#496344]"
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => onQuickBook(tour)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors shadow-emerald-low whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#496344] ${
                tour.pricingType === 'fixed'
                  ? 'text-white bg-[#496344] hover:bg-[#3d5638]'
                  : 'text-[#263e34] bg-[#e6c76d] hover:bg-[#d8bd76]'
              }`}
            >
              {tour.pricingType === 'fixed' ? 'Book Now' : 'Inquire Price'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
