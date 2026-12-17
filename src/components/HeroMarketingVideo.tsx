import { Button } from './ui/button';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Maximize2, Mic, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { TOURS } from '../data/toursData';
import { Tour } from '../types/tours';

interface HeroMarketingVideoProps {
  onSelectTour: (tour: Tour) => void;
}

interface VideoChapter {
  start: number;
  tourId?: string;
  label: string;
  caption: string;
}

const createChapters = (
  formatPrice: (usdAmount: number, options?: { includeCode?: boolean }) => string,
): VideoChapter[] => [
  {
    start: 0.0,
    label: 'Prezzi Tours · Jamaica',
    caption: 'Your Journey, Our Priority! Explore all 17 Jamaican excursions.',
  },
  {
    start: 4.5,
    tourId: 'dunns-river-falls',
    label: 'Dunn’s River Falls',
    caption: `Climb 600ft cascades · ${formatPrice(100, { includeCode: true })} Adult (entry & transport included).`,
  },
  {
    start: 7.8,
    tourId: 'blue-hole-secret-falls',
    label: 'Blue Hole & Secret Falls',
    caption: `Swim turquoise mineral pools & rope swings · ${formatPrice(100, { includeCode: true })} pp.`,
  },
  {
    start: 11.1,
    tourId: 'atv-adventure',
    label: 'ATV Off Road Adventure',
    caption: `Carve rugged rainforest mountain trails · ${formatPrice(150, { includeCode: true })} pp.`,
  },
  {
    start: 14.7,
    tourId: 'jet-car-jamaica',
    label: 'Jet Car Ocean Experience',
    caption: 'Cruise Caribbean waters in a luxury Aqua Jet Car.',
  },
  {
    start: 18.3,
    tourId: 'bamboo-river-rafting',
    label: 'Bamboo River Rafting',
    caption: `Drift emerald waters with your river captain · ${formatPrice(100, { includeCode: true })} pp.`,
  },
  {
    start: 21.35,
    tourId: 'horseback-riding-swim',
    label: 'Horseback Riding & Swim',
    caption: 'Trail ride from coastal palms straight into warm surf.',
  },
  {
    start: 24.4,
    tourId: 'dolphin-cove',
    label: 'Dolphin Cove Encounter',
    caption: 'Swim and share unforgettable moments with bottlenose dolphins.',
  },
  {
    start: 26.3,
    tourId: 'mystic-mountain',
    label: 'Mystic Mountain',
    caption: 'Sky Explorer chairlift & Jamaican Bobsled above Ocho Rios.',
  },
  {
    start: 28.2,
    tourId: 'bird-sanctuary-adventure',
    label: 'Bird Sanctuary Tour',
    caption: `Hand-feed Doctor Birds · ${formatPrice(100, { includeCode: true })} pp · Kids under 5 free.`,
  },
  {
    start: 30.1,
    tourId: 'catamaran-snorkelling',
    label: 'Catamaran & Snorkelling',
    caption: 'Sail turquoise coral reefs with island music & drinks.',
  },
  {
    start: 32.3,
    tourId: 'ricks-cafe-seven-mile',
    label: 'Rick’s Café & Seven Mile Beach',
    caption: 'Negril powder white sands, cliff diving & golden West End sunsets.',
  },
  {
    start: 38.1,
    tourId: 'jamwest-motorsports',
    label: 'Jamwest Motorsports',
    caption: 'High speed go kart racing, ziplines & park combos.',
  },
  {
    start: 40.0,
    tourId: 'nine-miles-bob-marley',
    label: '9 Miles Bob Marley (St. Ann)',
    caption: 'Pilgrimage to reggae’s mountain birthplace & mausoleum.',
  },
  {
    start: 41.9,
    tourId: 'bob-marley-museum',
    label: 'Bob Marley Museum (Kingston)',
    caption: 'Step inside 56 Hope Road & the original Tuff Gong studio.',
  },
  {
    start: 43.8,
    tourId: 'rose-hall-great-house',
    label: 'Rose Hall Great House',
    caption: 'Tour Montego Bay’s storied 18th century Georgian mansion.',
  },
  {
    start: 45.7,
    tourId: 'mystic-luminous-lagoon',
    label: 'Mystic Luminous Lagoon',
    caption: `Evening bioluminescent boat swim in Falmouth · ${formatPrice(75, { includeCode: true })} pp.`,
  },
  {
    start: 49.3,
    tourId: 'jamaica-nightlife',
    label: 'Jamaica Nightlife & VIP',
    caption: 'Dedicated standby driver for Hip Strip & live reggae nights.',
  },
  {
    start: 52.9,
    label: 'Book With Prezzi Tours',
    caption: 'Call or WhatsApp 1876-216-5284 for instant island dispatch.',
  },
];

export const HeroMarketingVideo: React.FC<HeroMarketingVideoProps> = ({ onSelectTour }) => {
  const { formatPrice } = useCurrency();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(58.5);

  const chapters = useMemo(() => createChapters(formatPrice), [formatPrice]);

  const activeChapter = useMemo(() => {
    let current = chapters[0];
    for (const ch of chapters) {
      if (currentTime >= ch.start) current = ch;
    }
    return current;
  }, [chapters, currentTime]);

  const linkedTour = useMemo(
    () => (activeChapter.tourId ? TOURS.find((t) => t.id === activeChapter.tourId) : undefined),
    [activeChapter.tourId],
  );

  useEffect(() => {
    const vid = videoRef.current;
    if (vid) {
      vid.volume = 0.92;
    }
  }, []);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    const nextMuted = !isMuted;
    vid.muted = nextMuted;
    if (!nextMuted) {
      vid.volume = 0.92;
      if (vid.paused) {
        vid.play().catch(() => {});
        setIsPlaying(true);
      }
    }
    setIsMuted(nextMuted);
  };

  const handleVoiceoverToggle = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (isMuted) {
      if (vid.currentTime > 2.5) {
        vid.currentTime = 0;
      }
      vid.muted = false;
      vid.volume = 0.92;
      setIsMuted(false);
      if (vid.paused) {
        vid.play().catch(() => {});
        setIsPlaying(true);
      }
    } else {
      vid.muted = true;
      setIsMuted(true);
    }
  };

  const handleRestart = () => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = 0;
    videoRef.current.play().catch(() => {});
    setIsPlaying(true);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const vid = videoRef.current;
    if (!vid || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    vid.currentTime = frac * duration;
    setCurrentTime(vid.currentTime);
  };

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      className="w-full rounded-2xl overflow-hidden bg-[#002617] border border-[#00843d]/25 shadow-emerald-mid flex flex-col justify-between"
    >
      {/* Uncropped 16:9 Video Stage · zero bottom overlay blocking baked-in lower-thirds */}
      <div className="relative w-full aspect-video bg-[#001F12] flex-1 min-h-0 flex items-center justify-center">
        <video
          ref={videoRef}
          src="/assets/prezzi-hero-promo.webm?v=3"
          autoPlay
          muted={isMuted}
          loop
          playsInline
          preload="auto"
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            if (e.currentTarget.duration && Number.isFinite(e.currentTarget.duration)) {
              setDuration(e.currentTarget.duration);
            }
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className="w-full h-full object-contain"
        />

        {/* Compact Top-Right Voiceover Toggle (non-blocking) */}
        <Button
          size="auto"
          variant="ghost"
          type="button"
          onClick={handleVoiceoverToggle}
          className={`absolute top-3 right-3 px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer whitespace-nowrap ${
            !isMuted
              ? 'bg-[#f4cf24] text-[#151a16]'
              : 'bg-black/65 hover:bg-black/85 text-white border border-white/25'
          }`}
        >
          <Mic className="w-3.5 h-3.5" />
          <span>{!isMuted ? 'Voiceover On' : 'Play Voiceover'}</span>
        </Button>
      </div>

      {/* Dedicated Docked Description + Transport Bar Below Video */}
      <div className="bg-[#002D1B] border-t border-white/10 px-3.5 pt-2.5 pb-3 space-y-2.5 shrink-0">
        {/* Interactive Progress Bar */}
        <div
          role="slider"
          aria-label="Video timeline"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          tabIndex={0}
          onClick={handleSeek}
          className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden cursor-pointer"
        >
          <div
            className="h-full bg-[#f4cf24] transition-[width] duration-150 ease-linear"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Full Unclipped Excursion Title, Description & Explore Action */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeChapter.label}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.18 }}
            className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 min-h-[3.25rem]"
          >
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#00482B] border border-[#f4cf24]/50 text-[11px] font-bold text-[#f4cf24]">
                  {activeChapter.label}
                </span>
              </div>
              <p className="text-xs text-white/95 font-medium leading-relaxed break-words">
                {activeChapter.caption}
              </p>
            </div>

            {linkedTour && (
              <Button
                size="auto"
                variant="ghost"
                type="button"
                onClick={() => onSelectTour(linkedTour)}
                className="self-start px-2.5 py-1.5 rounded-md bg-white/95 hover:bg-white text-[11px] font-bold text-[#063b21] inline-flex items-center gap-1 shadow-sm cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <span>Explore</span>
              </Button>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Transport Controls */}
        <div className="flex items-center justify-between gap-2 text-white pt-0.5 border-t border-white/10">
          <div className="flex items-center gap-1.5">
            <Button
              size="auto"
              variant="ghost"
              type="button"
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
              onClick={togglePlay}
              className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            <Button
              size="auto"
              variant="ghost"
              type="button"
              aria-label={isMuted ? 'Unmute video audio' : 'Mute video audio'}
              onClick={toggleMute}
              className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </Button>
            <Button
              size="auto"
              variant="ghost"
              type="button"
              aria-label="Restart reel"
              onClick={handleRestart}
              className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </Button>
            <span className="text-[11px] font-mono text-white/80 pl-1 tabular-nums">
              {Math.floor(currentTime)}s / {Math.round(duration)}s
            </span>
          </div>

          <Button
            size="auto"
            variant="ghost"
            type="button"
            aria-label="Fullscreen marketing video"
            onClick={handleFullscreen}
            className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
};
