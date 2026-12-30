import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  ShoppingBag,
  MessageCircle,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Gift,
  Check,
  Sparkles,
} from 'lucide-react';
import {
  SITE_CONTENT,
  BottleContent,
  buildWhatsAppUrl,
} from '../content';
import { MEDIA_SLOTS, MOOD_ASSETS } from '../media';

/**
 * Hook: IntersectionObserver one-time reveal (fade + translateY(24px))
 */
export function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.14 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

/**
 * Helper component to render a bottle cutout (.png with .svg fallback)
 */
export const BottleCutoutAsset: React.FC<{
  bottle: BottleContent;
  className?: string;
}> = ({ bottle, className = 'w-full h-full object-contain' }) => {
  const [src, setSrc] = useState<string>(bottle.cutoutSvgFallback);
  const [loaded, setLoaded] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    setSrc(bottle.cutoutSvgFallback);
    const probe = new Image();
    probe.onload = () => {
      if (active) setSrc(bottle.cutoutPng);
    };
    probe.onerror = () => {
      if (active) setSrc(bottle.cutoutSvgFallback);
    };
    probe.src = bottle.cutoutPng;
    return () => {
      active = false;
    };
  }, [bottle.cutoutPng, bottle.cutoutSvgFallback]);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-6 rounded-2xl skeleton-shimmer"
        />
      )}
      <img
        src={src}
        alt={`${SITE_CONTENT.brand.fullName} ${bottle.code} ${bottle.workingName}`}
        width={400}
        height={600}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`${className} transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};

/**
 * 1. GOLD RIBBON SCROLL LINE (z-index: 5)
 * Draws a thin sampled-gold line down the center-left spine as the user scrolls.
 */
export const GoldRibbonScrollLine: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId: number | null = null;
    const updateScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      const ratio = Math.min(1, Math.max(0, window.scrollY / docHeight));
      setProgress(ratio);
    };

    const onScroll = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 bottom-0 left-4 md:left-10 z-[5] w-[1px] bg-white/[0.04]"
    >
      <div
        className="w-full bg-gradient-to-b from-transparent via-[#C89B3C]/65 to-[#C89B3C] origin-top"
        style={{
          height: `${(progress * 100).toFixed(2)}%`,
          transition: 'height 120ms linear',
        }}
      />
    </div>
  );
};

/**
 * 2. COLLECTION SECTION (#collection)
 * - Desktop: 4 bottles in a gallery row with giant low-opacity numerals that crossfade.
 * - Mobile: horizontal scroll-snap carousel.
 * - Selecting a bottle washes the page in its color world (600ms) and enlarges the bottle.
 * - Arrow keys move between bottles.
 */
export const CollectionSection: React.FC<{
  selectedBottle: BottleContent;
  onSelectBottle: (bottle: BottleContent) => void;
  onOpenOverlay: (bottle: BottleContent) => void;
  onAddToBag: (bottle: BottleContent) => void;
}> = ({ selectedBottle, onSelectBottle, onOpenOverlay, onAddToBag }) => {
  const { ref: sectionRef, visible } = useScrollReveal<HTMLElement>();
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [cardViewModes, setCardViewModes] = useState<Record<string, 'bottle' | 'box'>>({});
  const [consoleViewMode, setConsoleViewMode] = useState<'film' | 'bottle' | 'box'>('film');

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const currentIndex = SITE_CONTENT.bottles.findIndex(
      (b) => b.id === selectedBottle.id
    );
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next =
        SITE_CONTENT.bottles[(currentIndex + 1) % SITE_CONTENT.bottles.length];
      onSelectBottle(next);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev =
        SITE_CONTENT.bottles[
          (currentIndex - 1 + SITE_CONTENT.bottles.length) %
            SITE_CONTENT.bottles.length
        ];
      onSelectBottle(prev);
    }
  };

  const whatsappBottleUrl = buildWhatsAppUrl(
    `Assalam-o-Alaikum ${SITE_CONTENT.brand.fullName}, I would like to order ${selectedBottle.code} (${selectedBottle.workingName}) — ${selectedBottle.concentration} (${selectedBottle.priceFormatted}).`
  );

  return (
    <section
      id="collection"
      ref={sectionRef}
      onKeyDown={handleKeyDown}
      tabIndex={-1}
      aria-label="The Collection — Four Numbered Scents"
      className="relative z-[1] py-28 md:py-40 px-6 overflow-hidden focus:outline-none"
    >
      {/* Giant Crossfading Background Numeral (No. 01 - 04) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-16 md:top-12 flex justify-center overflow-hidden"
      >
        {SITE_CONTENT.bottles.map((b) => {
          const isCurrent = b.id === selectedBottle.id;
          return (
            <span
              key={b.id}
              className="text-giant-numeral absolute font-normal tracking-tight transition-all duration-700"
              style={{
                color: b.sampledHex === '#18181C' ? '#C89B3C' : b.sampledHex,
                opacity: isCurrent ? 0.11 : 0,
                transform: isCurrent
                  ? 'translateY(0px) scale(1)'
                  : 'translateY(18px) scale(0.96)',
              }}
            >
              No.{b.number}
            </span>
          );
        })}
      </div>

      <div
        className={`max-w-6xl mx-auto relative z-10 transition-all duration-900 ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
      >
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-20">
          <div>
            <p className="text-caption-tracked text-[#C89B3C] mb-3">
              {SITE_CONTENT.collection.eyebrow}
            </p>
            <h2 className="text-h2-scale text-[#EDE6D8] font-normal">
              {SITE_CONTENT.collection.heading}
            </h2>
          </div>
          <p className="text-sm md:text-base text-[#EDE6D8]/70 max-w-md leading-relaxed">
            {SITE_CONTENT.collection.subheading}
          </p>
        </div>

        {/* Four Bottles: Mobile Horizontal Scroll-Snap Carousel / Desktop 4-Column Gallery Row */}
        <div
          ref={carouselRef}
          role="radiogroup"
          aria-label="Select a numbered fragrance"
          className="flex md:grid md:grid-cols-4 gap-5 md:gap-8 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-6 md:pb-0 -mx-6 px-6 md:mx-0 md:px-0 no-scrollbar"
        >
          {SITE_CONTENT.bottles.map((bottle, idx) => {
            const isSelected = bottle.id === selectedBottle.id;
            const viewMode = cardViewModes[bottle.id] || 'bottle';
            return (
              <div
                key={bottle.id}
                role="radio"
                aria-checked={isSelected}
                tabIndex={0}
                onClick={() => onSelectBottle(bottle)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectBottle(bottle);
                  }
                }}
                style={{ transitionDelay: `${idx * 80}ms` }}
                className={`snap-center shrink-0 w-[78vw] sm:w-[48vw] md:w-auto rounded-[28px] p-5 sm:p-6 flex flex-col items-center text-center cursor-pointer transition-all duration-500 relative group ${
                  isSelected
                    ? 'bg-white/[0.045] ring-1 ring-[#C89B3C]/65 shadow-[0_24px_60px_rgba(0,0,0,0.75)]'
                    : 'bg-white/[0.015] hover:bg-white/[0.03] ring-1 ring-white/10 opacity-80 hover:opacity-100'
                }`}
              >
                {/* Top Catalogue Number & Sampled Color Dot */}
                <div className="w-full flex items-center justify-between mb-1.5">
                  <span className="text-caption-tracked text-[#EDE6D8]/70">
                    {bottle.code}
                  </span>
                  <span
                    className="w-2.5 h-2.5 rounded-full ring-1 ring-white/30"
                    style={{
                      backgroundColor:
                        bottle.slug === 'noir' ? '#C89B3C' : bottle.sampledHex,
                    }}
                  />
                </div>

                {/* View Switcher: Standalone Studio Bottle Portrait vs. Gift Box Packaging */}
                <div
                  className="my-1.5 z-10 flex items-center justify-center p-0.5 rounded-full bg-white/[0.04] ring-1 ring-white/15 text-[9px] uppercase tracking-wider"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setCardViewModes((prev) => ({ ...prev, [bottle.id]: 'bottle' }))
                    }
                    className={`px-2.5 py-1 rounded-full transition-all duration-300 ${
                      viewMode === 'bottle'
                        ? 'bg-[#C89B3C] text-black font-semibold'
                        : 'text-[#EDE6D8]/65 hover:text-white'
                    }`}
                  >
                    Flacon
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCardViewModes((prev) => ({ ...prev, [bottle.id]: 'box' }))
                    }
                    className={`px-2.5 py-1 rounded-full transition-all duration-300 ${
                      viewMode === 'box'
                        ? 'bg-[#C89B3C] text-black font-semibold'
                        : 'text-[#EDE6D8]/65 hover:text-white'
                    }`}
                  >
                    Gift Box
                  </button>
                </div>

                {/* Bottle Presentation Portrait Frame with Art-Directed Border & Mode Badge */}
                <div className="relative w-full max-w-[190px] sm:max-w-[210px] aspect-[3/4] my-2.5 rounded-2xl overflow-hidden ring-1 ring-white/15 shadow-[0_18px_36px_rgba(0,0,0,0.75)] bg-[#0A0A0E] flex items-center justify-center">
                  <img
                    src={viewMode === 'bottle' ? bottle.bottlePhoto : bottle.packagingPhoto}
                    alt={`${SITE_CONTENT.brand.fullName} ${bottle.code} ${viewMode === 'bottle' ? bottle.workingName : bottle.packagingLabel}`}
                    width={400}
                    height={600}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10 rounded-2xl" />
                  {viewMode === 'box' && (
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-black/85 backdrop-blur-sm ring-1 ring-[#C89B3C]/40 text-[8px] uppercase tracking-wider text-[#C89B3C]">
                      {bottle.slug === 'ember' ? 'Podium Tube' : 'Magnetic Box'}
                    </span>
                  )}
                  {viewMode === 'bottle' && (
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-black/80 backdrop-blur-sm ring-1 ring-white/15 text-[8px] uppercase tracking-wider text-[#EDE6D8]/80">
                      Studio Portrait
                    </span>
                  )}
                </div>

                {/* Soft Contact Shadow */}
                <div
                  aria-hidden="true"
                  className="w-24 h-2.5 rounded-full bg-black/90 blur-[5px] -mt-1 mb-3"
                />

                {/* Bottle Name & Price */}
                <h3 className="font-instrument text-3xl text-[#EDE6D8] font-normal tracking-tight">
                  {bottle.workingName}
                </h3>
                <p className="text-[11px] text-[#EDE6D8]/50 mt-0.5">
                  {bottle.concentration}
                </p>
                <p className="text-sm font-medium text-[#C89B3C] mt-2">
                  {bottle.priceFormatted}{' '}
                  <span className="text-[10px] text-[#EDE6D8]/45">[CONFIRM]</span>
                </p>

                {/* Open Overlay Deep-Link Trigger */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectBottle(bottle);
                    onOpenOverlay(bottle);
                  }}
                  data-testid={`open-study-${bottle.slug}`}
                  className="mt-3 text-caption-tracked text-[#EDE6D8]/75 hover:text-[#C89B3C] underline underline-offset-4 py-1.5 min-h-[36px]"
                >
                  {SITE_CONTENT.collection.inspectCta}
                </button>
              </div>
            );
          })}
        </div>

        {/* Selected Bottle Detail Strip (Enlarged Console Below Gallery) */}
        <div
          aria-live="polite"
          className="mt-10 md:mt-14 rounded-[28px] p-6 sm:p-10 ring-1 ring-white/15 bg-[#0A0A0D]/85 backdrop-blur-md grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          {/* Left: Studio Film Preview + Number, Name, Concentration, Poetic Line */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative rounded-2xl overflow-hidden aspect-video ring-1 ring-white/15 bg-black shadow-xl">
              {consoleViewMode === 'film' && (
                <video
                  key={selectedBottle.videoSrc}
                  src={selectedBottle.videoSrc}
                  poster={selectedBottle.videoPoster}
                  muted
                  autoPlay
                  loop
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              )}
              {consoleViewMode === 'bottle' && (
                <div className="w-full h-full flex items-center justify-center p-4 bg-[#0A0A0E]">
                  <img
                    src={selectedBottle.bottlePhoto}
                    alt={`${selectedBottle.code} ${selectedBottle.workingName} studio portrait`}
                    className="max-h-full object-contain drop-shadow-[0_16px_24px_rgba(0,0,0,0.85)]"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = selectedBottle.cutoutPng;
                    }}
                  />
                </div>
              )}
              {consoleViewMode === 'box' && (
                <div className="w-full h-full flex items-center justify-center bg-[#0A0A0E]">
                  <img
                    src={selectedBottle.packagingPhoto}
                    alt={`${selectedBottle.code} ${selectedBottle.packagingLabel}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              
              {/* Media Mode Selector */}
              <div className="absolute bottom-3 left-3 flex items-center gap-1.5 z-10">
                <button
                  type="button"
                  onClick={() => setConsoleViewMode('film')}
                  className={`text-[9.5px] uppercase tracking-[0.18em] px-2.5 py-1 rounded-full transition-colors ${
                    consoleViewMode === 'film'
                      ? 'bg-[#C89B3C] text-black font-semibold'
                      : 'bg-black/65 backdrop-blur-sm text-white/80 hover:text-white ring-1 ring-white/15'
                  }`}
                >
                  Film
                </button>
                <button
                  type="button"
                  onClick={() => setConsoleViewMode('bottle')}
                  className={`text-[9.5px] uppercase tracking-[0.18em] px-2.5 py-1 rounded-full transition-colors ${
                    consoleViewMode === 'bottle'
                      ? 'bg-[#C89B3C] text-black font-semibold'
                      : 'bg-black/65 backdrop-blur-sm text-white/80 hover:text-white ring-1 ring-white/15'
                  }`}
                >
                  Flacon
                </button>
                <button
                  type="button"
                  onClick={() => setConsoleViewMode('box')}
                  className={`text-[9.5px] uppercase tracking-[0.18em] px-2.5 py-1 rounded-full transition-colors ${
                    consoleViewMode === 'box'
                      ? 'bg-[#C89B3C] text-black font-semibold'
                      : 'bg-black/65 backdrop-blur-sm text-white/80 hover:text-white ring-1 ring-white/15'
                  }`}
                >
                  Gift Box
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <span className="text-caption-tracked text-[#C89B3C]">
                {selectedBottle.code} · SELECTED WORLD
              </span>
              <span className="text-[11px] text-[#EDE6D8]/45">[CONFIRM NAME]</span>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="font-instrument text-4xl sm:text-5xl text-[#EDE6D8] font-normal">
                {selectedBottle.workingName}
              </h3>
              <span className="text-xl font-medium text-[#EDE6D8]">
                {selectedBottle.priceFormatted}
              </span>
            </div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#EDE6D8]/60">
              {selectedBottle.concentration} · {selectedBottle.architectureLine}
            </p>
            <p className="text-sm sm:text-base text-[#EDE6D8]/85 leading-relaxed pt-1">
              {selectedBottle.poeticLine}
            </p>
          </div>

          {/* Center: Scent Notes [CONFIRM] */}
          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/10 pt-5 lg:pt-0 lg:pl-8 space-y-2.5 text-sm">
            <div className="text-caption-tracked text-[#C89B3C]">
              SCENT ARCHITECTURE [CONFIRM]
            </div>
            <div>
              <span className="text-[#EDE6D8]/50 text-xs uppercase tracking-wider block">
                Top
              </span>
              <span className="text-[#EDE6D8]/90">{selectedBottle.notes.top}</span>
            </div>
            <div>
              <span className="text-[#EDE6D8]/50 text-xs uppercase tracking-wider block">
                Heart
              </span>
              <span className="text-[#EDE6D8]/90">{selectedBottle.notes.heart}</span>
            </div>
            <div>
              <span className="text-[#EDE6D8]/50 text-xs uppercase tracking-wider block">
                Base
              </span>
              <span className="text-[#EDE6D8]/90">{selectedBottle.notes.base}</span>
            </div>
          </div>

          {/* Right: Primary Add to Bag + Secondary Order on WhatsApp + Deep Link */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => onAddToBag(selectedBottle)}
              data-testid="collection-add-to-bag"
              className="w-full rounded-full bg-[#EDE6D8] text-[#050505] hover:bg-white font-medium text-sm py-3.5 px-6 flex items-center justify-center gap-2 btn-press min-h-[48px]"
            >
              <ShoppingBag size={17} />
              <span>{SITE_CONTENT.collection.addToBagCta}</span>
            </button>

            <a
              href={whatsappBottleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full liquid-glass rounded-full text-white text-sm font-medium py-3.5 px-6 flex items-center justify-center gap-2 btn-press min-h-[48px]"
            >
              <MessageCircle size={17} />
              <span>{SITE_CONTENT.collection.whatsappCta}</span>
            </a>

            <button
              type="button"
              onClick={() => onOpenOverlay(selectedBottle)}
              className="w-full text-center text-caption-tracked text-[#EDE6D8]/70 hover:text-[#C89B3C] py-2 min-h-[40px]"
            >
              Open Full Study ({selectedBottle.hash})
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * 3. PRODUCT DETAIL OVERLAY (#no-01 ... #no-04)
 * Bottom sheet on mobile, side panel on desktop.
 * Includes focus trap, ESC to close, and body scroll lock.
 */
export const ProductDetailOverlay: React.FC<{
  bottle: BottleContent | null;
  onClose: () => void;
  onNavigateBottle: (bottle: BottleContent) => void;
  onAddToBag: (bottle: BottleContent) => void;
}> = ({ bottle, onClose, onNavigateBottle, onAddToBag }) => {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  // Scroll lock + focus trap + ESC handler
  useEffect(() => {
    if (!bottle) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus close button on open
    window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [bottle, onClose]);

  const [overlayMediaTab, setOverlayMediaTab] = useState<'film' | 'photo' | 'box' | 'tester'>('film');

  useEffect(() => {
    setOverlayMediaTab('film');
  }, [bottle?.id]);

  if (!bottle) return null;

  const currentIdx = SITE_CONTENT.bottles.findIndex((b) => b.id === bottle.id);
  const prevBottle =
    SITE_CONTENT.bottles[
      (currentIdx - 1 + SITE_CONTENT.bottles.length) %
        SITE_CONTENT.bottles.length
    ];
  const nextBottle =
    SITE_CONTENT.bottles[(currentIdx + 1) % SITE_CONTENT.bottles.length];

  const whatsappUrl = buildWhatsAppUrl(
    `Assalam-o-Alaikum ${SITE_CONTENT.brand.fullName}, I would like to order ${bottle.code} (${bottle.workingName}) — ${bottle.concentration} (${bottle.priceFormatted}).`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="overlay-bottle-title"
      className="fixed inset-0 z-40 flex items-end md:items-stretch md:justify-end"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
      />

      {/* Sheet (Mobile Bottom Sheet rounded-t-[28px] / Desktop Side Panel rounded-l-[28px]) */}
      <div
        ref={panelRef}
        className="relative z-10 w-full md:max-w-xl max-h-[90dvh] md:max-h-[100dvh] md:h-[100dvh] bg-[#0B0B0E] text-[#EDE6D8] rounded-t-[28px] md:rounded-t-none md:rounded-l-[28px] ring-1 ring-white/15 overflow-y-auto flex flex-col justify-between p-6 sm:p-10 shadow-2xl"
      >
        {/* Top Bar: Prev/Next Bottle + Close */}
        <div>
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/10">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigateBottle(prevBottle)}
                aria-label={`Previous scent: ${prevBottle.code}`}
                className="liquid-glass rounded-full p-2.5 text-[#EDE6D8]/80 hover:text-white min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="text-caption-tracked text-[#C89B3C] px-2">
                {bottle.code} / 04
              </span>
              <button
                type="button"
                onClick={() => onNavigateBottle(nextBottle)}
                aria-label={`Next scent: ${nextBottle.code}`}
                className="liquid-glass rounded-full p-2.5 text-[#EDE6D8]/80 hover:text-white min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close scent study"
              data-testid="close-overlay-btn"
              className="liquid-glass rounded-full p-2.5 text-[#EDE6D8]/80 hover:text-white min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              <X size={18} />
            </button>
          </div>

          {/* Studio Media Stage with 4-View Switcher (Film / Studio Bottle / Gift Box / 3ml Vial) */}
          <div className="relative my-6 rounded-[24px] overflow-hidden h-72 sm:h-80 flex flex-col justify-between ring-1 ring-white/10 bg-black shadow-2xl">
            {overlayMediaTab === 'film' && (
              <video
                key={bottle.videoSrc}
                src={bottle.videoSrc}
                poster={bottle.videoPoster}
                muted
                autoPlay
                loop
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            {overlayMediaTab === 'photo' && (
              <div className="absolute inset-0 w-full h-full flex items-center justify-center p-6 bg-[#08080B]">
                <img
                  src={bottle.bottlePhoto}
                  alt={`${bottle.code} ${bottle.workingName} studio portrait`}
                  className="max-h-full max-w-full object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.9)]"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = bottle.cutoutPng;
                  }}
                />
              </div>
            )}
            {overlayMediaTab === 'box' && (
              <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-[#08080B]">
                <img
                  src={bottle.packagingPhoto}
                  alt={`${bottle.code} ${bottle.packagingLabel}`}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            {overlayMediaTab === 'tester' && (
              <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-[#08080B]">
                <img
                  src="/photos/tester-vial-3ml.jpg"
                  alt="3ml N9E Experience Tester Vial included with every 50ml flacon"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />

            {/* Top Badge */}
            <div className="relative z-10 p-3 flex justify-between items-center text-[9px] uppercase tracking-[0.22em] text-[#C89B3C]">
              <span className="bg-black/70 backdrop-blur-sm px-2.5 py-1 rounded-full ring-1 ring-white/10">
                {overlayMediaTab === 'film' && 'Cinematic Film'}
                {overlayMediaTab === 'photo' && 'Studio Flacon'}
                {overlayMediaTab === 'box' && bottle.packagingLabel}
                {overlayMediaTab === 'tester' && '3ml Tester Trial Included'}
              </span>
              <span className="text-[#EDE6D8]/60 font-mono">50ml EdP</span>
            </div>

            {/* Bottom 4-View Switcher Controls */}
            <div className="relative z-10 p-3 flex items-center justify-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setOverlayMediaTab('film')}
                className={`px-3 py-1 rounded-full text-[9.5px] uppercase tracking-[0.16em] transition-all ${
                  overlayMediaTab === 'film'
                    ? 'bg-[#C89B3C] text-black font-semibold'
                    : 'bg-black/60 text-[#EDE6D8]/70 hover:text-white backdrop-blur-sm ring-1 ring-white/15'
                }`}
              >
                Film
              </button>
              <button
                type="button"
                onClick={() => setOverlayMediaTab('photo')}
                className={`px-3 py-1 rounded-full text-[9.5px] uppercase tracking-[0.16em] transition-all ${
                  overlayMediaTab === 'photo'
                    ? 'bg-[#C89B3C] text-black font-semibold'
                    : 'bg-black/60 text-[#EDE6D8]/70 hover:text-white backdrop-blur-sm ring-1 ring-white/15'
                }`}
              >
                Flacon
              </button>
              <button
                type="button"
                onClick={() => setOverlayMediaTab('box')}
                className={`px-3 py-1 rounded-full text-[9.5px] uppercase tracking-[0.16em] transition-all ${
                  overlayMediaTab === 'box'
                    ? 'bg-[#C89B3C] text-black font-semibold'
                    : 'bg-black/60 text-[#EDE6D8]/70 hover:text-white backdrop-blur-sm ring-1 ring-white/15'
                }`}
              >
                Packaging
              </button>
              <button
                type="button"
                onClick={() => setOverlayMediaTab('tester')}
                className={`px-3 py-1 rounded-full text-[9.5px] uppercase tracking-[0.16em] transition-all ${
                  overlayMediaTab === 'tester'
                    ? 'bg-[#C89B3C] text-black font-semibold'
                    : 'bg-black/60 text-[#EDE6D8]/70 hover:text-white backdrop-blur-sm ring-1 ring-white/15'
                }`}
              >
                3ml Vial
              </button>
            </div>
          </div>

          {/* Title, Price, Concentration */}
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <h2
                id="overlay-bottle-title"
                className="font-instrument text-4xl sm:text-5xl text-[#EDE6D8] font-normal"
              >
                {bottle.workingName}
              </h2>
              <p className="text-xs uppercase tracking-[0.18em] text-[#EDE6D8]/60 mt-1">
                {bottle.concentration} · [CONFIRM NAME]
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-medium text-[#C89B3C]">
                {bottle.priceFormatted}
              </div>
              <div className="text-[10px] text-[#EDE6D8]/45">[CONFIRM PRICE]</div>
            </div>
          </div>

          {/* Poetic Line & Who It's For */}
          <p className="text-base text-[#EDE6D8]/90 leading-relaxed mt-4">
            {bottle.poeticLine}
          </p>
          <p className="text-sm text-[#EDE6D8]/65 mt-2">
            <strong className="text-[#EDE6D8] font-medium">For:</strong>{' '}
            {bottle.whoItsFor}
          </p>

          {/* Notes Pyramid [CONFIRM] */}
          <div className="mt-6 pt-6 border-t border-white/10 space-y-3 text-sm">
            <div className="text-caption-tracked text-[#C89B3C]">
              OLFACTORY NOTES [CONFIRM]
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              <div className="p-3 rounded-2xl bg-white/[0.02] ring-1 ring-white/10">
                <span className="text-[11px] uppercase tracking-widest text-[#EDE6D8]/50 block">
                  Top Notes
                </span>
                <span className="text-[#EDE6D8]">{bottle.notes.top}</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.02] ring-1 ring-white/10">
                <span className="text-[11px] uppercase tracking-widest text-[#EDE6D8]/50 block">
                  Heart Notes
                </span>
                <span className="text-[#EDE6D8]">{bottle.notes.heart}</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/[0.02] ring-1 ring-white/10">
                <span className="text-[11px] uppercase tracking-widest text-[#EDE6D8]/50 block">
                  Base Notes
                </span>
                <span className="text-[#EDE6D8]">{bottle.notes.base}</span>
              </div>
            </div>
          </div>

          {/* Pakistan Trust Strip */}
          <ul className="mt-6 pt-5 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#EDE6D8]/70">
            {SITE_CONTENT.commerce.trustStrip.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C89B3C] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Sticky Bottom Actions */}
        <div className="pt-6 mt-6 border-t border-white/10 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => {
              onAddToBag(bottle);
              onClose();
            }}
            className="flex-1 rounded-full bg-[#EDE6D8] text-[#050505] hover:bg-white font-medium text-sm py-3.5 px-6 flex items-center justify-center gap-2 btn-press min-h-[48px]"
          >
            <ShoppingBag size={17} />
            <span>
              {SITE_CONTENT.collection.addToBagCta} · {bottle.priceFormatted}
            </span>
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 liquid-glass rounded-full text-white font-medium text-sm py-3.5 px-6 flex items-center justify-center gap-2 btn-press min-h-[48px]"
          >
            <MessageCircle size={17} />
            <span>{SITE_CONTENT.collection.whatsappCta}</span>
          </a>
        </div>
      </div>
    </div>
  );
};

/**
 * 4. THE IDEA SECTION (#idea)
 * Editorial storytelling on "Scent as a number".
 */
export const TheIdeaSection: React.FC = () => {
  const { ref, visible } = useScrollReveal<HTMLElement>();

  return (
    <section
      id="idea"
      ref={ref}
      aria-label="The Idea — Scent as a Number"
      className="relative z-[1] py-28 md:py-40 px-6 border-t border-white/10"
      style={{
        backgroundImage: `url(${MOOD_ASSETS.textureVelvet.src})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div
        className={`max-w-6xl mx-auto transition-all duration-900 ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-caption-tracked text-[#C89B3C]">
              {SITE_CONTENT.idea.eyebrow}
            </p>
            <h2 className="text-h2-scale text-[#EDE6D8] font-normal">
              {SITE_CONTENT.idea.heading}
            </h2>
            <div className="space-y-4 text-[#EDE6D8]/80 text-base leading-relaxed max-w-prose">
              {SITE_CONTENT.idea.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 gap-5">
            {SITE_CONTENT.idea.pillars.map((pillar, idx) => (
              <div
                key={pillar.index}
                style={{ transitionDelay: `${idx * 80}ms` }}
                className="rounded-[28px] p-7 bg-white/[0.02] ring-1 ring-white/10 flex items-start gap-5"
              >
                <span className="font-instrument italic text-3xl text-[#C89B3C] leading-none pt-1">
                  {pillar.index}.
                </span>
                <div>
                  <h3 className="font-instrument text-2xl text-[#EDE6D8] font-normal">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#EDE6D8]/70 leading-relaxed mt-1.5">
                    {pillar.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * 5. REEL SECTION (#reel)
 * 9:16 video/stage in a phone-shaped frame, tap-to-unmute for Urdu voiceover, poster fallback.
 */
export const ReelSection: React.FC<{
  selectedBottle: BottleContent;
  onSelectBottle: (bottle: BottleContent) => void;
}> = ({ selectedBottle, onSelectBottle }) => {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const [isMuted, setIsMuted] = useState(true);
  const [stepIndex, setStepIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const reelVideoRef = useRef<HTMLVideoElement | null>(null);

  // Play only while in view via IntersectionObserver
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setInView(entry.isIntersecting);
        if (reelVideoRef.current) {
          if (entry.isIntersecting) {
            reelVideoRef.current.play().catch(() => {});
          } else {
            reelVideoRef.current.pause();
          }
        }
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Cycle through the 4 Urdu story lines while in view
  useEffect(() => {
    if (!inView) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % SITE_CONTENT.bottles.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [inView]);

  const currentReelBottle = SITE_CONTENT.bottles[stepIndex];
  const currentUrduLine = SITE_CONTENT.reel.urduLines[stepIndex];

  // Ensure video plays when chapter switches while inView
  useEffect(() => {
    if (inView && reelVideoRef.current) {
      reelVideoRef.current.play().catch(() => {});
    }
  }, [stepIndex, inView]);

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (reelVideoRef.current) {
      reelVideoRef.current.muted = nextMuted;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (!nextMuted) {
        const utter = new SpeechSynthesisUtterance(currentUrduLine.urdu);
        utter.lang = 'ur-PK';
        utter.rate = 0.88;
        window.speechSynthesis.speak(utter);
      }
    }
  };

  return (
    <section
      id="reel"
      ref={ref}
      aria-label="9:16 Vertical Film Study"
      className="relative z-[1] py-28 md:py-40 px-6 border-t border-white/10"
    >
      <div
        className={`max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center transition-all duration-900 ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
      >
        {/* Left Copy Column */}
        <div className="lg:col-span-6 space-y-6">
          <p className="text-caption-tracked text-[#C89B3C]">
            {SITE_CONTENT.reel.eyebrow}
          </p>
          <h2 className="text-h2-scale text-[#EDE6D8] font-normal">
            {SITE_CONTENT.reel.heading}
          </h2>
          <p className="text-base text-[#EDE6D8]/75 max-w-prose leading-relaxed">
            {SITE_CONTENT.reel.subheading}
          </p>

          {/* 4-Chapter Selector */}
          <div className="grid grid-cols-2 gap-3 pt-2 max-w-md">
            {SITE_CONTENT.bottles.map((b, idx) => {
              const active = idx === stepIndex;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setStepIndex(idx);
                    onSelectBottle(b);
                  }}
                  className={`rounded-2xl p-3.5 text-left transition-all min-h-[48px] ${
                    active
                      ? 'bg-white/[0.06] ring-1 ring-[#C89B3C] text-[#EDE6D8]'
                      : 'bg-white/[0.015] ring-1 ring-white/10 text-[#EDE6D8]/65 hover:text-[#EDE6D8]'
                  }`}
                >
                  <div className="text-caption-tracked text-[#C89B3C]">
                    {b.code}
                  </div>
                  <div className="font-instrument text-xl mt-0.5">
                    {b.workingName}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: 9:16 Phone-Shaped Frame */}
        <div className="lg:col-span-6 flex justify-center">
          <div
            ref={frameRef}
            className="relative w-[290px] sm:w-[320px] aspect-[9/16] rounded-[36px] p-2.5 bg-[#121216] ring-1 ring-white/20 shadow-[0_30px_80px_rgba(0,0,0,0.85)]"
          >
            {/* Inner 9:16 Screen */}
            <div className="relative w-full h-full rounded-[28px] overflow-hidden bg-[#050505] flex flex-col justify-between p-5">
              {/* Chapter Video (switches dynamically with currentReelBottle) */}
              <video
                key={currentReelBottle.videoSrc}
                ref={reelVideoRef}
                src={currentReelBottle.videoSrc}
                poster={currentReelBottle.videoPoster}
                loop
                muted={isMuted}
                playsInline
                preload="metadata"
                className="absolute inset-0 w-full h-full object-cover"
              />

              {/* Dark Vignette Overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90"
              />

              {/* Top Reel Controls: Progress Bars + Tap-to-Unmute */}
              <div className="relative z-10 space-y-3">
                <div className="grid grid-cols-4 gap-1.5">
                  {SITE_CONTENT.bottles.map((b, i) => (
                    <div
                      key={b.id}
                      className={`h-0.5 rounded-full transition-colors ${
                        i === stepIndex ? 'bg-[#C89B3C]' : 'bg-white/25'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-white/80">
                    {currentUrduLine.code}
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    aria-label={isMuted ? 'Unmute Urdu voiceover' : 'Mute Urdu voiceover'}
                    data-testid="reel-unmute-btn"
                    className="liquid-glass rounded-full px-3.5 py-1.5 flex items-center gap-1.5 text-[11px] text-white min-h-[36px]"
                  >
                    {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    <span>{isMuted ? 'Tap to unmute' : 'Sound on'}</span>
                  </button>
                </div>
              </div>

              {/* Center Spacer (lets the real studio bottle film fill the 9:16 stage) */}
              <div className="relative z-10 my-auto" />

              {/* Bottom Urdu + English Poetic Subtitles */}
              <div className="relative z-10 text-center space-y-2 pt-2">
                <p
                  dir="rtl"
                  lang="ur"
                  className="font-urdu text-lg text-[#EDE6D8] leading-[2.0]"
                >
                  {currentUrduLine.urdu}
                </p>
                <p className="text-[11px] text-white/70 leading-snug">
                  {currentUrduLine.english}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * 6. GIFT SECTION (#gift — Cream #F3EDE2 contrast section)
 * - Shows the black magnetic gift box with gold print.
 * - Optional "Add gift box" toggle with personal card message field (max 140 chars, live counter).
 * - Unexpected detail: pure CSS/SVG ribbon that unties as the section scrolls into view.
 */
export const GiftSection: React.FC<{
  giftBoxEnabled: boolean;
  onToggleGiftBox: (enabled: boolean) => void;
  giftCardMessage: string;
  onChangeGiftCardMessage: (msg: string) => void;
}> = ({
  giftBoxEnabled,
  onToggleGiftBox,
  giftCardMessage,
  onChangeGiftCardMessage,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [untieProgress, setUntieProgress] = useState(0); // 0 = tied bow, 1 = untied ribbon

  // Scroll-driven untying ribbon progress
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setUntieProgress(1);
      return;
    }

    let rafId: number | null = null;
    const updateRibbon = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Start untying when top enters 80% of viewport, finish when top reaches 20%
      const raw = (vh * 0.82 - rect.top) / (vh * 0.62);
      const clamped = Math.min(1, Math.max(0, raw));
      setUntieProgress(clamped);
    };

    const onScroll = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateRibbon);
    };

    updateRibbon();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  // Derived ribbon geometry for smooth untying animation along the upper box seam
  const bowScaleX = 1 + untieProgress * 0.35;
  const bowScaleY = Math.max(0.45, 1 - untieProgress * 0.55);
  const bowOpacity = Math.max(0.45, 1 - untieProgress * 0.45);
  const leftTailOffset = untieProgress * 58;
  const rightTailOffset = untieProgress * 58;

  return (
    <section
      id="gift"
      ref={sectionRef}
      aria-label="The Ritual of Gifting"
      className="relative z-[1] bg-[#F3EDE2] text-[#141311] py-28 md:py-40 px-6 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: 1080p Magnetic Gift Box Unboxing Film + Scroll-Untying CSS/SVG Grosgrain Ribbon */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="relative w-full max-w-lg aspect-[16/11] rounded-[28px] bg-[#0E0E11] flex items-center justify-center shadow-[0_28px_60px_rgba(20,19,17,0.22)] overflow-hidden ring-1 ring-[#C89B3C]/45">
              {/* 1080p Full HD Magnetic Gift Box Opening Video */}
              <video
                src={MEDIA_SLOTS.giftVideo.src}
                poster={MEDIA_SLOTS.giftVideo.poster}
                muted
                autoPlay
                loop
                playsInline
                preload="metadata"
                className="absolute inset-0 w-full h-full object-cover"
              />

              {/* Subtle Vignette + Gold Foil Caption Badge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30"
              />
              <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between text-[#EDE6D8]">
                <div>
                  <span className="text-[9px] uppercase tracking-[0.3em] text-[#C89B3C] block">
                    SIGNATURE UNBOXING · 1080P
                  </span>
                  <span className="font-instrument text-2xl text-white">
                    Magnetic Satin Box & 3ml Tester Vial
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-black/70 border border-[#C89B3C]/50 text-[9px] uppercase tracking-[0.24em] text-[#C89B3C]">
                  50ml + 3ml
                </span>
              </div>

              {/* Scroll-Untying Gold Grosgrain Ribbon Overlay */}
              <div
                className="pointer-events-none absolute inset-0 z-10"
                style={{
                  transform: `translateY(${(-untieProgress * 6).toFixed(1)}px)`,
                }}
              >

                {/* Pure CSS/SVG Grosgrain Ribbon that Unties on Scroll */}
                <svg
                  viewBox="0 0 300 300"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
                >
                  {/* Horizontal Ribbon Band across top closure seam (slides open on scroll) */}
                  <line
                    x1={0 - leftTailOffset}
                    y1="66"
                    x2={142 - leftTailOffset * 0.65}
                    y2="66"
                    stroke="#C89B3C"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                  <line
                    x1={158 + rightTailOffset * 0.65}
                    y1="66"
                    x2={300 + rightTailOffset}
                    y2="66"
                    stroke="#C89B3C"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />

                  {/* Center Bow Loops (loosen and open outward with scroll) */}
                  <g
                    transform={`translate(150, 66) scale(${bowScaleX.toFixed(3)}, ${bowScaleY.toFixed(3)})`}
                    opacity={bowOpacity}
                  >
                    {/* Left Bow Loop */}
                    <path
                      d="M 0,0 C -34,-30 -56,-10 -36,14 C -22,26 -8,10 0,0 Z"
                      fill="none"
                      stroke="#C89B3C"
                      strokeWidth="5.5"
                    />
                    {/* Right Bow Loop */}
                    <path
                      d="M 0,0 C 34,-30 56,-10 36,14 C 22,26 8,10 0,0 Z"
                      fill="none"
                      stroke="#C89B3C"
                      strokeWidth="5.5"
                    />
                    {/* Left & Right Hanging Ribbon Tails */}
                    <path
                      d={`M -4,3 Q -22,${28 + untieProgress * 22} -44,${52 + untieProgress * 20}`}
                      fill="none"
                      stroke="#C89B3C"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M 4,3 Q 22,${28 + untieProgress * 22} 44,${52 + untieProgress * 20}`}
                      fill="none"
                      stroke="#C89B3C"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                    {/* Center Knot */}
                    <circle cx="0" cy="0" r="5.5" fill="#9A7223" stroke="#E2B857" strokeWidth="1.5" />
                  </g>
                </svg>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-caption-tracked text-[#141311]/60">
              <Sparkles size={13} className="text-[#9A7223]" />
              <span>
                {SITE_CONTENT.gift.ribbonCaption} ({Math.round(untieProgress * 100)}% unbound)
              </span>
            </div>
          </div>

          {/* Right: Gifting Controls & Personal Card Message (Max 140 chars) */}
          <div className="lg:col-span-6 space-y-6">
            <p className="text-caption-tracked text-[#9A7223]">
              {SITE_CONTENT.gift.eyebrow}
            </p>
            <h2 className="text-h2-scale text-[#141311] font-normal">
              {SITE_CONTENT.gift.heading}
            </h2>
            <p className="text-base text-[#141311]/75 leading-relaxed max-w-prose">
              {SITE_CONTENT.gift.body}
            </p>

            {/* Optional Add Gift Box Toggle */}
            <div className="rounded-[28px] bg-white/75 ring-1 ring-[#141311]/10 p-6 sm:p-8 space-y-5 shadow-sm">
              <label className="flex items-center justify-between gap-4 cursor-pointer select-none">
                <div className="flex items-center gap-3">
                  <Gift size={20} className="text-[#9A7223]" />
                  <div>
                    <span className="font-medium text-sm sm:text-base text-[#141311] block">
                      {SITE_CONTENT.gift.toggleLabel}
                    </span>
                    <span className="text-xs text-[#141311]/60">
                      Complimentary magnetic box, cream tissue & enclosure card
                    </span>
                  </div>
                </div>

                <input
                  type="checkbox"
                  checked={giftBoxEnabled}
                  onChange={(e) => onToggleGiftBox(e.target.checked)}
                  data-testid="gift-box-toggle"
                  className="sr-only peer"
                />
                <div className="w-12 h-7 rounded-full bg-[#141311]/15 peer-checked:bg-[#C89B3C] relative transition-colors p-1 flex items-center">
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      giftBoxEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </div>
              </label>

              {/* Personal Card Message Input (max 140 chars, live counter) */}
              {giftBoxEnabled && (
                <div className="space-y-3 pt-3 border-t border-[#141311]/10">
                  <div className="flex items-center justify-between text-xs text-[#141311]/70">
                    <label htmlFor="gift-card-input" className="font-medium">
                      Personal Card Inscription
                    </label>
                    <span
                      data-testid="gift-char-counter"
                      className="font-mono text-[11px]"
                    >
                      {giftCardMessage.length} / {SITE_CONTENT.gift.maxChars}
                    </span>
                  </div>

                  <textarea
                    id="gift-card-input"
                    rows={3}
                    maxLength={SITE_CONTENT.gift.maxChars}
                    value={giftCardMessage}
                    onChange={(e) =>
                      onChangeGiftCardMessage(
                        e.target.value.slice(0, SITE_CONTENT.gift.maxChars)
                      )
                    }
                    placeholder={SITE_CONTENT.gift.cardPlaceholder}
                    className="w-full rounded-2xl bg-[#F3EDE2]/70 ring-1 ring-[#141311]/15 p-3.5 text-sm text-[#141311] placeholder:text-[#141311]/40 focus:outline-none focus:ring-[#9A7223]"
                  />

                  {/* Live Foil Card Preview */}
                  <div className="rounded-2xl bg-[#FAF7F0] border border-[#C89B3C]/45 p-5 text-center space-y-2">
                    <div className="text-[9px] uppercase tracking-[0.28em] text-[#9A7223]">
                      SCENT NO. N9E · ARCHIVE CARD
                    </div>
                    <p className="font-instrument italic text-xl text-[#141311] min-h-[28px]">
                      {giftCardMessage.trim()
                        ? `“${giftCardMessage.trim()}”`
                        : '“Wear it once. Be remembered.”'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* =====================================================================
            THE 3ML TESTER TRIAL RITUAL (Highlighted with real vial photo)
           ===================================================================== */}
        <div className="mt-16 sm:mt-24 rounded-[32px] bg-[#EAE2D3] border border-[#141311]/10 p-6 sm:p-12 overflow-hidden shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: Real 3ml Experience Tester Vial Photo */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="relative w-full max-w-sm aspect-[4/5] rounded-[24px] overflow-hidden bg-[#0A0A0E] shadow-xl ring-1 ring-[#C89B3C]/50">
                <img
                  src="/photos/tester-vial-3ml.jpg"
                  alt="3ml N9E Experience Tester Vial (Experience Elegance · 0370-6041253)"
                  className="w-full h-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                  <div>
                    <span className="text-[8.5px] uppercase tracking-[0.25em] text-[#C89B3C] block">
                      TESTER ARCHIVE
                    </span>
                    <span className="font-instrument text-lg text-white">
                      3ml N9E Experience Vial
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-black/70 border border-[#C89B3C]/40 text-[9px] text-[#C89B3C]">
                    Complimentary
                  </span>
                </div>
              </div>
              <p className="mt-3 text-center text-xs text-[#141311]/60 font-mono">
                0370-6041253 · EXPERIENCE ELEGANCE
              </p>
            </div>

            {/* Right: The 3-Step Trial Ritual */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-caption-tracked text-[#9A7223] mb-2">
                  THE TRIAL PRIVILEGE
                </p>
                <h3 className="font-instrument text-3xl sm:text-4xl text-[#141311] font-normal">
                  Experience on skin before breaking the 50ml seal.
                </h3>
                <p className="mt-3 text-sm sm:text-base text-[#141311]/75 leading-relaxed">
                  Perfume is an intimate dialogue with skin warmth. That is why every Scent No. N9E 50ml order includes a complimentary 3ml Experience Tester Vial nestled beside your sealed box.
                </p>
              </div>

              {/* 3 Step Ritual Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="rounded-2xl bg-white/70 p-4 border border-[#141311]/10 space-y-1.5">
                  <span className="font-instrument italic text-2xl text-[#9A7223]">01.</span>
                  <h4 className="font-medium text-xs text-[#141311] uppercase tracking-wider">Unpack Vial</h4>
                  <p className="text-xs text-[#141311]/70 leading-relaxed">
                    Remove the 3ml tester vial upon delivery while keeping your 50ml collector box unsealed.
                  </p>
                </div>
                <div className="rounded-2xl bg-white/70 p-4 border border-[#141311]/10 space-y-1.5">
                  <span className="font-instrument italic text-2xl text-[#9A7223]">02.</span>
                  <h4 className="font-medium text-xs text-[#141311] uppercase tracking-wider">Wear All Day</h4>
                  <p className="text-xs text-[#141311]/70 leading-relaxed">
                    Spray on pulse points. Evaluate sillage and dry-down through dusk and changing air.
                  </p>
                </div>
                <div className="rounded-2xl bg-white/70 p-4 border border-[#141311]/10 space-y-1.5">
                  <span className="font-instrument italic text-2xl text-[#9A7223]">03.</span>
                  <h4 className="font-medium text-xs text-[#141311] uppercase tracking-wider">7-Day Guarantee</h4>
                  <p className="text-xs text-[#141311]/70 leading-relaxed">
                    If it is not your signature, return or exchange the sealed 50ml flacon within 7 days. [CONFIRM]
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================================
            GIFTING & PACKAGING LOOKBOOK (Real photographs of Box, Tube & Vial)
           ===================================================================== */}
        <div className="mt-16 sm:mt-24 pt-12 border-t border-[#141311]/15">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-caption-tracked text-[#9A7223] mb-1">
                PACKAGING ARCHITECTURE
              </p>
              <h3 className="font-instrument text-3xl sm:text-4xl text-[#141311] font-normal">
                The Gifting Lookbook
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#141311]/70 max-w-sm">
              Explore the tactile materials of N9E: matte black rigid collector boxes, cylindrical presentation tubes, and gold hot-stamped accents.
            </p>
          </div>

          {/* Lookbook Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SITE_CONTENT.gift.lookbook.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl overflow-hidden bg-white/80 border border-[#141311]/10 flex flex-col shadow-sm group hover:shadow-md transition-shadow"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#0A0A0E]">
                  <img
                    src={item.photo}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-sm text-[8.5px] uppercase tracking-wider text-[#C89B3C] border border-[#C89B3C]/30">
                    Official Photo
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-1.5">
                  <h4 className="font-instrument text-xl text-[#141311] font-normal">
                    {item.title}
                  </h4>
                  <p className="text-xs text-[#141311]/70 leading-relaxed">
                    {item.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
