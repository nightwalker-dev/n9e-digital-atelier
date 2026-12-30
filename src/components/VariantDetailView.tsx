import React, { useState } from 'react';
import {
  ArrowLeft,
  ShoppingBag,
  MessageCircle,
  Share2,
  ShieldCheck,
  Sparkles,
  Plus,
  Minus,
} from 'lucide-react';
import { BRAND_CONFIG, SCENT_VARIANTS, ScentVariant } from '../content/config';
import { formatPkr, buildWhatsAppOrderUrl } from '../utils/commerce';
import { BottleRenderer, BottlePresentationMode } from './BottleRenderer';

interface VariantDetailViewProps {
  variant: ScentVariant;
  lang: 'en' | 'ur';
  showConfirmBadges: boolean;
  giftMessage: string;
  onGiftMessageChange: (msg: string) => void;
  onBackToCollection: () => void;
  onSelectVariant: (slug: ScentVariant['slug']) => void;
  onAddToCart: (variant: ScentVariant, qty: number) => void;
  onBuyNowCod: (variant: ScentVariant, qty: number) => void;
  onOpenStoryCard: (variant: ScentVariant) => void;
}

export const VariantDetailView: React.FC<VariantDetailViewProps> = ({
  variant,
  lang,
  showConfirmBadges,
  giftMessage,
  onGiftMessageChange,
  onBackToCollection,
  onSelectVariant,
  onAddToCart,
  onBuyNowCod,
  onOpenStoryCard,
}) => {
  const [qty, setQty] = useState(1);
  const [viewMode, setViewMode] = useState<BottlePresentationMode>('flacon');

  const whatsappDirectUrl = buildWhatsAppOrderUrl({
    whatsappInternational: BRAND_CONFIG.whatsappInternational,
    items: [
      {
        exhibitCode: variant.exhibitCode,
        name: variant.workingName,
        quantity: qty,
        pricePkr: variant.pricePkr,
      },
    ],
    totalPkr:
      qty >= 2
        ? Math.floor(qty / 2) * BRAND_CONFIG.pricing.bundleTwoBottlesPkr +
          (qty % 2) * variant.pricePkr
        : variant.pricePkr * qty,
    giftMessage,
    paymentMethod: 'Cash on Delivery (COD)',
  });

  return (
    <div
      data-testid={`variant-detail-${variant.slug}`}
      className="min-h-[100dvh] pt-24 pb-28 px-4 sm:px-8 transition-colors duration-500"
      style={{
        background: `radial-gradient(circle at 30% 25%, ${variant.colors.pageWash} 0%, #0A0A0A 75%)`,
      }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Top Breadcrumb & Exhibit Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-white/10">
          <button
            type="button"
            onClick={onBackToCollection}
            className="inline-flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-widest text-[#A39E93] hover:text-[#F4EFE6] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to All Exhibits
          </button>

          <div className="flex items-center gap-2 overflow-x-auto">
            {SCENT_VARIANTS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelectVariant(v.slug)}
                className={`px-3 py-1.5 text-xs font-mono-tabular border transition-colors whitespace-nowrap ${
                  v.slug === variant.slug
                    ? 'border-[#C89B3C] bg-[#C89B3C]/15 text-[#F4EFE6]'
                    : 'border-white/10 text-[#A39E93] hover:border-white/30'
                }`}
              >
                {v.exhibitCode} · {v.workingName}
              </button>
            ))}
          </div>
        </div>

        {/* Main Contiguous Split Layout (Sticky Gallery Left, Purchase Module Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-10 items-start">
          {/* Left Column: Multi-Angle Flacon & Packaging Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
            <div className="relative border border-white/10 bg-[#0E0E12]/90 p-6 sm:p-10">
              <div className="flex items-center justify-between text-xs font-mono-tabular text-[#A39E93] mb-2">
                <span>EXHIBIT {variant.number} / 04</span>
                <span style={{ color: variant.colors.textAccent }}>
                  COLOR WORLD {variant.colors.primary}
                </span>
              </div>

              <BottleRenderer variant={variant} mode={viewMode} size="detail" />

              <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#A39E93]">
                <span>{variant.capDescription}</span>
                <span className="font-mono-tabular text-[#E2B857]">50ml EDP + 3ml Vial</span>
              </div>
            </div>

            {/* Gallery View Switcher */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'flacon', label: '01. 50ml Flacon' },
                { id: 'magnetic-box', label: '02. Magnetic Box' },
                { id: 'cylinder-tube', label: '03. Podium Tube' },
                { id: 'tester-vial', label: '04. 3ml Tester Vial' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id as BottlePresentationMode)}
                  className={`py-2.5 px-3 text-xs font-mono-tabular border text-center transition-colors whitespace-nowrap ${
                    viewMode === tab.id
                      ? 'border-[#C89B3C] bg-[#C89B3C]/15 text-[#F4EFE6]'
                      : 'border-white/10 bg-[#111114] text-[#A39E93] hover:border-white/30'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Contiguous Luxury Purchase Module */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-3 border-b border-white/10 pb-6">
              <div className="flex items-center gap-3 text-xs font-mono-tabular uppercase tracking-[0.25em] text-[#C89B3C]">
                <span>SCENT NO. N9E FRAGRANCE</span>
                <span aria-hidden="true">·</span>
                <span>{variant.exhibitCode}</span>
                <span aria-hidden="true">·</span>
                <span>{variant.timeOfDay.toUpperCase()} EDITION</span>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <h1 className="text-4xl sm:text-6xl font-display font-bold text-[#F4EFE6]">
                  {lang === 'ur' ? variant.workingNameUr : variant.workingName}
                  {showConfirmBadges && !variant.isNameConfirmed && (
                    <span className="ml-3 text-xs font-mono-tabular font-normal text-[#E2B857] align-middle">
                      [CONFIRM NAME]
                    </span>
                  )}
                </h1>
                <div className="text-right">
                  <div className="text-2xl sm:text-3xl font-mono-tabular font-semibold text-[#E2B857]">
                    {formatPkr(variant.pricePkr)}
                  </div>
                  {showConfirmBadges && !variant.isPriceConfirmed && (
                    <div className="text-[11px] font-mono-tabular text-[#A39E93]">
                      [CONFIRM PRICE] · 50ml EDP
                    </div>
                  )}
                </div>
              </div>

              <p
                className={`text-lg font-display italic text-[#E5DFD3] pt-1 ${
                  lang === 'ur' ? 'font-urdu not-italic' : ''
                }`}
              >
                {lang === 'ur' ? variant.moodLineUr : variant.moodLine}
              </p>
            </div>

            {/* Bottle Architecture & Editorial Story */}
            <div className="space-y-3">
              <div className="text-xs font-mono-tabular uppercase tracking-widest text-[#C89B3C]">
                FLACON ARCHITECTURE & STORY
              </div>
              <p
                className={`text-sm sm:text-base text-[#D6D0C4] leading-relaxed ${
                  lang === 'ur' ? 'font-urdu' : ''
                }`}
              >
                {lang === 'ur' ? variant.editorialStoryUr : variant.editorialStory}
              </p>
              <div className="pt-2 text-xs text-[#A39E93]">
                <strong className="text-[#F4EFE6] uppercase tracking-wider mr-2">
                  Who It’s For:
                </strong>
                {lang === 'ur' ? variant.whoItsForUr : variant.whoItsFor}
              </div>
            </div>

            {/* Olfactory Notes Pyramid (Marked [CONFIRM] per Hidden Variables Rule #1) */}
            <div className="border border-white/10 bg-[#111114]/90 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono-tabular uppercase tracking-widest text-[#C89B3C]">
                  OLFACTORY PYRAMID (NOTES STRUCTURE)
                </span>
                {showConfirmBadges && !variant.notes.isConfirmed && (
                  <span className="text-[11px] font-mono-tabular text-[#E2B857]">
                    [CONFIRM NOTES]
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div className="border border-white/10 p-3.5 bg-[#0A0A0A]/60">
                  <div className="text-[11px] font-mono-tabular uppercase text-[#A39E93] mb-1.5">
                    01 / TOP NOTES
                  </div>
                  <div className="text-xs text-[#F4EFE6] space-y-1">
                    {variant.notes.top.map((n, i) => (
                      <div key={i}>{n}</div>
                    ))}
                  </div>
                </div>
                <div className="border border-white/10 p-3.5 bg-[#0A0A0A]/60">
                  <div className="text-[11px] font-mono-tabular uppercase text-[#A39E93] mb-1.5">
                    02 / HEART NOTES
                  </div>
                  <div className="text-xs text-[#F4EFE6] space-y-1">
                    {variant.notes.heart.map((n, i) => (
                      <div key={i}>{n}</div>
                    ))}
                  </div>
                </div>
                <div className="border border-white/10 p-3.5 bg-[#0A0A0A]/60">
                  <div className="text-[11px] font-mono-tabular uppercase text-[#A39E93] mb-1.5">
                    03 / BASE NOTES
                  </div>
                  <div className="text-xs text-[#F4EFE6] space-y-1">
                    {variant.notes.base.map((n, i) => (
                      <div key={i}>{n}</div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#A39E93]">
                <span>Concentration: 50ml Eau de Parfum</span>
                <span>Longevity: {variant.longevityLabel}</span>
                <span>Projection: {variant.sillageLabel}</span>
              </div>
            </div>

            {/* Bundle Privilege Notice */}
            <div className="border border-[#C89B3C]/35 bg-[#C89B3C]/10 p-4 flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <div className="text-xs font-mono-tabular uppercase tracking-wider text-[#E2B857]">
                  COLLECTOR DUO PRIVILEGE · ANY 2 BOTTLES FOR {formatPkr(BRAND_CONFIG.pricing.bundleTwoBottlesPkr)}
                </div>
                <div className="text-xs text-[#D6D0C4]">
                  Add any 2 N9E bottles to save Rs. 999 automatically + Free Nationwide Delivery.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQty(2)}
                className="px-3 py-2 bg-[#C89B3C] text-[#0A0A0A] text-xs font-semibold uppercase tracking-wider hover:bg-[#E2B857] transition-colors whitespace-nowrap shrink-0"
              >
                Select 2
              </button>
            </div>

            {/* Optional Gift Card Dedication */}
            <div>
              <label
                htmlFor="pdp-gift-note"
                className="block text-xs font-mono-tabular uppercase tracking-widest text-[#A39E93] mb-2"
              >
                Complimentary Gift Box Card Message (Optional)
              </label>
              <input
                id="pdp-gift-note"
                type="text"
                maxLength={140}
                value={giftMessage}
                onChange={(e) => onGiftMessageChange(e.target.value)}
                placeholder="Add a note for the black magnetic gift box..."
                className="w-full bg-[#111114] border border-white/15 px-4 py-2.5 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#C89B3C]"
              />
            </div>

            {/* Quantity & Primary Purchase CTAs */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Quantity Stepper */}
                <div className="inline-flex items-center justify-between border border-white/20 bg-[#111114] px-3 py-2 sm:w-36">
                  <button
                    type="button"
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    aria-label="Decrease quantity"
                    className="p-1.5 text-[#A39E93] hover:text-[#F4EFE6]"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono-tabular text-sm font-semibold text-[#F4EFE6]">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty(qty + 1)}
                    aria-label="Increase quantity"
                    className="p-1.5 text-[#A39E93] hover:text-[#F4EFE6]"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Add to Bag */}
                <button
                  type="button"
                  onClick={() => onAddToCart(variant, qty)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#C89B3C] text-[#0A0A0A] text-xs font-semibold uppercase tracking-widest hover:bg-[#E2B857] transition-colors whitespace-nowrap"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Bag — {formatPkr(variant.pricePkr * qty)}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Instant COD Checkout */}
                <button
                  type="button"
                  onClick={() => onBuyNowCod(variant, qty)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-[#C89B3C] bg-[#141418] text-xs font-semibold uppercase tracking-widest text-[#F4EFE6] hover:bg-[#C89B3C]/15 transition-colors whitespace-nowrap"
                >
                  <ShieldCheck className="w-4 h-4 text-[#C89B3C]" />
                  Buy with Cash on Delivery
                </button>

                {/* Direct WhatsApp Order */}
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-emerald-500/40 bg-emerald-950/30 text-xs font-semibold uppercase tracking-widest text-emerald-200 hover:bg-emerald-900/40 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  Order on WhatsApp
                </a>
              </div>

              <button
                type="button"
                onClick={() => onOpenStoryCard(variant)}
                className="w-full inline-flex items-center justify-center gap-2 py-3 border border-white/10 text-xs uppercase tracking-widest text-[#A39E93] hover:text-[#F4EFE6] hover:border-white/30 transition-colors whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5 text-[#C89B3C]" />
                Create Shareable 9:16 “My Scent Card” for Instagram Story
              </button>
            </div>

            {/* Trust Footer inside PDP */}
            <div className="pt-4 border-t border-white/10 space-y-1.5 text-xs text-[#A39E93]">
              <div className="flex items-center gap-2 text-[#F4EFE6]">
                <Sparkles className="w-3.5 h-3.5 text-[#C89B3C] shrink-0" />
                <span>{BRAND_CONFIG.pricing.discoverySetNote}</span>
              </div>
              <div>{BRAND_CONFIG.delivery.verificationNotice}</div>
              <div>{BRAND_CONFIG.delivery.estimateMajorCities}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
