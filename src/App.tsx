import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Instagram,
  MessageCircle,
  Mail,
  Menu,
  X,
  Check,
} from 'lucide-react';
import {
  SITE_CONTENT,
  BottleContent,
  HERO_VIDEO_SRC,
  HERO_VIDEO_OFFSET_Y,
  buildWhatsAppUrl,
  trackEvent,
} from './content';
import { BOTTLE_CUTOUTS, MOOD_ASSETS } from './media';
import {
  GoldRibbonScrollLine,
  CollectionSection,
  ProductDetailOverlay,
  TheIdeaSection,
  ReelSection,
  GiftSection,
} from './components/Stage2Sections';
import { TopScrollProgressBar } from './components/TopScrollProgressBar';
import {
  FindYourN9EQuiz,
  FaqSection,
  AboutContactSection,
  CartAndCheckoutDrawer,
  PolicyModal,
  EditorialFooter,
  StickyMobileBuyBar,
  PolicyKey,
} from './components/Stage3Sections';

/**
 * CutoutBottleImage: Renders the transparent bottle cutout with skeleton shimmer,
 * automatic fallback from .png to .svg if .png is not yet uploaded,
 * soft contact shadow, faint floor reflection, and sampled-color rim glow.
 */
const CutoutBottleImage: React.FC<{
  slot: (typeof BOTTLE_CUTOUTS)[number];
  parallaxOffset: { x: number; y: number };
}> = ({ slot, parallaxOffset }) => {
  const [imgSrc, setImgSrc] = useState<string>(slot.svgFallbackSrc);
  const [loaded, setLoaded] = useState<boolean>(false);

  // Check if user has dropped a custom .png cutout into /public/cutouts/
  useEffect(() => {
    let active = true;
    const probe = new Image();
    probe.onload = () => {
      if (active) setImgSrc(slot.pngSrc);
    };
    probe.onerror = () => {
      if (active) setImgSrc(slot.svgFallbackSrc);
    };
    probe.src = slot.pngSrc;
    return () => {
      active = false;
    };
  }, [slot.pngSrc, slot.svgFallbackSrc]);

  const tx = parallaxOffset.x * slot.parallaxFactor;
  const ty = parallaxOffset.y * (slot.parallaxFactor * 0.6);

  return (
    <a
      href={`#no-${slot.number}`}
      aria-label={`Inspect Scent No. ${slot.number}`}
      className={`group relative flex flex-col items-center select-none focus:outline-none ${slot.staggerTranslateY}`}
      style={{
        transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`,
        transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Sampled Bottle Color Rim Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1 top-6 bottom-6 rounded-full blur-2xl opacity-55 group-hover:opacity-85 transition-opacity duration-500"
        style={{
          background: `radial-gradient(circle, ${slot.rimGlowRgba} 0%, rgba(5,5,5,0) 72%)`,
        }}
      />

      {/* Bottle Cutout Container (18vw on mobile, capped cleanly on desktop) */}
      <div className="relative w-[18vw] max-w-[116px] sm:max-w-[128px] aspect-[2/3] flex items-center justify-center">
        {!loaded && (
          <div
            aria-hidden="true"
            className="absolute inset-3 rounded-2xl skeleton-shimmer"
          />
        )}
        <img
          src={imgSrc}
          alt={slot.alt}
          width={slot.width}
          height={slot.height}
          loading="eager"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`w-full h-full object-contain drop-shadow-[0_14px_22px_rgba(0,0,0,0.85)] transition-transform duration-500 group-hover:-translate-y-1.5 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      {/* Soft Contact Shadow */}
      <div
        aria-hidden="true"
        className="w-[72%] h-2.5 rounded-full bg-black/90 blur-[5px] -mt-1.5"
      />

      {/* Faint Floor Reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none w-[18vw] max-w-[116px] sm:max-w-[128px] h-4 overflow-hidden opacity-[0.14] -mt-1"
      >
        <img
          src={imgSrc}
          alt=""
          width={slot.width}
          height={slot.height}
          className="w-full object-contain scale-y-[-1] blur-[1.5px] -translate-y-[78%]"
        />
      </div>

      {/* Subtle Catalogue Number Caption */}
      <span className="text-caption-tracked text-white/60 group-hover:text-[#EDE6D8] transition-colors mt-0.5">
        No. {slot.number}
      </span>
    </a>
  );
};

export default function App() {
  // Mobile menu state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Selected bottle for full-page color-world wash (600ms)
  const [selectedBottle, setSelectedBottle] = useState<BottleContent>(SITE_CONTENT.bottles[0]);
  // Product Detail Overlay (#no-01 ... #no-04 deep links)
  const [overlayBottle, setOverlayBottle] = useState<BottleContent | null>(null);

  // Cart item counts persisted in localStorage with try/catch fallback
  const [cartQuantities, setCartQuantities] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('n9e_stage2_cart');
      if (saved) return JSON.parse(saved);
    } catch {
      // localStorage blocked in preview frame; use in-memory fallback
    }
    return {};
  });

  // Gift ritual state (Stage 2)
  const [giftBoxEnabled, setGiftBoxEnabled] = useState<boolean>(true);
  const [giftCardMessage, setGiftCardMessage] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Stage 3 state: Cart drawer, Policy modal, and EN/Urdu i18n toggle
  const [cartDrawerOpen, setCartDrawerOpen] = useState<boolean>(false);
  const [activePolicy, setActivePolicy] = useState<PolicyKey>(null);
  const [lang, setLang] = useState<'en' | 'ur'>('en');

  // Email bar state
  const [email, setEmail] = useState('');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'error' | 'submitted'>('idle');
  const [emailErrorText, setEmailErrorText] = useState('');

  // Video vs Poster fallback state
  const [usePosterFallback, setUsePosterFallback] = useState<boolean>(() => !HERO_VIDEO_SRC);

  // Subtle mouse/scroll parallax state for the bottle row
  const [parallax, setParallax] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const reducedMotionRef = useRef<boolean>(false);

  // Seamless video loop refs (custom rAF fade system, zero CSS transitions)
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fadingOutRef = useRef<boolean>(false);
  const rafIdRef = useRef<number | null>(null);
  const loopTimeoutRef = useRef<number | null>(null);
  const currentOpacityRef = useRef<number>(0);

  // Detect reduced motion & Data Saver
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;

    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (mq.matches || conn?.saveData || !HERO_VIDEO_SRC) {
      setUsePosterFallback(true);
    }

    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      if (e.matches) {
        setUsePosterFallback(true);
        setParallax({ x: 0, y: 0 });
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Custom requestAnimationFrame video opacity fader (500ms, resumes from current opacity, never snaps)
  const animateVideoOpacity = (targetOpacity: number, durationMs = 500) => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    const videoEl = videoRef.current;
    if (!videoEl) return;

    const startOpacity = currentOpacityRef.current;
    const delta = targetOpacity - startOpacity;
    if (Math.abs(delta) < 0.005) {
      currentOpacityRef.current = targetOpacity;
      videoEl.style.opacity = String(targetOpacity);
      return;
    }

    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const nextOpacity = startOpacity + delta * progress;
      currentOpacityRef.current = nextOpacity;
      if (videoRef.current) {
        videoRef.current.style.opacity = String(nextOpacity);
      }
      if (progress < 1) {
        rafIdRef.current = requestAnimationFrame(step);
      } else {
        rafIdRef.current = null;
      }
    };

    rafIdRef.current = requestAnimationFrame(step);
  };

  // Attach seamless loop listeners when HERO_VIDEO_SRC is active
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || usePosterFallback || !HERO_VIDEO_SRC) return;

    videoEl.style.opacity = '0';
    currentOpacityRef.current = 0;
    fadingOutRef.current = false;

    const handleLoadedData = () => {
      const playPromise = videoEl.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            fadingOutRef.current = false;
            animateVideoOpacity(1, 500);
          })
          .catch(() => {
            // Autoplay blocked (e.g. Low Power Mode / Instagram in-app browser) -> degrade to poster
            setUsePosterFallback(true);
          });
      }
    };

    const handleTimeUpdate = () => {
      if (!videoEl.duration || Number.isNaN(videoEl.duration)) return;
      const remaining = videoEl.duration - videoEl.currentTime;
      if (remaining <= 0.55 && !fadingOutRef.current) {
        fadingOutRef.current = true;
        animateVideoOpacity(0, 500);
      }
    };

    const handleEnded = () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      currentOpacityRef.current = 0;
      videoEl.style.opacity = '0';

      if (loopTimeoutRef.current !== null) {
        window.clearTimeout(loopTimeoutRef.current);
      }
      loopTimeoutRef.current = window.setTimeout(() => {
        if (!videoRef.current) return;
        videoRef.current.currentTime = 0;
        fadingOutRef.current = false;
        videoRef.current
          .play()
          .then(() => {
            animateVideoOpacity(1, 500);
          })
          .catch(() => {
            setUsePosterFallback(true);
          });
      }, 100);
    };

    const handleError = () => {
      setUsePosterFallback(true);
    };

    videoEl.addEventListener('loadeddata', handleLoadedData);
    videoEl.addEventListener('timeupdate', handleTimeUpdate);
    videoEl.addEventListener('ended', handleEnded);
    videoEl.addEventListener('error', handleError);

    return () => {
      videoEl.removeEventListener('loadeddata', handleLoadedData);
      videoEl.removeEventListener('timeupdate', handleTimeUpdate);
      videoEl.removeEventListener('ended', handleEnded);
      videoEl.removeEventListener('error', handleError);
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
      if (loopTimeoutRef.current !== null) window.clearTimeout(loopTimeoutRef.current);
    };
  }, [usePosterFallback]);

  // Subtle mouse/scroll parallax for the bottle row (disabled on reduced motion)
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (reducedMotionRef.current) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setParallax({ x: nx, y: ny });
    };

    const handleScroll = () => {
      if (reducedMotionRef.current) return;
      const sy = Math.min(1, window.scrollY / 500);
      setParallax((prev) => ({ ...prev, y: sy }));
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!isValid) {
      setEmailStatus('error');
      setEmailErrorText(SITE_CONTENT.hero.emailError);
      return;
    }
    setEmailStatus('submitted');
    setEmailErrorText('');
  };

  const handleSmoothScrollToCollection = () => {
    const target = document.getElementById('collection');
    if (target) {
      target.scrollIntoView({ behavior: reducedMotionRef.current ? 'auto' : 'smooth' });
    }
  };

  // Sync selected bottle color-world wash to :root CSS variables (600ms transition)
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--active-world-color', selectedBottle.sampledHex);
    root.style.setProperty('--active-world-wash', selectedBottle.pageWashRgba);
  }, [selectedBottle]);

  // Deep link handler for #no-01 ... #no-04
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.toLowerCase();
      const matched = SITE_CONTENT.bottles.find((b) => b.hash === hash);
      if (matched) {
        setSelectedBottle(matched);
        setOverlayBottle(matched);
      } else if (hash === '' || hash === '#collection') {
        setOverlayBottle(null);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  // Persist cart quantities in localStorage inside try/catch
  useEffect(() => {
    try {
      localStorage.setItem('n9e_stage2_cart', JSON.stringify(cartQuantities));
    } catch {
      // ignore in restricted iframe
    }
  }, [cartQuantities]);

  const totalCartCount = Object.values(cartQuantities).reduce((sum, q) => sum + q, 0);

  const handleOpenBottleOverlay = (bottle: BottleContent) => {
    setSelectedBottle(bottle);
    setOverlayBottle(bottle);
    trackEvent('view_item', {
      bottleId: bottle.id,
      workingName: bottle.workingName,
      pricePkr: bottle.pricePkr,
    });
    try {
      window.history.replaceState(null, '', bottle.hash);
    } catch {
      // ignore
    }
  };

  const handleCloseBottleOverlay = () => {
    setOverlayBottle(null);
    try {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    } catch {
      // ignore
    }
  };

  const handleAddToBag = (bottle: BottleContent) => {
    setCartQuantities((prev) => ({
      ...prev,
      [bottle.id]: (prev[bottle.id] || 0) + 1,
    }));
    trackEvent('add_to_cart', {
      bottleId: bottle.id,
      workingName: bottle.workingName,
      pricePkr: bottle.pricePkr,
    });
    setToastMessage(`${bottle.code} · ${bottle.workingName} added to bag`);
    window.setTimeout(() => setToastMessage(null), 2600);
  };

  const handleUpdateQuantity = (bottleId: string, newQty: number) => {
    setCartQuantities((prev) => {
      const next = { ...prev };
      if (newQty <= 0) {
        delete next[bottleId];
      } else {
        next[bottleId] = newQty;
      }
      return next;
    });
  };

  const handleClearCart = () => {
    setCartQuantities({});
  };

  const whatsappDirectUrl = buildWhatsAppUrl(
    'Assalam-o-Alaikum Scent No. N9E Fragrance, I would like to inquire about ordering a 50ml Eau de Parfum.'
  );

  return (
    <div
      className="text-[#EDE6D8] min-h-[100dvh] selection:bg-[#C89B3C] selection:text-[#050505] transition-colors duration-700 relative"
      style={{
        backgroundColor: '#050505',
        backgroundImage: `radial-gradient(circle at 50% 38%, var(--active-world-wash) 0%, rgba(5,5,5,0.96) 65%, #050505 100%)`,
      }}
    >
      {/* Thin Gold Progress Bar at the very top of viewport (z-index: 100) */}
      <TopScrollProgressBar />

      {/* Thin Gold Ribbon Line that draws down the page on scroll (z-index: 5) */}
      <GoldRibbonScrollLine />

      {/* Toast Notification (z-index: 60) */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-[60] liquid-glass bg-[#0B0B0E]/90 rounded-full px-5 py-3 text-xs tracking-wider uppercase text-[#EDE6D8] flex items-center gap-2.5 shadow-2xl"
        >
          <Check size={14} className="text-[#C89B3C]" />
          <span>{toastMessage}</span>
        </div>
      )}
      {/* =====================================================================
          HERO SECTION (Stage 1 — Exact Spec)
          Outer container: min-h-[100dvh] bg-black overflow-hidden, one full-screen flex column
         ===================================================================== */}
      <section
        aria-label="Scent No. N9E Fragrance Hero"
        className="relative min-h-[100dvh] bg-black overflow-hidden flex flex-col justify-between"
        style={{ '--hero-offset-y': HERO_VIDEO_OFFSET_Y } as React.CSSProperties}
      >
        {/* Background Video or Slow-Zoom Poster Fallback (translate-y configurable in content.ts, default 17%) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {!usePosterFallback && HERO_VIDEO_SRC ? (
            <video
              ref={videoRef}
              src={HERO_VIDEO_SRC}
              poster={MOOD_ASSETS.heroPoster.src}
              muted
              autoPlay
              playsInline
              className="absolute inset-x-0 -top-[20%] w-full h-[120%] object-cover"
              style={{
                transform: `translateY(${HERO_VIDEO_OFFSET_Y})`,
                opacity: 0,
              }}
            />
          ) : (
            <img
              src={MOOD_ASSETS.heroPoster.src}
              alt=""
              width={MOOD_ASSETS.heroPoster.width}
              height={MOOD_ASSETS.heroPoster.height}
              fetchPriority="high"
              className="absolute inset-x-0 -top-[20%] w-full h-[120%] object-cover animate-poster-zoom"
              style={{
                transform: `translateY(${HERO_VIDEO_OFFSET_Y})`,
              }}
            />
          )}

          {/* Soft dark gradient scrim behind text for WCAG AA contrast */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(5,5,5,0.76) 0%, rgba(5,5,5,0.52) 42%, rgba(5,5,5,0.78) 78%, rgba(5,5,5,0.96) 100%)',
            }}
          />
        </div>

        {/* Navigation (relative z-20, pl-6 pr-6 py-6) */}
        <header className="relative z-20 pl-6 pr-6 py-6">
          <nav
            aria-label="Primary Navigation"
            className="liquid-glass rounded-full px-6 py-3 flex items-center justify-between max-w-5xl mx-auto"
          >
            {/* Left: N9E wordmark + desktop links */}
            <div className="flex items-center gap-8">
              <a
                href="#"
                aria-label="Scent No. N9E Fragrance Home"
                className="flex flex-col items-start leading-none group"
              >
                <span className="text-white font-semibold text-lg tracking-[0.14em]">
                  {SITE_CONTENT.brand.shortName}
                </span>
                <span className="text-[8px] uppercase tracking-[0.32em] text-white/65 mt-0.5">
                  {SITE_CONTENT.brand.descriptor}
                </span>
              </a>

              <div className="hidden md:flex items-center gap-7">
                {SITE_CONTENT.nav.links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className="text-white/80 hover:text-white text-sm font-medium transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            {/* Right: Language toggle + Cart (0) as plain white text + Order on WhatsApp liquid-glass pill + Mobile Menu trigger */}
            <div className="flex items-center gap-3 sm:gap-5">
              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'en' ? 'ur' : 'en'))}
                aria-label="Toggle language between English and Urdu"
                data-testid="lang-toggle-btn"
                className="text-white/75 hover:text-white text-xs font-medium min-h-[44px] px-2 flex items-center gap-1"
              >
                <span>{lang === 'en' ? 'EN' : 'UR'}</span>
                <span className="text-white/40">/</span>
                <span className="font-urdu text-[11px]">{lang === 'en' ? 'اردو' : 'English'}</span>
              </button>

              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                data-testid="nav-cart-btn"
                aria-label={`Shopping Cart, ${totalCartCount} items`}
                className="text-white text-sm font-medium min-h-[44px] px-2 flex items-center"
              >
                Cart ({totalCartCount})
              </button>

              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'hero_nav' })}
                className="hidden sm:inline-flex items-center justify-center liquid-glass rounded-full px-6 py-2 text-sm font-medium text-white btn-press min-h-[40px]"
              >
                {SITE_CONTENT.hero.whatsappCta}
              </a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="md:hidden liquid-glass rounded-full p-2.5 text-white/90 hover:text-white min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </nav>

          {/* Compact Mobile Navigation Drawer */}
          {mobileMenuOpen && (
            <div className="md:hidden mt-3 max-w-5xl mx-auto rounded-[28px] p-5 liquid-glass bg-[#0A0A0C]/90 flex flex-col gap-3">
              {SITE_CONTENT.nav.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-white/85 hover:text-white text-sm font-medium py-2 px-3 rounded-lg"
                >
                  {link.label}
                </a>
              ))}
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-glass rounded-full px-6 py-2.5 text-center text-sm font-medium text-white mt-1"
              >
                {SITE_CONTENT.hero.whatsappCta}
              </a>
            </div>
          )}
        </header>

        {/* Hero Content (relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-12 text-center -translate-y-[20%]) */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-12 text-center -translate-y-[10%] sm:-translate-y-[16%] md:-translate-y-[20%]">
          <h1
            style={{ fontFamily: "'Instrument Serif', serif" }}
            className="text-5xl md:text-6xl lg:text-7xl text-white mb-8 tracking-tight font-normal"
          >
            {SITE_CONTENT.hero.headingPrefix}
            <em className="italic font-normal">{SITE_CONTENT.hero.headingItalicWord}</em>
          </h1>

          <div className="max-w-xl w-full space-y-4">
            {/* Email Bar */}
            {emailStatus === 'submitted' ? (
              <div
                role="status"
                aria-live="polite"
                className="liquid-glass rounded-full px-6 py-3.5 flex items-center justify-center gap-2.5 text-white text-sm"
              >
                <Check size={16} className="text-[#C89B3C]" />
                <span>{SITE_CONTENT.hero.emailThankYou}</span>
              </div>
            ) : (
              <form
                onSubmit={handleEmailSubmit}
                noValidate
                className="liquid-glass rounded-full pl-6 pr-2 py-2 flex items-center gap-3"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailStatus === 'error') setEmailStatus('idle');
                  }}
                  placeholder={SITE_CONTENT.hero.emailPlaceholder}
                  aria-label={SITE_CONTENT.hero.emailPlaceholder}
                  aria-invalid={emailStatus === 'error'}
                  className="flex-1 bg-transparent text-white placeholder:text-white/40 text-sm focus:outline-none min-w-0"
                />
                <button
                  type="submit"
                  aria-label={SITE_CONTENT.hero.emailButtonAriaLabel}
                  className="bg-white rounded-full p-3 text-black hover:bg-white/90 transition-transform btn-press shrink-0 flex items-center justify-center min-w-[44px] min-h-[44px]"
                >
                  <ArrowRight size={20} />
                </button>
              </form>
            )}

            {emailStatus === 'error' && (
              <p role="alert" className="text-xs text-[#D98278]">
                {emailErrorText}
              </p>
            )}

            {/* Subtitle */}
            <p className="text-white text-sm">
              {SITE_CONTENT.hero.offerSubtitle}
            </p>

            {/* Centered Explore the Collection CTA */}
            <div className="pt-1 flex justify-center">
              <button
                type="button"
                onClick={handleSmoothScrollToCollection}
                className="liquid-glass rounded-full px-8 py-3 text-sm font-medium text-white btn-press min-h-[44px]"
              >
                {SITE_CONTENT.hero.exploreCta}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Stack: Cutout Bottle Row + Footer Icons */}
        <div className="relative z-10 flex flex-col items-center w-full">
          {/* Four Transparent Cutouts Row (anchored above footer icons, hidden if viewport height < 700px) */}
          <div
            aria-label="Scent No. N9E Four Numbered Bottles"
            className="hero-bottle-row-guard w-full max-w-3xl mx-auto px-3 sm:px-6 pb-4 flex items-end justify-center gap-3 sm:gap-8 md:gap-12 -mt-6 sm:-mt-10"
          >
            {BOTTLE_CUTOUTS.map((slot) => (
              <CutoutBottleImage
                key={slot.number}
                slot={slot}
                parallaxOffset={parallax}
              />
            ))}
          </div>

          {/* Footer Icons (relative z-10 flex justify-center gap-4 pb-12) */}
          <div className="relative z-10 flex justify-center gap-4 pb-12 pt-2">
            <a
              href={SITE_CONTENT.contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Scent No. N9E on Instagram"
              className="liquid-glass rounded-full p-4 text-white/80 hover:text-white hover:bg-white/5 transition-colors btn-press min-w-[48px] min-h-[48px] flex items-center justify-center"
            >
              <Instagram size={20} />
            </a>
            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Order or chat with Scent No. N9E on WhatsApp"
              className="liquid-glass rounded-full p-4 text-white/80 hover:text-white hover:bg-white/5 transition-colors btn-press min-w-[48px] min-h-[48px] flex items-center justify-center"
            >
              <MessageCircle size={20} />
            </a>
            <a
              href={SITE_CONTENT.contact.emailLink}
              aria-label={`Email Scent No. N9E at ${SITE_CONTENT.contact.email}`}
              className="liquid-glass rounded-full p-4 text-white/80 hover:text-white hover:bg-white/5 transition-colors btn-press min-w-[48px] min-h-[48px] flex items-center justify-center"
            >
              <Mail size={20} />
            </a>
          </div>
        </div>
      </section>

      {/* =====================================================================
          STAGE 2 SECTIONS: Collection, The Idea, 9:16 Reel, Cream Gift Ritual
         ===================================================================== */}
      <main>
        <CollectionSection
          selectedBottle={selectedBottle}
          onSelectBottle={setSelectedBottle}
          onOpenOverlay={handleOpenBottleOverlay}
          onAddToBag={handleAddToBag}
        />

        <TheIdeaSection />

        <ReelSection
          selectedBottle={selectedBottle}
          onSelectBottle={setSelectedBottle}
        />

        <GiftSection
          giftBoxEnabled={giftBoxEnabled}
          onToggleGiftBox={setGiftBoxEnabled}
          giftCardMessage={giftCardMessage}
          onChangeGiftCardMessage={setGiftCardMessage}
        />

        {/* =====================================================================
            STAGE 3 SECTIONS: Quiz + Scent Card, Cream FAQ, About & Contact
           ===================================================================== */}
        <FindYourN9EQuiz
          lang={lang}
          onSelectBottle={setSelectedBottle}
          onAddToBag={handleAddToBag}
        />

        <FaqSection lang={lang} />

        <AboutContactSection
          lang={lang}
          onOpenPolicy={setActivePolicy}
        />
      </main>

      {/* Editorial Footer */}
      <EditorialFooter onOpenPolicy={setActivePolicy} />

      {/* Sticky Mobile Buy Bar */}
      <StickyMobileBuyBar
        selectedBottle={selectedBottle}
        totalCartCount={totalCartCount}
        onAddToBag={handleAddToBag}
        onOpenCart={() => setCartDrawerOpen(true)}
      />

      {/* Product Detail Overlay (Mobile Bottom Sheet / Desktop Side Panel, #no-01..#no-04) */}
      <ProductDetailOverlay
        bottle={overlayBottle}
        onClose={handleCloseBottleOverlay}
        onNavigateBottle={handleOpenBottleOverlay}
        onAddToBag={handleAddToBag}
      />

      {/* Cart Drawer & Single-Step Guest Checkout */}
      <CartAndCheckoutDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        cartQuantities={cartQuantities}
        onUpdateQuantity={handleUpdateQuantity}
        giftBoxEnabled={giftBoxEnabled}
        onToggleGiftBox={setGiftBoxEnabled}
        giftCardMessage={giftCardMessage}
        onChangeGiftCardMessage={setGiftCardMessage}
        onClearCart={handleClearCart}
      />

      {/* Short Policy Modal (Shipping, Returns, Privacy [CONFIRM]) */}
      <PolicyModal
        activePolicy={activePolicy}
        onClose={() => setActivePolicy(null)}
      />
    </div>
  );
}
