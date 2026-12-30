import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  MessageCircle,
  Download,
  ChevronDown,
  Check,
  RotateCcw,
  Sparkles,
  ExternalLink,
  Instagram,
  Mail,
  Phone,
} from 'lucide-react';
import {
  SITE_CONTENT,
  BottleContent,
  formatPkr,
  buildWhatsAppUrl,
  formatAndValidatePkPhone,
  generateOrderNumber,
  trackEvent,
} from '../content';
import { BottleCutoutAsset, useScrollReveal } from './Stage2Sections';

export const TikTokIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 18,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.32 0 .63.05.92.14V8.98a6.38 6.38 0 0 0-.92-.07C6.01 8.91 3 11.93 3 15.65s3.01 6.74 6.74 6.74 6.74-3.02 6.74-6.74V9.61a8.28 8.28 0 0 0 4.85 1.57v-3.5a4.84 4.84 0 0 1-1.74-.99z" />
  </svg>
);

export type PolicyKey = 'shipping' | 'returns' | 'privacy' | null;

/**
 * 1. "FIND YOUR N9E" 3-QUESTION QUIZ (#quiz) + SHAREABLE 9:16 CANVAS SCENT CARD
 */
export const FindYourN9EQuiz: React.FC<{
  lang: 'en' | 'ur';
  onSelectBottle: (bottle: BottleContent) => void;
  onAddToBag: (bottle: BottleContent) => void;
}> = ({ lang, onSelectBottle, onAddToBag }) => {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const [answers, setAnswers] = useState<Record<string, 'ember' | 'noir' | 'azure' | 'verdant'>>({
    mood: 'ember',
    time: 'ember',
    occasion: 'ember',
  });
  const [revealed, setRevealed] = useState(false);
  const [cardDataUrl, setCardDataUrl] = useState<string>('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Compute recommended bottle slug from the 3 answers
  const recommendedSlug = (() => {
    const tally: Record<'ember' | 'noir' | 'azure' | 'verdant', number> = {
      ember: 0,
      noir: 0,
      azure: 0,
      verdant: 0,
    };
    tally[answers.mood] += 3;
    tally[answers.time] += 2;
    tally[answers.occasion] += 2;

    let best: 'ember' | 'noir' | 'azure' | 'verdant' = 'ember';
    for (const slug of ['ember', 'noir', 'azure', 'verdant'] as const) {
      if (tally[slug] > tally[best]) best = slug;
    }
    return best;
  })();

  const recommendedBottle =
    SITE_CONTENT.bottles.find((b) => b.slug === recommendedSlug) ||
    SITE_CONTENT.bottles[0];

  // Generate 1080x1920 (9:16) shareable "My scent card" on canvas in the bottle's color world
  useEffect(() => {
    if (!revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1080;
    const H = 1920;
    canvas.width = W;
    canvas.height = H;

    // Background wash in recommended bottle's sampled color world
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, W, H);

    const grad = ctx.createRadialGradient(W * 0.5, H * 0.44, 60, W * 0.5, H * 0.44, 860);
    grad.addColorStop(0, recommendedBottle.sampledHex === '#18181C' ? '#362C1A' : recommendedBottle.sampledHex);
    grad.addColorStop(0.55, recommendedBottle.deepHex);
    grad.addColorStop(1, '#050505');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle Gold Border Frame
    ctx.strokeStyle = 'rgba(200, 155, 60, 0.48)';
    ctx.lineWidth = 3;
    ctx.strokeRect(72, 72, W - 144, H - 144);

    // Top Wordmark
    ctx.fillStyle = '#C89B3C';
    ctx.textAlign = 'center';
    ctx.font = '500 26px Inter, sans-serif';
    ctx.fillText('SCENT NO. N9E FRAGRANCE · MY SCENT CARD', W / 2, 180);

    // Giant Numeral
    ctx.fillStyle = 'rgba(237, 230, 216, 0.12)';
    ctx.font = '400 440px Georgia, serif';
    ctx.fillText(`No.${recommendedBottle.number}`, W / 2, 820);

    // Bottle Number & Working Name
    ctx.fillStyle = '#EDE6D8';
    ctx.font = '400 132px Georgia, serif';
    ctx.fillText(`${recommendedBottle.code} · ${recommendedBottle.workingName}`, W / 2, 1020);

    // Concentration & Architecture
    ctx.fillStyle = '#C89B3C';
    ctx.font = '500 30px Inter, sans-serif';
    ctx.fillText(
      `${recommendedBottle.concentration.toUpperCase()} · ${recommendedBottle.priceFormatted}`,
      W / 2,
      1100
    );

    // Poetic Line
    ctx.fillStyle = 'rgba(237, 230, 216, 0.88)';
    ctx.font = 'italic 42px Georgia, serif';
    ctx.fillText(`“${recommendedBottle.poeticLine}”`, W / 2, 1240, W - 240);

    // Sampled Color Swatch Circle
    ctx.beginPath();
    ctx.arc(W / 2, 1440, 48, 0, Math.PI * 2);
    ctx.fillStyle = recommendedBottle.sampledHex;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#C89B3C';
    ctx.stroke();

    // Footer Signature
    ctx.fillStyle = 'rgba(237, 230, 216, 0.65)';
    ctx.font = '400 26px Inter, sans-serif';
    ctx.fillText('Know your number. · @n9efragrance · Pakistan', W / 2, 1740);

    try {
      setCardDataUrl(canvas.toDataURL('image/png'));
    } catch {
      // ignore canvas taint if any
    }
  }, [revealed, recommendedBottle]);

  const handleRevealMatch = () => {
    setRevealed(true);
    onSelectBottle(recommendedBottle);
    trackEvent('view_item', {
      source: 'scent_quiz',
      bottleId: recommendedBottle.id,
      workingName: recommendedBottle.workingName,
    });
  };

  return (
    <section
      id="quiz"
      ref={ref}
      aria-label="Find your N9E scent quiz"
      className="relative z-[1] py-28 md:py-40 px-6 border-t border-white/10"
    >
      <div
        className={`max-w-6xl mx-auto transition-all duration-900 ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
      >
        <div className="max-w-2xl mb-14">
          <p className="text-caption-tracked text-[#C89B3C] mb-3">
            {SITE_CONTENT.quiz.eyebrow}
          </p>
          <h2
            dir="auto"
            className={`text-h2-scale text-[#EDE6D8] font-normal ${
              lang === 'ur' ? 'font-urdu' : ''
            }`}
          >
            {lang === 'ur'
              ? SITE_CONTENT.i18nUrdu.quizHeading
              : SITE_CONTENT.quiz.heading}
          </h2>
          <p className="text-sm sm:text-base text-[#EDE6D8]/70 mt-3 leading-relaxed">
            {SITE_CONTENT.quiz.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: 3 Quiz Questions */}
          <div className="lg:col-span-7 space-y-8">
            {SITE_CONTENT.quiz.questions.map((q) => (
              <div
                key={q.id}
                className="rounded-[28px] p-6 sm:p-8 bg-white/[0.02] ring-1 ring-white/10 space-y-4"
              >
                <h3 className="font-instrument text-2xl text-[#EDE6D8] font-normal">
                  {q.prompt}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options.map((opt) => {
                    const selected = answers[q.id] === opt.mapsTo;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setAnswers((prev) => ({
                            ...prev,
                            [q.id]: opt.mapsTo as 'ember' | 'noir' | 'azure' | 'verdant',
                          }));
                        }}
                        className={`rounded-2xl p-4 text-left text-sm transition-all min-h-[52px] ${
                          selected
                            ? 'bg-white/[0.08] ring-1 ring-[#C89B3C] text-[#EDE6D8]'
                            : 'bg-white/[0.015] ring-1 ring-white/10 text-[#EDE6D8]/70 hover:text-[#EDE6D8]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={handleRevealMatch}
              data-testid="quiz-reveal-btn"
              className="rounded-full bg-[#EDE6D8] text-[#050505] hover:bg-white font-medium text-sm px-8 py-4 btn-press min-h-[48px] inline-flex items-center gap-2.5"
            >
              <Sparkles size={16} />
              <span>Reveal My Number</span>
            </button>
          </div>

          {/* Right: Recommended Bottle & Shareable 9:16 Scent Card */}
          <div className="lg:col-span-5">
            <div className="rounded-[28px] p-6 sm:p-8 bg-white/[0.03] ring-1 ring-white/15 space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-caption-tracked text-[#C89B3C]">
                  {revealed ? 'YOUR NUMBERED MATCH' : 'PREVIEW MATCH'}
                </span>
                <span className="text-caption-tracked text-[#EDE6D8]/60">
                  {recommendedBottle.code}
                </span>
              </div>

              <div className="relative h-56 flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-full blur-2xl opacity-75"
                  style={{
                    background: `radial-gradient(circle, ${recommendedBottle.rimGlowRgba} 0%, rgba(5,5,5,0) 70%)`,
                  }}
                />
                <div className="w-36 h-52">
                  <BottleCutoutAsset bottle={recommendedBottle} />
                </div>
              </div>

              <div className="text-center space-y-2">
                <h3 className="font-instrument text-4xl text-[#EDE6D8] font-normal">
                  {recommendedBottle.code} · {recommendedBottle.workingName}
                </h3>
                <p className="text-xs text-[#EDE6D8]/60">
                  {recommendedBottle.concentration} · {recommendedBottle.priceFormatted} [CONFIRM]
                </p>
                <p className="text-sm text-[#EDE6D8]/85 leading-relaxed pt-1">
                  “{recommendedBottle.poeticLine}”
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onAddToBag(recommendedBottle)}
                  className="w-full rounded-full bg-[#EDE6D8] text-[#050505] hover:bg-white font-medium text-sm py-3.5 px-6 flex items-center justify-center gap-2 btn-press min-h-[48px]"
                >
                  <ShoppingBag size={17} />
                  <span>
                    Add {recommendedBottle.code} to bag · {recommendedBottle.priceFormatted}
                  </span>
                </button>

                {revealed && cardDataUrl && (
                  <a
                    href={cardDataUrl}
                    download={`N9E-${recommendedBottle.id}-scent-card.png`}
                    className="w-full liquid-glass rounded-full text-white text-sm font-medium py-3.5 px-6 flex items-center justify-center gap-2 btn-press min-h-[48px]"
                  >
                    <Download size={17} />
                    <span>Download My Scent Card (9:16)</span>
                  </a>
                )}
              </div>

              {/* Hidden offscreen canvas used to render the 1080x1920 story card */}
              <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * 2. CREAM FAQ SECTION (#faq — #F3EDE2 contrast background)
 */
export const FaqSection: React.FC<{ lang: 'en' | 'ur' }> = ({ lang }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-label="Frequently Asked Questions"
      className="relative z-[1] bg-[#F3EDE2] text-[#141311] py-28 md:py-40 px-6 border-t border-[#141311]/10"
    >
      <div className="max-w-4xl mx-auto">
        <div className="mb-14">
          <p className="text-caption-tracked text-[#9A7223] mb-3">
            CLIENT CARE · PAKISTAN
          </p>
          <h2
            dir="auto"
            className={`text-h2-scale text-[#141311] font-normal ${
              lang === 'ur' ? 'font-urdu' : ''
            }`}
          >
            {lang === 'ur'
              ? SITE_CONTENT.i18nUrdu.faqHeading
              : 'Questions, answered quietly.'}
          </h2>
        </div>

        <div className="divide-y divide-[#141311]/15 border-y border-[#141311]/15">
          {SITE_CONTENT.faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left py-2 min-h-[44px]"
                >
                  <span className="font-instrument text-2xl sm:text-3xl text-[#141311] font-normal">
                    {item.q}
                  </span>
                  <ChevronDown
                    size={20}
                    className={`text-[#9A7223] shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="text-sm sm:text-base text-[#141311]/75 leading-relaxed pt-3 pb-2 max-w-prose">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/**
 * 3. ABOUT / CONTACT SECTION (#about — includes Rana Hammad Ali Rajput [CONFIRM] details)
 */
export const AboutContactSection: React.FC<{
  lang: 'en' | 'ur';
  onOpenPolicy: (policy: PolicyKey) => void;
}> = ({ lang, onOpenPolicy }) => {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const whatsappUrl = buildWhatsAppUrl(
    'Assalam-o-Alaikum Scent No. N9E Fragrance, I have a question regarding your collection.'
  );

  return (
    <section
      id="about"
      ref={ref}
      aria-label="About and Contact"
      className="relative z-[1] py-28 md:py-40 px-6 border-t border-white/10"
    >
      <div
        className={`max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start transition-all duration-900 ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
      >
        {/* Left: House Story & Trust Strip */}
        <div className="lg:col-span-7 space-y-6">
          <p className="text-caption-tracked text-[#C89B3C]">
            ABOUT THE HOUSE · N9E PAKISTAN
          </p>
          <h2
            dir="auto"
            className={`text-h2-scale text-[#EDE6D8] font-normal ${
              lang === 'ur' ? 'font-urdu' : ''
            }`}
          >
            {lang === 'ur'
              ? SITE_CONTENT.i18nUrdu.aboutHeading
              : 'Crafted in restraint. Delivered across Pakistan.'}
          </h2>
          <p className="text-base text-[#EDE6D8]/80 leading-relaxed max-w-prose">
            Scent No. N9E Fragrance was conceived around a single conviction: a fine fragrance needs no exaggeration. Four numbered 50ml Eau de Parfum editions, presented in matte black magnetic gift boxes with gold print.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {SITE_CONTENT.commerce.trustStrip.map((item) => (
              <div
                key={item}
                className="rounded-2xl p-4 bg-white/[0.02] ring-1 ring-white/10 text-xs text-[#EDE6D8]/80 flex items-center gap-2.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#C89B3C] shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Brand Directory & Confirmed Contact Channels Card */}
        <div className="lg:col-span-5 rounded-[28px] p-7 sm:p-9 bg-white/[0.025] ring-1 ring-white/15 space-y-6">
          <div>
            <div className="text-caption-tracked text-[#C89B3C]">
              BRAND CONCIERGE & ORDERS
            </div>
            <h3 className="text-lg font-medium text-[#EDE6D8] mt-1 tracking-wide">
              {SITE_CONTENT.brand.fullName}
            </h3>
          </div>

          <div className="space-y-3.5 text-sm border-y border-white/10 py-5">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-[#EDE6D8]/50">WhatsApp (Orders)</span>
              <a
                href={SITE_CONTENT.contact.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#C89B3C] hover:text-[#e4b54e] font-medium transition-colors"
              >
                {SITE_CONTENT.contact.whatsappDisplay}
              </a>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-[#EDE6D8]/50">Phone</span>
              <a
                href={SITE_CONTENT.contact.phoneLink}
                className="text-[#EDE6D8] hover:text-white font-medium transition-colors"
              >
                {SITE_CONTENT.contact.phoneDisplay}
              </a>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-[#EDE6D8]/50">Email</span>
              <a
                href={SITE_CONTENT.contact.emailLink}
                className="text-[#EDE6D8] hover:text-white transition-colors truncate max-w-[210px]"
              >
                {SITE_CONTENT.contact.email}
              </a>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-[#EDE6D8]/50">Instagram</span>
              <a
                href={SITE_CONTENT.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#EDE6D8] hover:text-[#C89B3C] transition-colors"
              >
                {SITE_CONTENT.contact.instagramHandle}
              </a>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-[#EDE6D8]/50">TikTok</span>
              <a
                href={SITE_CONTENT.contact.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#EDE6D8] hover:text-[#C89B3C] transition-colors"
              >
                {SITE_CONTENT.contact.tiktokHandle}
              </a>
            </div>

            <div className="flex items-baseline justify-between gap-4 pt-1">
              <span className="text-xs text-[#EDE6D8]/50">Payment & Dispatch</span>
              <span className="text-xs text-[#EDE6D8]/80 text-right">
                Cash on Delivery, confirmed by call or WhatsApp
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-[#EDE6D8]/50">Physical Address</span>
              <span className="text-xs text-[#EDE6D8]/50">{SITE_CONTENT.contact.address}</span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-[#EDE6D8]/50">Business Hours</span>
              <span className="text-xs text-[#EDE6D8]/50">{SITE_CONTENT.contact.businessHours}</span>
            </div>
          </div>

          <div className="space-y-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_click', { location: 'about_section' })}
              className="w-full liquid-glass rounded-full py-3.5 px-6 text-sm font-medium text-white flex items-center justify-center gap-2 btn-press min-h-[48px]"
            >
              <MessageCircle size={17} />
              <span>Order on WhatsApp (0370-6041253)</span>
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={SITE_CONTENT.contact.phoneLink}
                className="rounded-full py-3 px-4 text-xs text-[#EDE6D8]/85 hover:text-white ring-1 ring-white/15 flex items-center justify-center gap-2 min-h-[44px] transition-colors hover:bg-white/5"
              >
                <Phone size={14} />
                <span>Direct Call</span>
              </a>
              <a
                href={SITE_CONTENT.contact.emailLink}
                className="rounded-full py-3 px-4 text-xs text-[#EDE6D8]/85 hover:text-white ring-1 ring-white/15 flex items-center justify-center gap-2 min-h-[44px] transition-colors hover:bg-white/5"
              >
                <Mail size={14} />
                <span>Direct Mail</span>
              </a>
            </div>

            {/* Facebook is hidden until confirmed whether brand page or personal profile */}
            {SITE_CONTENT.contact.isFacebookConfirmed && (
              <a
                href={SITE_CONTENT.contact.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rounded-full py-3 px-5 text-xs text-[#EDE6D8]/75 hover:text-white ring-1 ring-white/15 flex items-center justify-center gap-2 min-h-[44px]"
              >
                <span>Facebook</span>
                <ExternalLink size={13} />
              </a>
            )}
          </div>

          <div className="pt-2 flex flex-wrap gap-4 text-xs text-[#EDE6D8]/60">
            <button
              type="button"
              onClick={() => onOpenPolicy('shipping')}
              className="hover:text-[#C89B3C] underline underline-offset-4 min-h-[36px]"
            >
              Shipping Policy [CONFIRM]
            </button>
            <button
              type="button"
              onClick={() => onOpenPolicy('returns')}
              className="hover:text-[#C89B3C] underline underline-offset-4 min-h-[36px]"
            >
              Returns & Exchange [CONFIRM]
            </button>
            <button
              type="button"
              onClick={() => onOpenPolicy('privacy')}
              className="hover:text-[#C89B3C] underline underline-offset-4 min-h-[36px]"
            >
              Privacy [CONFIRM]
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * 4. CART DRAWER & SINGLE-STEP GUEST CHECKOUT (z-50)
 * - Quantity steppers, remove with undo toast, gift toggle, free-delivery progress bar,
 *   "any 2 bottles" bundle nudge, subtotal, aria-live announcements.
 * - Single-step guest checkout with 03XX-XXXXXXX phone validation, city dropdown + Other,
 *   COD default, generated order number (N9E-YYMMDD-XXXX), and Confirm on WhatsApp.
 */
export const CartAndCheckoutDrawer: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  cartQuantities: Record<string, number>;
  onUpdateQuantity: (bottleId: string, newQty: number) => void;
  giftBoxEnabled: boolean;
  onToggleGiftBox: (enabled: boolean) => void;
  giftCardMessage: string;
  onChangeGiftCardMessage: (msg: string) => void;
  onClearCart: () => void;
}> = ({
  isOpen,
  onClose,
  cartQuantities,
  onUpdateQuantity,
  giftBoxEnabled,
  onToggleGiftBox,
  giftCardMessage,
  onChangeGiftCardMessage,
  onClearCart,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [undoItem, setUndoItem] = useState<{ bottle: BottleContent; qty: number } | null>(null);
  const [ariaAnnouncement, setAriaAnnouncement] = useState<string>('');

  // Guest checkout fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Karachi');
  const [customCity, setCustomCity] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'bank' | 'wallet'>('cod');
  const [honeypot, setHoneypot] = useState('');

  // Field blur touched states
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitState, setSubmitState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    whatsappUrl: string;
    totalFormatted: string;
  } | null>(null);

  const lastSubmitTimestampRef = useRef<number>(0);

  // Build line items
  const lineItems = SITE_CONTENT.bottles
    .map((bottle) => ({
      bottle,
      qty: cartQuantities[bottle.id] || 0,
    }))
    .filter((item) => item.qty > 0);

  const totalBottles = lineItems.reduce((acc, item) => acc + item.qty, 0);
  const rawSubtotalPkr =
    totalBottles * SITE_CONTENT.commerce.singleBottlePricePkr;

  // "Any 2 bottles for Rs. 8,999" bundle calculation
  const bundlePairs = Math.floor(totalBottles / 2);
  const remainderBottles = totalBottles % 2;
  const discountedBottleTotalPkr =
    bundlePairs * SITE_CONTENT.commerce.anyTwoBundlePricePkr +
    remainderBottles * SITE_CONTENT.commerce.singleBottlePricePkr;
  const bundleSavingsPkr = rawSubtotalPkr - discountedBottleTotalPkr;

  const shippingPkr =
    discountedBottleTotalPkr >= SITE_CONTENT.commerce.freeDeliveryThresholdPkr ||
    totalBottles === 0
      ? 0
      : SITE_CONTENT.commerce.standardDeliveryFeePkr;

  const finalTotalPkr = discountedBottleTotalPkr + shippingPkr;
  const freeDeliveryPercent = Math.min(
    100,
    Math.round(
      (discountedBottleTotalPkr /
        SITE_CONTENT.commerce.freeDeliveryThresholdPkr) *
        100
    )
  );

  // Scroll lock & ESC handler
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleRemoveWithUndo = (bottle: BottleContent, currentQty: number) => {
    setUndoItem({ bottle, qty: currentQty });
    onUpdateQuantity(bottle.id, 0);
    setAriaAnnouncement(`Removed ${bottle.code} ${bottle.workingName} from bag.`);
  };

  const handleUndoRemove = () => {
    if (!undoItem) return;
    onUpdateQuantity(undoItem.bottle.id, undoItem.qty);
    setAriaAnnouncement(`Restored ${undoItem.bottle.code} ${undoItem.bottle.workingName} to bag.`);
    setUndoItem(null);
  };

  // Add a second bottle for the "Any 2 bottles" bundle nudge
  const suggestedSecondBottle =
    SITE_CONTENT.bottles.find((b) => !cartQuantities[b.id]) ||
    SITE_CONTENT.bottles[0];

  // Validation
  const phoneCheck = formatAndValidatePkPhone(phone);
  const effectiveCity = city === 'Other' ? customCity.trim() : city;
  const nameValid = name.trim().length >= 2;
  const cityValid = effectiveCity.length >= 2;
  const addressValid = address.trim().length >= 8;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitState === 'loading') return;

    // Honeypot check
    if (honeypot.trim() !== '') return;

    setTouched({ name: true, phone: true, city: true, address: true });
    if (!nameValid || !phoneCheck.valid || !cityValid || !addressValid) {
      setSubmitState('error');
      setSubmitError('Please complete all highlighted delivery fields.');
      return;
    }

    // Simple client-side rate limit (10 seconds between orders)
    const now = Date.now();
    if (now - lastSubmitTimestampRef.current < 10000) {
      setSubmitState('error');
      setSubmitError('Please wait a moment before submitting another order.');
      return;
    }

    setSubmitState('loading');
    setSubmitError('');
    lastSubmitTimestampRef.current = now;

    const orderNum = generateOrderNumber();
    const itemsSummaryText = lineItems
      .map(
        (i) =>
          `• ${i.bottle.code} ${i.bottle.workingName} (50ml EDP) × ${i.qty} — ${formatPkr(
            i.bottle.pricePkr * i.qty
          )}`
      )
      .join('\n');

    const paymentLabel =
      paymentMethod === 'cod'
        ? 'Cash on Delivery (COD)'
        : paymentMethod === 'bank'
        ? 'Bank Transfer (IBAN)'
        : 'JazzCash / Easypaisa';

    const whatsappMessage = [
      `Assalam-o-Alaikum ${SITE_CONTENT.brand.fullName},`,
      `I would like to confirm my Order #${orderNum}:`,
      '',
      itemsSummaryText,
      bundleSavingsPkr > 0
        ? `Duo Collector Privilege: -${formatPkr(bundleSavingsPkr)}`
        : '',
      `Total Payable: ${formatPkr(finalTotalPkr)}`,
      `Payment Method: ${paymentLabel}`,
      giftBoxEnabled && giftCardMessage.trim()
        ? `Gift Card Note: "${giftCardMessage.trim()}"`
        : 'Presentation: Signature Magnetic Gift Box',
      '',
      `Customer: ${name.trim()}`,
      `Phone: ${phoneCheck.formatted}`,
      `City: ${effectiveCity}`,
      `Address: ${address.trim()}`,
      notes.trim() ? `Notes: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = buildWhatsAppUrl(whatsappMessage);

    // Optional Google Apps Script Webhook POST if configured in content.ts
    if (SITE_CONTENT.commerce.googleSheetsWebhookUrl) {
      try {
        await fetch(SITE_CONTENT.commerce.googleSheetsWebhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderNumber: orderNum,
            timestamp: new Date().toISOString(),
            name: name.trim(),
            phone: phoneCheck.formatted,
            city: effectiveCity,
            address: address.trim(),
            notes: notes.trim(),
            paymentMethod: paymentLabel,
            giftCardMessage: giftBoxEnabled ? giftCardMessage.trim() : '',
            totalPkr: finalTotalPkr,
            items: lineItems.map((i) => ({
              id: i.bottle.id,
              name: i.bottle.workingName,
              qty: i.qty,
            })),
          }),
        });
      } catch {
        // Proceed gracefully to WhatsApp confirmation even if webhook is unreachable
      }
    }

    trackEvent('order_submitted', {
      orderNumber: orderNum,
      totalPkr: finalTotalPkr,
      totalBottles,
      paymentMethod,
    });

    setConfirmedOrder({
      orderNumber: orderNum,
      whatsappUrl: waUrl,
      totalFormatted: formatPkr(finalTotalPkr),
    });
    setSubmitState('success');
    setStep('success');
    onClearCart();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Checkout"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
      />

      {/* Screen-reader live region for cart updates */}
      <div className="sr-only" aria-live="polite">
        {ariaAnnouncement}
      </div>

      {/* Drawer Panel */}
      <div className="relative z-10 w-full max-w-lg bg-[#0A0A0D] text-[#EDE6D8] h-[100dvh] rounded-l-[28px] ring-1 ring-white/15 flex flex-col justify-between overflow-y-auto p-6 sm:p-8 shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between pb-5 border-b border-white/10">
          <div>
            <span className="text-caption-tracked text-[#C89B3C] block">
              {step === 'cart'
                ? 'YOUR COLLECTOR BAG'
                : step === 'checkout'
                ? 'GUEST CHECKOUT · PAKISTAN'
                : 'ORDER RESERVED'}
            </span>
            <h2 className="font-instrument text-3xl text-[#EDE6D8] font-normal mt-0.5">
              {step === 'cart'
                ? `Bag (${totalBottles})`
                : step === 'checkout'
                ? 'Delivery & Payment'
                : 'Thank You'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag drawer"
            data-testid="close-cart-drawer-btn"
            className="liquid-glass rounded-full p-2.5 text-[#EDE6D8]/80 hover:text-white min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <X size={18} />
          </button>
        </div>

        {/*Undo Toast Banner inside Drawer */}
        {undoItem && step === 'cart' && (
          <div
            role="status"
            className="mt-4 rounded-2xl bg-white/[0.06] ring-1 ring-[#C89B3C]/50 px-4 py-3 flex items-center justify-between text-xs"
          >
            <span>
              Removed {undoItem.bottle.code} · {undoItem.bottle.workingName}
            </span>
            <button
              type="button"
              onClick={handleUndoRemove}
              data-testid="cart-undo-btn"
              className="text-[#C89B3C] font-medium inline-flex items-center gap-1 hover:underline"
            >
              <RotateCcw size={13} />
              <span>Undo</span>
            </button>
          </div>
        )}

        {/* STEP 1: CART VIEW */}
        {step === 'cart' && (
          <>
            {lineItems.length === 0 ? (
              <div className="my-auto py-16 text-center space-y-5">
                <p className="font-instrument text-3xl text-[#EDE6D8]/85 font-normal">
                  Your bag is currently empty.
                </p>
                <p className="text-sm text-[#EDE6D8]/60 max-w-xs mx-auto leading-relaxed">
                  Begin with the number that calls to you. Every 50ml flacon ships with a 3ml tester vial.
                </p>
                <a
                  href="#collection"
                  onClick={onClose}
                  className="inline-flex items-center justify-center liquid-glass rounded-full px-8 py-3.5 text-sm font-medium text-white min-h-[48px]"
                >
                  Return to the Collection
                </a>
              </div>
            ) : (
              <div className="flex-1 py-5 space-y-5 overflow-y-auto">
                {/* Free Delivery Progress Bar */}
                <div className="rounded-2xl bg-white/[0.025] ring-1 ring-white/10 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#EDE6D8]/85">
                      {freeDeliveryPercent >= 100
                        ? 'Complimentary nationwide delivery unlocked'
                        : 'Add more for complimentary delivery'}
                    </span>
                    <span className="text-[#C89B3C] font-medium">
                      {freeDeliveryPercent}%
                    </span>
                  </div>
                  <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-[#C89B3C] transition-all duration-500"
                      style={{ width: `${freeDeliveryPercent}%` }}
                    />
                  </div>
                </div>

                {/* Line Items */}
                <div className="space-y-3">
                  {lineItems.map(({ bottle, qty }) => (
                    <div
                      key={bottle.id}
                      className="rounded-2xl p-4 bg-white/[0.02] ring-1 ring-white/10 flex items-center gap-4"
                    >
                      <div className="w-14 h-20 shrink-0">
                        <BottleCutoutAsset bottle={bottle} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-caption-tracked text-[#C89B3C]">
                          {bottle.code}
                        </div>
                        <div className="font-instrument text-2xl text-[#EDE6D8] truncate">
                          {bottle.workingName}
                        </div>
                        <div className="text-xs text-[#EDE6D8]/60">
                          {bottle.concentration} · {bottle.priceFormatted}
                        </div>
                      </div>

                      {/* Quantity Stepper */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (qty === 1) {
                              handleRemoveWithUndo(bottle, 1);
                            } else {
                              onUpdateQuantity(bottle.id, qty - 1);
                              setAriaAnnouncement(
                                `Updated ${bottle.workingName} quantity to ${qty - 1}`
                              );
                            }
                          }}
                          aria-label={`Decrease quantity of ${bottle.workingName}`}
                          className="w-9 h-9 rounded-full ring-1 ring-white/15 flex items-center justify-center text-[#EDE6D8] hover:bg-white/10"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-6 text-center text-sm font-medium">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateQuantity(bottle.id, qty + 1);
                            setAriaAnnouncement(
                              `Updated ${bottle.workingName} quantity to ${qty + 1}`
                            );
                          }}
                          aria-label={`Increase quantity of ${bottle.workingName}`}
                          className="w-9 h-9 rounded-full ring-1 ring-white/15 flex items-center justify-center text-[#EDE6D8] hover:bg-white/10"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      {/* Remove with Undo */}
                      <button
                        type="button"
                        onClick={() => handleRemoveWithUndo(bottle, qty)}
                        aria-label={`Remove ${bottle.workingName} from bag`}
                        className="p-2 text-[#EDE6D8]/50 hover:text-[#B85D54]"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* "Any 2 Bottles" Bundle Nudge */}
                {totalBottles === 1 && (
                  <div className="rounded-2xl p-4 bg-[#C89B3C]/10 ring-1 ring-[#C89B3C]/40 flex items-center justify-between gap-3">
                    <div className="text-xs space-y-0.5">
                      <div className="text-[#C89B3C] font-medium uppercase tracking-wider">
                        Any 2 Bottles for {SITE_CONTENT.commerce.anyTwoBundleFormatted}
                      </div>
                      <p className="text-[#EDE6D8]/80">
                        Add {suggestedSecondBottle.code} ({suggestedSecondBottle.workingName}) & save Rs. 999 immediately.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(suggestedSecondBottle.id, 1)}
                      data-testid="bundle-nudge-add-btn"
                      className="shrink-0 rounded-full bg-[#C89B3C] text-[#050505] font-medium text-xs px-4 py-2.5 min-h-[40px]"
                    >
                      + Add {suggestedSecondBottle.code}
                    </button>
                  </div>
                )}

                {/* Gift Box Toggle inside Cart */}
                <div className="rounded-2xl p-4 bg-white/[0.02] ring-1 ring-white/10 space-y-3">
                  <label className="flex items-center justify-between cursor-pointer text-xs">
                    <span className="text-[#EDE6D8]/90 font-medium">
                      Include magnetic gift box & personal card
                    </span>
                    <input
                      type="checkbox"
                      checked={giftBoxEnabled}
                      onChange={(e) => onToggleGiftBox(e.target.checked)}
                      className="accent-[#C89B3C] w-4 h-4"
                    />
                  </label>
                  {giftBoxEnabled && (
                    <input
                      type="text"
                      maxLength={SITE_CONTENT.gift.maxChars}
                      value={giftCardMessage}
                      onChange={(e) => onChangeGiftCardMessage(e.target.value)}
                      placeholder="Optional gift card note (max 140 chars)..."
                      aria-label="Gift card note"
                      className="w-full rounded-xl bg-black/50 ring-1 ring-white/15 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none"
                    />
                  )}
                </div>
              </div>
            )}

            {/* 3ml Tester Trial Privilege Strip */}
            {lineItems.length > 0 && (
              <div className="my-3 rounded-2xl bg-white/[0.03] ring-1 ring-[#C89B3C]/40 p-3.5 flex items-center gap-3.5">
                <div className="w-12 h-14 rounded-xl overflow-hidden bg-black shrink-0 ring-1 ring-white/15">
                  <img
                    src="/photos/tester-vial-3ml.jpg"
                    alt="3ml Experience Tester Vial"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-xs">
                  <span className="font-medium text-[#C89B3C] block uppercase tracking-wider text-[10px]">
                    3ml Tester Vial Included Free
                  </span>
                  <span className="text-[#EDE6D8]/70 leading-relaxed text-[11px] block mt-0.5">
                    Experience on skin first. Sealed 50ml box is protected by our 7-day exchange privilege.
                  </span>
                </div>
              </div>
            )}

            {/* Cart Footer Summary */}
            {lineItems.length > 0 && (
              <div className="pt-5 border-t border-white/10 space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#EDE6D8]/70">
                    <span>Subtotal ({totalBottles} × 50ml EDP)</span>
                    <span>{formatPkr(rawSubtotalPkr)}</span>
                  </div>
                  {bundleSavingsPkr > 0 && (
                    <div className="flex justify-between text-[#C89B3C]">
                      <span>Any 2 Bottles Bundle Privilege</span>
                      <span>-{formatPkr(bundleSavingsPkr)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#EDE6D8]/70">
                    <span>Nationwide Delivery</span>
                    <span>{shippingPkr === 0 ? 'Complimentary' : formatPkr(shippingPkr)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-medium text-[#EDE6D8] pt-2 border-t border-white/10">
                    <span>Total (PKR)</span>
                    <span className="text-[#C89B3C]">{formatPkr(finalTotalPkr)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    trackEvent('begin_checkout', { totalPkr: finalTotalPkr, totalBottles });
                    setStep('checkout');
                  }}
                  data-testid="proceed-to-checkout-btn"
                  className="w-full rounded-full bg-[#EDE6D8] text-[#050505] hover:bg-white font-medium text-sm py-4 px-6 btn-press min-h-[48px]"
                >
                  Proceed to Guest Checkout (COD)
                </button>
              </div>
            )}
          </>
        )}

        {/* STEP 2: SINGLE-STEP GUEST CHECKOUT */}
        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} noValidate className="flex-1 py-5 space-y-5 overflow-y-auto">
            {/* Sticky Order Summary Strip */}
            <div className="sticky top-0 z-10 rounded-2xl bg-[#111116]/95 backdrop-blur-md ring-1 ring-white/15 p-4 flex items-center justify-between text-xs">
              <div>
                <span className="text-[#EDE6D8] font-medium">
                  {totalBottles} × 50ml Eau de Parfum
                </span>
                <span className="block text-[#EDE6D8]/60">
                  Complimentary Delivery · 3ml Tester Included
                </span>
              </div>
              <div className="text-right">
                <span className="text-base font-medium text-[#C89B3C]">
                  {formatPkr(finalTotalPkr)}
                </span>
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="block text-[11px] text-[#EDE6D8]/60 underline ml-auto"
                >
                  Edit bag
                </button>
              </div>
            </div>

            {/* Honeypot field (hidden from real users) */}
            <input
              type="text"
              name="company_website_hp"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="sr-only"
              aria-hidden="true"
            />

            {/* Full Name */}
            <div className="space-y-1.5">
              <label htmlFor="checkout-name" className="text-xs text-[#EDE6D8]/80 block">
                Full Name *
              </label>
              <input
                id="checkout-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                placeholder="e.g. Zara Ahmed"
                className="w-full rounded-2xl bg-white/[0.03] ring-1 ring-white/15 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:ring-[#C89B3C]"
              />
              {touched.name && !nameValid && (
                <p className="text-xs text-[#B85D54]">Please enter your full name.</p>
              )}
            </div>

            {/* Pakistani Mobile Number (auto-formats 03XX-XXXXXXX, validates 11 digits starting 03) */}
            <div className="space-y-1.5">
              <label htmlFor="checkout-phone" className="text-xs text-[#EDE6D8]/80 block">
                Mobile Number (WhatsApp / Call Confirmation) *
              </label>
              <input
                id="checkout-phone"
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => {
                  const res = formatAndValidatePkPhone(e.target.value);
                  setPhone(res.formatted);
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))}
                placeholder="0300-1234567"
                className="w-full rounded-2xl bg-white/[0.03] ring-1 ring-white/15 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:ring-[#C89B3C]"
              />
              {touched.phone && !phoneCheck.valid && (
                <p className="text-xs text-[#B85D54]">{phoneCheck.error}</p>
              )}
            </div>

            {/* City Dropdown + Other */}
            <div className="space-y-1.5">
              <label htmlFor="checkout-city" className="text-xs text-[#EDE6D8]/80 block">
                City (Pakistan) *
              </label>
              <select
                id="checkout-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-2xl bg-[#121216] ring-1 ring-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:ring-[#C89B3C]"
              >
                {SITE_CONTENT.pakistanCities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {city === 'Other' && (
                <input
                  type="text"
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, city: true }))}
                  placeholder="Enter your city or town name"
                  className="mt-2 w-full rounded-2xl bg-white/[0.03] ring-1 ring-white/15 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none"
                />
              )}
              {touched.city && !cityValid && (
                <p className="text-xs text-[#B85D54]">Please specify your city.</p>
              )}
            </div>

            {/* Full Delivery Address */}
            <div className="space-y-1.5">
              <label htmlFor="checkout-address" className="text-xs text-[#EDE6D8]/80 block">
                Complete Street Address & Landmark *
              </label>
              <textarea
                id="checkout-address"
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, address: true }))}
                placeholder="House / Apartment, Street, Sector / Phase, nearest landmark"
                className="w-full rounded-2xl bg-white/[0.03] ring-1 ring-white/15 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:ring-[#C89B3C]"
              />
              {touched.address && !addressValid && (
                <p className="text-xs text-[#B85D54]">
                  Please enter a complete street address for courier dispatch.
                </p>
              )}
            </div>

            {/* Optional Delivery Notes */}
            <div className="space-y-1.5">
              <label htmlFor="checkout-notes" className="text-xs text-[#EDE6D8]/80 block">
                Delivery Instructions (Optional)
              </label>
              <input
                id="checkout-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred delivery hours or gate instructions"
                className="w-full rounded-2xl bg-white/[0.03] ring-1 ring-white/15 px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none"
              />
            </div>

            {/* Payment Method (COD Default & Highlighted) */}
            <div className="space-y-2.5 pt-2">
              <span className="text-xs text-[#EDE6D8]/80 block">Payment Method</span>
              <div className="space-y-2">
                <label
                  className={`flex items-start gap-3 p-3.5 rounded-2xl cursor-pointer ring-1 transition-all ${
                    paymentMethod === 'cod'
                      ? 'bg-[#C89B3C]/12 ring-[#C89B3C]'
                      : 'bg-white/[0.02] ring-white/10'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1 accent-[#C89B3C]"
                  />
                  <div className="text-xs space-y-1">
                    <div className="font-medium text-[#EDE6D8] flex items-center gap-2">
                      <span>{SITE_CONTENT.commerce.paymentMethods.cod.label}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#C89B3C] text-[#050505] font-semibold">
                        Default
                      </span>
                    </div>
                    <p className="text-[#EDE6D8]/70">
                      {SITE_CONTENT.commerce.paymentMethods.cod.instructions}
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-2xl cursor-pointer ring-1 transition-all ${
                    paymentMethod === 'bank'
                      ? 'bg-[#C89B3C]/12 ring-[#C89B3C]'
                      : 'bg-white/[0.02] ring-white/10'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'bank'}
                    onChange={() => setPaymentMethod('bank')}
                    className="mt-1 accent-[#C89B3C]"
                  />
                  <div className="text-xs space-y-1">
                    <div className="font-medium text-[#EDE6D8]">
                      {SITE_CONTENT.commerce.paymentMethods.bankTransfer.label}
                    </div>
                    <p className="text-[#EDE6D8]/65">
                      IBAN: {SITE_CONTENT.commerce.paymentMethods.bankTransfer.iban}
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-2xl cursor-pointer ring-1 transition-all ${
                    paymentMethod === 'wallet'
                      ? 'bg-[#C89B3C]/12 ring-[#C89B3C]'
                      : 'bg-white/[0.02] ring-white/10'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'wallet'}
                    onChange={() => setPaymentMethod('wallet')}
                    className="mt-1 accent-[#C89B3C]"
                  />
                  <div className="text-xs space-y-1">
                    <div className="font-medium text-[#EDE6D8]">
                      {SITE_CONTENT.commerce.paymentMethods.mobileWallet.label}
                    </div>
                    <p className="text-[#EDE6D8]/65">
                      Account: {SITE_CONTENT.commerce.paymentMethods.mobileWallet.walletNumber}
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {submitError && (
              <p role="alert" className="text-xs text-[#B85D54]">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitState === 'loading'}
              data-testid="submit-order-btn"
              className="w-full rounded-full bg-[#EDE6D8] text-[#050505] hover:bg-white disabled:opacity-50 font-medium text-sm py-4 px-6 btn-press min-h-[48px]"
            >
              {submitState === 'loading'
                ? 'Reserving your order...'
                : `Complete Order · ${formatPkr(finalTotalPkr)}`}
            </button>
          </form>
        )}

        {/* STEP 3: ORDER SUCCESS SCREEN */}
        {step === 'success' && confirmedOrder && (
          <div className="my-auto py-10 text-center space-y-6">
            <div className="w-12 h-12 rounded-full bg-[#6E8B74]/20 ring-1 ring-[#6E8B74] text-[#EDE6D8] flex items-center justify-center mx-auto">
              <Check size={22} />
            </div>

            <div className="space-y-2">
              <span className="text-caption-tracked text-[#C89B3C]">
                ORDER REFERENCE
              </span>
              <h3
                data-testid="order-number-display"
                className="font-instrument text-4xl text-[#EDE6D8] font-normal"
              >
                {confirmedOrder.orderNumber}
              </h3>
              <p className="text-sm text-[#EDE6D8]/80 max-w-xs mx-auto leading-relaxed">
                We will confirm your order by call or WhatsApp before dispatch.
              </p>
            </div>

            <a
              href={confirmedOrder.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent('whatsapp_click', {
                  location: 'order_success',
                  orderNumber: confirmedOrder.orderNumber,
                })
              }
              data-testid="confirm-whatsapp-btn"
              className="w-full rounded-full bg-[#EDE6D8] text-[#050505] hover:bg-white font-medium text-sm py-4 px-6 flex items-center justify-center gap-2 btn-press min-h-[48px]"
            >
              <MessageCircle size={18} />
              <span>Confirm on WhatsApp ({confirmedOrder.totalFormatted})</span>
            </a>

            <button
              type="button"
              onClick={() => {
                setStep('cart');
                onClose();
              }}
              className="text-xs text-[#EDE6D8]/60 hover:text-white underline"
            >
              Continue exploring N9E
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * 5. SHORT POLICY MODALS (Shipping, Returns, Privacy — marked [CONFIRM])
 */
export const PolicyModal: React.FC<{
  activePolicy: PolicyKey;
  onClose: () => void;
}> = ({ activePolicy, onClose }) => {
  if (!activePolicy) return null;
  const content = SITE_CONTENT.policies[activePolicy];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
    >
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
      />
      <div className="relative z-10 w-full max-w-lg rounded-[28px] bg-[#0D0D11] text-[#EDE6D8] ring-1 ring-white/15 p-6 sm:p-8 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between gap-4">
          <h3 id="policy-modal-title" className="font-instrument text-3xl font-normal">
            {content.title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close policy dialog"
            className="liquid-glass rounded-full p-2.5 text-white/80 hover:text-white min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <X size={18} />
          </button>
        </div>
        <div className="space-y-3 text-sm text-[#EDE6D8]/80 leading-relaxed">
          {content.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * 6. EDITORIAL FOOTER & STICKY MOBILE BUY BAR
 */
export const EditorialFooter: React.FC<{
  onOpenPolicy: (policy: PolicyKey) => void;
}> = ({ onOpenPolicy }) => {
  return (
    <footer className="relative z-[1] bg-[#050505] text-[#EDE6D8]/65 border-t border-white/10 py-16 pb-32 md:pb-16 px-6">
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-white/10">
          <div className="space-y-2">
            <div className="text-white font-semibold text-lg tracking-[0.14em]">
              {SITE_CONTENT.brand.shortName}
            </div>
            <p className="text-xs text-[#EDE6D8]/55 max-w-sm">
              {SITE_CONTENT.brand.fullName} · {SITE_CONTENT.brand.concentration} · {SITE_CONTENT.brand.country}
            </p>
          </div>

          {/* Full site footer social icons: Instagram, TikTok (inline SVG), WhatsApp, Email, and Facebook only if confirmed */}
          <div className="flex items-center gap-3">
            <a
              href={SITE_CONTENT.contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Scent No. N9E on Instagram (@n9eperfume)"
              className="liquid-glass rounded-full p-3 text-white/80 hover:text-white hover:bg-white/5 transition-colors min-w-[42px] min-h-[42px] flex items-center justify-center"
            >
              <Instagram size={18} />
            </a>

            <a
              href={SITE_CONTENT.contact.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Scent No. N9E on TikTok (@n9eperfumes)"
              className="liquid-glass rounded-full p-3 text-white/80 hover:text-white hover:bg-white/5 transition-colors min-w-[42px] min-h-[42px] flex items-center justify-center"
            >
              <TikTokIcon size={18} />
            </a>

            <a
              href={SITE_CONTENT.contact.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Order on WhatsApp (0370-6041253)"
              className="liquid-glass rounded-full p-3 text-white/80 hover:text-white hover:bg-white/5 transition-colors min-w-[42px] min-h-[42px] flex items-center justify-center"
            >
              <MessageCircle size={18} />
            </a>

            <a
              href={SITE_CONTENT.contact.emailLink}
              aria-label={`Email Scent No. N9E (${SITE_CONTENT.contact.email})`}
              className="liquid-glass rounded-full p-3 text-white/80 hover:text-white hover:bg-white/5 transition-colors min-w-[42px] min-h-[42px] flex items-center justify-center"
            >
              <Mail size={18} />
            </a>

            {SITE_CONTENT.contact.isFacebookConfirmed && (
              <a
                href={SITE_CONTENT.contact.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Scent No. N9E on Facebook"
                className="liquid-glass rounded-full p-3 text-white/80 hover:text-white hover:bg-white/5 transition-colors min-w-[42px] min-h-[42px] flex items-center justify-center"
              >
                <ExternalLink size={18} />
              </a>
            )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs text-[#EDE6D8]/60">
          <div className="flex flex-wrap gap-6">
            <a href="#collection" className="hover:text-white transition-colors">
              Collection
            </a>
            <a href="#quiz" className="hover:text-white transition-colors">
              Find your N9E
            </a>
            <a href="#gift" className="hover:text-white transition-colors">
              Gift Ritual
            </a>
            <a href="#faq" className="hover:text-white transition-colors">
              FAQ
            </a>
            <button
              type="button"
              onClick={() => onOpenPolicy('shipping')}
              className="hover:text-white transition-colors"
            >
              Shipping Policy [CONFIRM]
            </button>
            <button
              type="button"
              onClick={() => onOpenPolicy('returns')}
              className="hover:text-white transition-colors"
            >
              Returns & Exchange [CONFIRM]
            </button>
            <button
              type="button"
              onClick={() => onOpenPolicy('privacy')}
              className="hover:text-white transition-colors"
            >
              Privacy [CONFIRM]
            </button>
          </div>

          {/* Footer small print per specification: "Scent No. N9E Fragrance" + "Cash on Delivery, confirmed by call or WhatsApp" */}
          <div className="text-xs text-[#EDE6D8]/50 flex flex-wrap items-center gap-2">
            <span>Scent No. N9E Fragrance</span>
            <span>·</span>
            <span>Cash on Delivery, confirmed by call or WhatsApp</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export const StickyMobileBuyBar: React.FC<{
  selectedBottle: BottleContent;
  totalCartCount: number;
  onAddToBag: (bottle: BottleContent) => void;
  onOpenCart: () => void;
}> = ({ selectedBottle, totalCartCount, onAddToBag, onOpenCart }) => {
  return (
    <div
      className="fixed bottom-0 inset-x-0 z-30 md:hidden bg-[#08080A]/92 backdrop-blur-md border-t border-white/15 px-4 pt-3 flex items-center justify-between gap-3"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-[0.2em] text-[#C89B3C] truncate">
          {selectedBottle.code} · {selectedBottle.workingName}
        </div>
        <div className="text-sm font-medium text-[#EDE6D8]">
          {selectedBottle.priceFormatted}{' '}
          <span className="text-[10px] text-[#EDE6D8]/50">· COD</span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onAddToBag(selectedBottle)}
          className="rounded-full bg-[#EDE6D8] text-[#050505] font-medium text-xs px-4 py-2.5 min-h-[42px]"
        >
          Add to bag
        </button>
        <button
          type="button"
          onClick={onOpenCart}
          className="liquid-glass rounded-full text-white text-xs font-medium px-3.5 py-2.5 min-h-[42px]"
        >
          Bag ({totalCartCount})
        </button>
      </div>
    </div>
  );
};
