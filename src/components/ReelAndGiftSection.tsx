import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, Gift, Check } from 'lucide-react';
import { BRAND_CONFIG, SCENT_VARIANTS, ScentVariant } from '../content/config';
import { BottleRenderer, BottlePresentationMode } from './BottleRenderer';

interface ReelAndGiftSectionProps {
  lang: 'en' | 'ur';
  activeVariant: ScentVariant;
  giftMessage: string;
  onGiftMessageChange: (msg: string) => void;
  onAddToCart: (variant: ScentVariant, qty: number) => void;
}

export const ReelAndGiftSection: React.FC<ReelAndGiftSectionProps> = ({
  lang,
  activeVariant,
  giftMessage,
  onGiftMessageChange,
  onAddToCart,
}) => {
  // Reel state
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [reelStep, setReelStep] = useState(0);
  const [giftBoxMode, setGiftBoxMode] = useState<BottlePresentationMode>('magnetic-box');
  const [giftSavedToast, setGiftSavedToast] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Cycle through the 4 bottles in the 9:16 Reel showcase
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setReelStep((prev) => (prev + 1) % SCENT_VARIANTS.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const currentReelVariant = SCENT_VARIANTS[reelStep];
  const currentSubtitle =
    BRAND_CONFIG.reelSection.englishSubtitles[
      reelStep % BRAND_CONFIG.reelSection.englishSubtitles.length
    ];

  const handleToggleAudio = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    // If an external Urdu voiceover MP3 exists in /audio/urdu-reel-voiceover.mp3, play/mute it
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
      if (!nextMuted) {
        audioRef.current.play().catch(() => {
          // Fallback to Web Speech API Urdu narration if MP3 is not yet dropped in
        });
      } else {
        audioRef.current.pause();
      }
    }

    // Also trigger Web Speech API Urdu narration fallback when unmuted in browsers that support it
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (!nextMuted) {
        const utterance = new SpeechSynthesisUtterance(
          BRAND_CONFIG.reelSection.urduTranscript
        );
        utterance.lang = 'ur-PK';
        utterance.rate = 0.9;
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  const handleSaveGiftNote = (e: React.FormEvent) => {
    e.preventDefault();
    setGiftSavedToast(true);
    setTimeout(() => setGiftSavedToast(false), 2500);
  };

  return (
    <>
      {/* SECTION 5: THE REEL (9:16 Vertical Film with Tap-to-Unmute Urdu Voiceover) */}
      <section
        id="the-reel"
        className="py-20 sm:py-28 px-4 sm:px-8 border-t border-white/10"
        aria-labelledby="reel-heading"
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left: 9:16 Vertical Exhibition Reel Frame */}
          <div className="lg:col-span-5 flex justify-center">
            <div
              className="relative w-[290px] sm:w-[330px] aspect-[9/16] border border-[#C89B3C]/40 overflow-hidden shadow-2xl flex flex-col justify-between p-5 transition-colors duration-700"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${currentReelVariant.colors.primary}55 0%, ${currentReelVariant.colors.pageWash} 60%, #0A0A0A 100%)`,
              }}
            >
              {/* Optional user-supplied Urdu voiceover audio track from ZIP */}
              <audio
                ref={audioRef}
                src="/audio/urdu-voiceover.mp3"
                loop
                muted={isMuted}
                preload="none"
              />

              {/* Top Reel Bar */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="text-[11px] font-mono-tabular uppercase tracking-widest text-[#E2B857]">
                  N9E ARCHIVE · 9:16
                </div>
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  aria-label={isPlaying ? 'Pause Reel' : 'Play Reel'}
                  className="p-2 bg-black/50 border border-white/15 text-[#F4EFE6] hover:border-[#C89B3C]"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Center Animated Bottle & Gift Box Exhibition */}
              <div className="relative z-10 my-auto">
                <BottleRenderer
                  variant={currentReelVariant}
                  mode={reelStep % 2 === 1 ? 'magnetic-box' : 'flacon'}
                  interactiveTilt={false}
                  size="card"
                />
              </div>

              {/* Bottom Urdu Voiceover Subtitle & Tap-to-Unmute Control */}
              <div className="relative z-10 space-y-3 bg-gradient-to-t from-black/90 via-black/60 to-transparent -mx-5 -mb-5 p-5">
                <div
                  dir="rtl"
                  className="font-urdu text-sm text-[#F4EFE6] text-right"
                >
                  {currentSubtitle.ur}
                </div>
                <div className="text-xs text-[#A39E93]">
                  {currentSubtitle.text}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/15">
                  <button
                    type="button"
                    onClick={handleToggleAudio}
                    data-testid="reel-unmute-button"
                    className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#C89B3C] text-[#0A0A0A] text-xs font-semibold uppercase tracking-wider hover:bg-[#E2B857] transition-colors whitespace-nowrap"
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="w-4 h-4" />
                        <span>Tap to Unmute (Urdu VO)</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4" />
                        <span>Urdu Voiceover Active</span>
                      </>
                    )}
                  </button>
                  <span className="text-xs font-mono-tabular text-[#E2B857]">
                    {currentReelVariant.exhibitCode}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Editorial Copy & Voiceover Transcript */}
          <div className="lg:col-span-7 space-y-6">
            <div className="text-xs font-mono-tabular uppercase tracking-[0.3em] text-[#C89B3C]">
              {BRAND_CONFIG.reelSection.kicker}
            </div>
            <h2
              id="reel-heading"
              className={`text-3xl sm:text-5xl font-display font-semibold text-[#F4EFE6] ${
                lang === 'ur' ? 'font-urdu' : ''
              }`}
            >
              {lang === 'ur'
                ? BRAND_CONFIG.reelSection.titleUr
                : BRAND_CONFIG.reelSection.title}
            </h2>
            <p className="text-sm sm:text-base text-[#A39E93] leading-relaxed">
              {lang === 'ur'
                ? BRAND_CONFIG.reelSection.subtitleUr
                : BRAND_CONFIG.reelSection.subtitle}
            </p>

            {/* Urdu Voiceover Script Block */}
            <div className="border border-white/10 bg-[#111114]/90 p-6 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono-tabular text-[#C89B3C]">
                <span>URDU VOICEOVER NARRATION</span>
                <span>ASIA/KARACHI ARCHIVE</span>
              </div>
              <p
                dir="rtl"
                className="font-urdu text-lg sm:text-xl text-[#F4EFE6] text-right"
              >
                ”{BRAND_CONFIG.reelSection.urduTranscript}“
              </p>
              <p className="text-xs text-[#A39E93] italic">
                “Scent No. N9E Fragrance — a new expression of elegance. Four distinct flacons, signature magnetic gift box, and a captivating trail that completes your presence.”
              </p>
            </div>

            {/* Selector pills for jumping between the 4 bottles in the reel */}
            <div className="flex flex-wrap gap-2 pt-2">
              {SCENT_VARIANTS.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setReelStep(idx)}
                  className={`px-3.5 py-2 text-xs font-mono-tabular border transition-colors whitespace-nowrap ${
                    reelStep === idx
                      ? 'border-[#C89B3C] bg-[#C89B3C]/15 text-[#F4EFE6]'
                      : 'border-white/10 text-[#A39E93] hover:border-white/30'
                  }`}
                >
                  {v.exhibitCode} · {v.workingName}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: THE GIFT BOX & PACKAGING RITUAL */}
      <section
        id="the-gift-box"
        className="py-20 sm:py-28 px-4 sm:px-8 border-t border-white/10"
        aria-labelledby="gift-box-heading"
      >
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left: Packaging Details & Gift Card Form */}
          <div className="lg:col-span-6 space-y-6">
            <div className="text-xs font-mono-tabular uppercase tracking-[0.3em] text-[#C89B3C]">
              SIGNATURE PRESENTATION · INCLUDED WITH EVERY ORDER
            </div>
            <h2
              id="gift-box-heading"
              className={`text-3xl sm:text-5xl font-display font-semibold text-[#F4EFE6] ${
                lang === 'ur' ? 'font-urdu' : ''
              }`}
            >
              {lang === 'ur'
                ? 'سیاہ مقناطیسی گفٹ باکس اور اعزازی گفٹ کارڈ'
                : 'The Black Magnetic Gift Box & 3ml Experience Vial'}
            </h2>
            <p className="text-sm sm:text-base text-[#A39E93] leading-relaxed">
              Every 50ml Scent No. N9E bottle is delivered in our matte black rigid collector packaging stamped with metallic gold foil—featuring a pleated black satin interior or our cylindrical podium tube, plus a 3ml N9E Experience Tester Vial so the recipient can sample the scent on skin first.
            </p>

            {/* Interactive Presentation Mode Switcher */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'magnetic-box', label: 'Matte Black Magnetic Satin Box' },
                { id: 'cylinder-tube', label: 'Cylindrical Tube + Podium Base' },
                { id: 'tester-vial', label: '3ml Tester Vial Close-Up' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setGiftBoxMode(m.id as BottlePresentationMode)}
                  className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap ${
                    giftBoxMode === m.id
                      ? 'border-[#C89B3C] bg-[#C89B3C]/15 text-[#F4EFE6]'
                      : 'border-white/15 text-[#A39E93] hover:border-white/35'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Gift Card Message Input */}
            <form
              onSubmit={handleSaveGiftNote}
              className="border border-[#C89B3C]/30 bg-[#111114] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <label
                  htmlFor="gift-card-message-input"
                  className="flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-widest text-[#E2B857]"
                >
                  <Gift className="w-4 h-4" />
                  Complimentary Gold-Stamped Gift Card Note
                </label>
                <span className="text-xs text-[#A39E93]">Free with Order</span>
              </div>

              <textarea
                id="gift-card-message-input"
                rows={3}
                maxLength={180}
                value={giftMessage}
                onChange={(e) => onGiftMessageChange(e.target.value)}
                placeholder="Write a personal dedication to be enclosed inside the black magnetic gift box (e.g. 'For Bilal — Eid Mubarak, wear in good health')..."
                className="w-full bg-[#0A0A0A] border border-white/15 p-3.5 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#C89B3C]"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#A39E93] font-mono-tabular">
                  {giftMessage.length}/180 characters
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#C89B3C] text-xs font-medium uppercase tracking-widest text-[#E2B857] hover:bg-[#C89B3C]/15 transition-colors whitespace-nowrap"
                  >
                    {giftSavedToast ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Attached to Order
                      </>
                    ) : (
                      'Attach Gift Card Note'
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddToCart(activeVariant, 1)}
                    className="px-4 py-2.5 bg-[#C89B3C] text-[#0A0A0A] text-xs font-semibold uppercase tracking-widest hover:bg-[#E2B857] transition-colors whitespace-nowrap"
                  >
                    Gift {activeVariant.exhibitCode} {activeVariant.workingName}
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Right: Interactive Gift Box & Tube Visual Showcase */}
          <div className="lg:col-span-6 border border-white/10 bg-[#0E0E11] p-6 sm:p-10">
            <div className="flex items-center justify-between text-xs font-mono-tabular text-[#A39E93] mb-4">
              <span>PACKAGING ARCHITECTURE</span>
              <span className="text-[#E2B857]">
                FEATURING {activeVariant.exhibitCode.toUpperCase()} {activeVariant.workingName.toUpperCase()}
              </span>
            </div>
            <BottleRenderer
              variant={activeVariant}
              mode={giftBoxMode}
              size="detail"
            />
            <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-[#A39E93]">
              <span>Ref: {activeVariant.referencePhotoBox}</span>
              <span className="font-mono-tabular text-[#C89B3C]">50ml + 3ml Vial</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
