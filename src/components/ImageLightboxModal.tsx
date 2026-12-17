import { OverlayPanel, PanelClose } from "./ui/overlay-panel";
import { OptimizedImage } from "./OptimizedImage";
import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ImageLightboxModalProps {
  isOpen: boolean;
  title: string;
  images: string[];
  initialIndex?: number;
  onClose: () => void;
}

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({
  isOpen,
  title,
  images,
  initialIndex = 0,
  onClose,
}) => {
  const [index, setIndex] = useState(initialIndex);

  useEffect(() => {
    setIndex(initialIndex);
  }, [initialIndex, images, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && images.length > 1) {
        setIndex((i) => (i + 1) % images.length);
      }
      if (e.key === 'ArrowLeft' && images.length > 1) {
        setIndex((i) => (i - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, images.length, onClose]);

  if (!isOpen || images.length === 0) return null;

  const safeIndex = Math.min(Math.max(index, 0), images.length - 1);
  const currentSrc = images[safeIndex];

  return (
    <OverlayPanel variant="gallery" title={`Full image view: ${title}`} onClose={onClose}>
      {/* Top Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl flex items-center justify-between gap-4 pb-3 text-white"
      >
        <div className="min-w-0">
          <h3 className="text-sm md:text-base font-bold truncate">{title}</h3>
          {images.length > 1 && (
            <span className="text-xs font-mono text-[#e2f3ce] tabular-nums">
              Photo {safeIndex + 1} of {images.length}
            </span>
          )}
        </div>
        <PanelClose label="Close full image" />
      </div>

      {/* Full Uncropped Image Container */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl flex items-center justify-center"
      >
        {images.length > 1 && (
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => setIndex((i) => (i - 1 + images.length) % images.length)}
            className="absolute left-2 md:left-4 z-10 w-10 h-10 rounded-lg bg-black/60 hover:bg-black/80 text-white border border-white/20 flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <OptimizedImage
          src={currentSrc}
          alt={`${title} full view`}
          referrerPolicy="no-referrer"
          className="max-w-full max-h-[82vh] w-auto h-auto object-contain rounded-xl shadow-2xl select-none"
        />

        {images.length > 1 && (
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => setIndex((i) => (i + 1) % images.length)}
            className="absolute right-2 md:right-4 z-10 w-10 h-10 rounded-lg bg-black/60 hover:bg-black/80 text-white border border-white/20 flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </OverlayPanel>
  );
};
