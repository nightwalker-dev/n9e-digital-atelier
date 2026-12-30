import React, { useState } from 'react';
import { Sparkles, ArrowRight, Share2, ShoppingBag } from 'lucide-react';
import { SCENT_VARIANTS, ScentVariant } from '../content/config';
import { recommendScentSlug, formatPkr } from '../utils/commerce';
import { BottleRenderer } from './BottleRenderer';

interface ScentQuizSectionProps {
  lang: 'en' | 'ur';
  showConfirmBadges: boolean;
  onSelectVariantWorld: (variant: ScentVariant) => void;
  onAddToCart: (variant: ScentVariant, qty: number) => void;
  onOpenVariantPage: (slug: ScentVariant['slug']) => void;
  onOpenStoryCard: (variant: ScentVariant) => void;
}

export const ScentQuizSection: React.FC<ScentQuizSectionProps> = ({
  lang,
  showConfirmBadges,
  onSelectVariantWorld,
  onAddToCart,
  onOpenVariantPage,
  onOpenStoryCard,
}) => {
  const [mood, setMood] = useState<'warm' | 'dark' | 'crisp' | 'botanical'>('warm');
  const [time, setTime] = useState<'dusk' | 'midnight' | 'morning' | 'afternoon'>('dusk');
  const [occasion, setOccasion] = useState<'intimate' | 'formal' | 'daily' | 'leisure'>('intimate');
  const [hasCompleted, setHasCompleted] = useState(false);

  const recommendedSlug = recommendScentSlug({ mood, time, occasion });
  const recommendedVariant =
    SCENT_VARIANTS.find((v) => v.slug === recommendedSlug) || SCENT_VARIANTS[0];

  const handleRevealRecommendation = () => {
    setHasCompleted(true);
    onSelectVariantWorld(recommendedVariant);
  };

  return (
    <section
      id="find-your-n9e"
      className="py-20 sm:py-28 px-4 sm:px-8 border-t border-white/10"
      aria-labelledby="quiz-heading"
    >
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-12">
          <div className="text-xs font-mono-tabular uppercase tracking-[0.3em] text-[#C89B3C] mb-3">
            {lang === 'ur' ? 'اپنی خوشبو تلاش کریں' : 'OLFACTORY DIAGNOSTIC · 03 QUESTIONS'}
          </div>
          <h2
            id="quiz-heading"
            className={`text-3xl sm:text-5xl font-display font-semibold text-[#F4EFE6] ${
              lang === 'ur' ? 'font-urdu' : ''
            }`}
          >
            {lang === 'ur' ? 'اپنا N9E نمبر منتخب کریں' : 'Find Your N9E Number'}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#A39E93] leading-relaxed">
            {lang === 'ur'
              ? 'تین مختصر سوالات کے جواب دیں اور جانیں کہ کون سی N9E بوتل آپ کے مزاج اور وقت کے مطابق ہے۔'
              : 'Select your atmosphere, hour, and setting. Our index assigns one of the four numbered 50ml studies to your profile.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* 3 Questions Column */}
          <div className="lg:col-span-7 space-y-8">
            {/* Q1: Mood */}
            <div className="border border-white/10 bg-[#111114]/80 p-6">
              <div className="text-xs font-mono-tabular text-[#C89B3C] mb-2">
                01 / ATMOSPHERE & MOOD
              </div>
              <h3 className="text-lg font-display font-semibold text-[#F4EFE6] mb-4">
                Which sensory world draws you in?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'warm', label: 'Molten Amber & Spiced Heat', sub: 'Radiant · Magnetic' },
                  { id: 'dark', label: 'Obsidian Shadow & Incense', sub: 'Commanding · Monolithic' },
                  { id: 'crisp', label: 'Midnight Sapphire & Sea Air', sub: 'Clean · Architectural' },
                  { id: 'botanical', label: 'Emerald Glass & Crushed Leaf', sub: 'Luminous · Verdant' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setMood(opt.id as typeof mood);
                      setHasCompleted(true);
                    }}
                    className={`text-left p-3.5 border transition-colors ${
                      mood === opt.id
                        ? 'border-[#C89B3C] bg-[#C89B3C]/12 text-[#F4EFE6]'
                        : 'border-white/10 bg-[#0A0A0A]/60 text-[#A39E93] hover:border-white/30'
                    }`}
                  >
                    <div className="text-sm font-medium text-[#F4EFE6]">{opt.label}</div>
                    <div className="text-xs text-[#A39E93] mt-0.5">{opt.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Q2: Time of Day */}
            <div className="border border-white/10 bg-[#111114]/80 p-6">
              <div className="text-xs font-mono-tabular text-[#C89B3C] mb-2">
                02 / HOUR OF WEAR
              </div>
              <h3 className="text-lg font-display font-semibold text-[#F4EFE6] mb-4">
                When do you wear your signature scent?
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'dusk', label: 'Golden Dusk' },
                  { id: 'midnight', label: 'Late Night' },
                  { id: 'morning', label: 'Crisp Morning' },
                  { id: 'afternoon', label: 'Sunlit Afternoon' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTime(opt.id as typeof time);
                      setHasCompleted(true);
                    }}
                    className={`p-3 border text-center text-xs font-medium uppercase tracking-wider transition-colors whitespace-nowrap ${
                      time === opt.id
                        ? 'border-[#C89B3C] bg-[#C89B3C]/12 text-[#F4EFE6]'
                        : 'border-white/10 bg-[#0A0A0A]/60 text-[#A39E93] hover:border-white/30'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Q3: Occasion */}
            <div className="border border-white/10 bg-[#111114]/80 p-6">
              <div className="text-xs font-mono-tabular text-[#C89B3C] mb-2">
                03 / SETTING & OCCASION
              </div>
              <h3 className="text-lg font-display font-semibold text-[#F4EFE6] mb-4">
                Where will this flacon accompany you?
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'intimate', label: 'Festive & Evening' },
                  { id: 'formal', label: 'Formal & Black Tie' },
                  { id: 'daily', label: 'Office & Daily' },
                  { id: 'leisure', label: 'Gallery & Social' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setOccasion(opt.id as typeof occasion);
                      setHasCompleted(true);
                    }}
                    className={`p-3 border text-center text-xs font-medium uppercase tracking-wider transition-colors whitespace-nowrap ${
                      occasion === opt.id
                        ? 'border-[#C89B3C] bg-[#C89B3C]/12 text-[#F4EFE6]'
                        : 'border-white/10 bg-[#0A0A0A]/60 text-[#A39E93] hover:border-white/30'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleRevealRecommendation}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#C89B3C] text-[#0A0A0A] text-xs font-semibold uppercase tracking-widest hover:bg-[#E2B857] transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              Match My N9E Exhibit
            </button>
          </div>

          {/* Right: Live Recommended Exhibit Result Card */}
          <div
            data-testid="quiz-recommendation-card"
            className="lg:col-span-5 border border-[#C89B3C]/35 p-6 sm:p-8 transition-colors duration-500"
            style={{
              background: `linear-gradient(160deg, ${recommendedVariant.colors.pageWash} 0%, #0D0D10 100%)`,
            }}
          >
            <div className="flex items-center justify-between text-xs font-mono-tabular text-[#C89B3C] mb-2">
              <span>{hasCompleted ? 'YOUR MATCHED EXHIBIT' : 'SUGGESTED EXHIBIT'}</span>
              <span>50ml EDP + 3ml VIAL</span>
            </div>

            <div className="flex items-baseline justify-between border-b border-white/10 pb-4 mb-4">
              <div>
                <span className="text-sm font-mono-tabular text-[#A39E93] mr-2">
                  {recommendedVariant.exhibitCode}
                </span>
                <span className="text-3xl font-display font-bold text-[#F4EFE6]">
                  {recommendedVariant.workingName}
                </span>
                {showConfirmBadges && (
                  <span className="ml-2 text-[10px] font-mono-tabular text-[#E2B857]">
                    [CONFIRM NAME]
                  </span>
                )}
              </div>
              <div className="text-lg font-mono-tabular font-semibold text-[#E2B857]">
                {formatPkr(recommendedVariant.pricePkr)}
              </div>
            </div>

            <BottleRenderer variant={recommendedVariant} mode="flacon" size="card" />

            <p className="mt-4 text-sm font-display italic text-[#F4EFE6]">
              “{recommendedVariant.moodLine.replace('[CONFIRM]', '').trim()}”
            </p>
            <p className="mt-2 text-xs text-[#A39E93] leading-relaxed">
              {recommendedVariant.bottleDescription}
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onAddToCart(recommendedVariant, 1)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#C89B3C] text-[#0A0A0A] text-xs font-semibold uppercase tracking-widest hover:bg-[#E2B857] transition-colors whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" />
                Add {recommendedVariant.exhibitCode} to Bag
              </button>
              <button
                type="button"
                onClick={() => onOpenVariantPage(recommendedVariant.slug)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 border border-white/20 text-xs uppercase tracking-widest text-[#F4EFE6] hover:border-[#C89B3C] transition-colors whitespace-nowrap"
              >
                Inspect
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenStoryCard(recommendedVariant)}
              className="mt-3 w-full inline-flex items-center justify-center gap-2 py-2.5 border border-[#C89B3C]/30 text-xs text-[#E2B857] hover:bg-[#C89B3C]/10 transition-colors whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              Generate 9:16 Story Card for {recommendedVariant.exhibitCode}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
