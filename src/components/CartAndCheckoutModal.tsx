import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShieldCheck,
  MessageCircle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { BRAND_CONFIG, SCENT_VARIANTS, ScentVariant } from '../content/config';
import {
  formatPkr,
  validatePakistanPhone,
  calculateCartSummary,
  buildWhatsAppOrderUrl,
} from '../utils/commerce';

export interface CartItem {
  variant: ScentVariant;
  quantity: number;
}

interface CartAndCheckoutModalProps {
  isOpen: boolean;
  initialStep?: 'cart' | 'checkout';
  onClose: () => void;
  items: CartItem[];
  giftMessage: string;
  onGiftMessageChange: (msg: string) => void;
  onUpdateQty: (variantId: string, newQty: number) => void;
  onAddVariant: (variant: ScentVariant, qty: number) => void;
  onClearCart: () => void;
}

interface ConfirmedOrderData {
  orderId: string;
  customerName: string;
  phoneDisplay: string;
  city: string;
  address: string;
  paymentMethod: string;
  totalPkr: number;
  whatsappUrl: string;
  storageMode: string;
}

export const CartAndCheckoutModal: React.FC<CartAndCheckoutModalProps> = ({
  isOpen,
  initialStep = 'cart',
  onClose,
  items,
  giftMessage,
  onGiftMessageChange,
  onUpdateQty,
  onAddVariant,
  onClearCart,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>(initialStep);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoFeedback, setPromoFeedback] = useState('');

  // Guest Checkout Fields (Pakistan)
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Karachi');
  const [customCity, setCustomCity] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<
    'Cash on Delivery (COD)' | 'Bank Transfer (IBFT / Raast)' | 'JazzCash / Easypaisa'
  >('Cash on Delivery (COD)');
  const [honeypot, setHoneypot] = useState('');

  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrderData | null>(null);

  if (!isOpen) return null;

  const summary = calculateCartSummary(
    items.map((i) => ({
      variantId: i.variant.id,
      exhibitCode: i.variant.exhibitCode,
      name: i.variant.workingName,
      pricePkr: i.variant.pricePkr,
      quantity: i.quantity,
    })),
    {
      singleBottlePricePkr: BRAND_CONFIG.pricing.singleBottlePkr,
      bundleTwoPricePkr: BRAND_CONFIG.pricing.bundleTwoBottlesPkr,
      freeDeliveryThresholdPkr: BRAND_CONFIG.pricing.freeDeliveryThresholdPkr,
      standardDeliveryFeePkr: BRAND_CONFIG.pricing.standardDeliveryFeePkr,
      promoCode: appliedPromo,
    }
  );

  // Suggest a complementary bottle if user has 1 bottle in bag (for "Any 2 Bottles" bundle)
  const complementaryVariant =
    SCENT_VARIANTS.find((v) => !items.some((i) => i.variant.id === v.id)) || SCENT_VARIANTS[0];

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'N9E10') {
      setAppliedPromo('N9E10');
      setPromoFeedback('Applied 10% Welcome Privilege (N9E10).');
    } else if (code === 'BUNDLE500') {
      if (summary.totalBottles >= 2) {
        setAppliedPromo('BUNDLE500');
        setPromoFeedback('Applied Rs. 500 Collector Rebate (BUNDLE500).');
      } else {
        setPromoFeedback('Add at least 2 bottles to use BUNDLE500.');
      }
    } else {
      setAppliedPromo('');
      setPromoFeedback('Code not recognized. Try N9E10 or BUNDLE500.');
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (customerName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }

    const phoneValidation = validatePakistanPhone(phone);
    if (!phoneValidation.valid) {
      setFormError(
        phoneValidation.error ||
          'Enter a valid 11-digit Pakistani mobile number starting with 03 (e.g. 0300-1234567).'
      );
      return;
    }

    const resolvedCity = city === 'Other' ? customCity.trim() : city;
    if (!resolvedCity) {
      setFormError('Please enter your city name.');
      return;
    }

    if (address.trim().length < 8) {
      setFormError(
        'Please enter your complete delivery address (House/Flat, Street/Block, Area & Landmark).'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        customerName: customerName.trim(),
        phone: phoneValidation.cleanedLocal,
        city,
        customCity: customCity.trim(),
        address: address.trim(),
        notes: notes.trim(),
        giftMessage: giftMessage.trim(),
        paymentMethod,
        promoCode: appliedPromo,
        website_url: honeypot, // anti-spam honeypot
        items: items.map((i) => ({
          variantId: i.variant.id,
          exhibitCode: i.variant.exhibitCode,
          name: i.variant.workingName,
          quantity: i.quantity,
          pricePkr: i.variant.pricePkr,
        })),
        totalPkr: summary.finalTotalPkr,
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not submit order.');
      }

      setConfirmedOrder({
        orderId: data.order.orderId,
        customerName: data.order.customerName,
        phoneDisplay: data.order.phoneDisplay,
        city: data.order.city,
        address: data.order.address,
        paymentMethod: data.order.paymentMethod,
        totalPkr: data.order.totalPkr,
        whatsappUrl: data.order.whatsappUrl,
        storageMode: data.storageMode,
      });
      setStep('confirmed');
      onClearCart();
    } catch (err: unknown) {
      // Fallback: even if backend is unreachable, provide direct WhatsApp ordering
      const fallbackWaUrl = buildWhatsAppOrderUrl({
        whatsappInternational: BRAND_CONFIG.whatsappInternational,
        items: items.map((i) => ({
          exhibitCode: i.variant.exhibitCode,
          name: i.variant.workingName,
          quantity: i.quantity,
          pricePkr: i.variant.pricePkr,
        })),
        totalPkr: summary.finalTotalPkr,
        customerName: customerName.trim(),
        customerPhone: phoneValidation.displayFormat,
        city: resolvedCity,
        address: address.trim(),
        giftMessage: giftMessage.trim(),
        paymentMethod,
        orderId: 'WA-DIRECT',
      });
      setConfirmedOrder({
        orderId: 'WA-DIRECT',
        customerName: customerName.trim(),
        phoneDisplay: phoneValidation.displayFormat,
        city: resolvedCity,
        address: address.trim(),
        paymentMethod,
        totalPkr: summary.finalTotalPkr,
        whatsappUrl: fallbackWaUrl,
        storageMode: 'whatsapp-only-fallback',
      });
      setStep('confirmed');
      onClearCart();
    } finally {
      setIsSubmitting(false);
    }
  };

  const directBagWhatsAppUrl = buildWhatsAppOrderUrl({
    whatsappInternational: BRAND_CONFIG.whatsappInternational,
    items: items.map((i) => ({
      exhibitCode: i.variant.exhibitCode,
      name: i.variant.workingName,
      quantity: i.quantity,
      pricePkr: i.variant.pricePkr,
    })),
    totalPkr: summary.finalTotalPkr,
    giftMessage,
    paymentMethod,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div className="relative w-full max-w-lg bg-[#0E0E11] border-l border-[#C89B3C]/30 h-[100dvh] flex flex-col justify-between overflow-y-auto">
        {/* Drawer Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-5 bg-[#0E0E11]/95 backdrop-blur border-b border-white/10">
          <div>
            <div className="text-[10px] font-mono-tabular uppercase tracking-[0.28em] text-[#C89B3C]">
              SCENT NO. N9E · PAKISTAN
            </div>
            <h2 id="drawer-title" className="text-xl font-display font-semibold text-[#F4EFE6]">
              {step === 'cart'
                ? `Your Collector Bag (${summary.totalBottles})`
                : step === 'checkout'
                ? 'Guest Checkout — Cash on Delivery'
                : `Order Confirmed — #${confirmedOrder?.orderId}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag drawer"
            className="p-2 text-[#A39E93] hover:text-[#F4EFE6]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: SLIDE-IN CART VIEW */}
        {step === 'cart' && (
          <div className="p-6 space-y-6 flex-1">
            {/* Free Delivery Progress Bar */}
            <div className="border border-white/10 bg-[#141418] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#F4EFE6] font-medium">
                  {summary.amountToFreeDeliveryPkr === 0 && summary.totalBottles > 0
                    ? 'Unlocked Complimentary Nationwide Delivery + 3ml Vial'
                    : `Add ${formatPkr(summary.amountToFreeDeliveryPkr)} for Free Delivery`}
                </span>
                <span className="font-mono-tabular text-[#C89B3C]">
                  {summary.freeDeliveryProgress}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[#C89B3C] transition-all duration-300"
                  style={{ width: `${summary.freeDeliveryProgress}%` }}
                />
              </div>
            </div>

            {items.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <p className="text-lg font-display text-[#A39E93]">
                  Your N9E collector bag is currently empty.
                </p>
                <div className="flex justify-center gap-2">
                  {SCENT_VARIANTS.slice(0, 2).map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => onAddVariant(v, 1)}
                      className="px-4 py-2.5 border border-[#C89B3C]/40 text-xs font-mono-tabular text-[#F4EFE6] hover:bg-[#C89B3C]/15"
                    >
                      + Add {v.exhibitCode} {v.workingName}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {/* Cart Items List */}
                <div className="space-y-4">
                  {items.map(({ variant, quantity }) => (
                    <div
                      key={variant.id}
                      className="flex items-center justify-between gap-4 border border-white/10 bg-[#141418]/70 p-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full inline-block"
                            style={{ backgroundColor: variant.colors.primary }}
                          />
                          <span className="text-xs font-mono-tabular text-[#C89B3C]">
                            {variant.exhibitCode}
                          </span>
                          <span className="text-base font-display font-semibold text-[#F4EFE6]">
                            {variant.workingName}
                          </span>
                        </div>
                        <div className="text-xs text-[#A39E93]">
                          50ml Eau de Parfum + 3ml Tester Vial · Magnetic Box
                        </div>
                        <div className="text-sm font-mono-tabular text-[#E2B857]">
                          {formatPkr(variant.pricePkr * quantity)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(variant.id, quantity - 1)}
                          aria-label={`Decrease quantity of ${variant.workingName}`}
                          className="p-1.5 border border-white/15 text-[#A39E93] hover:text-[#F4EFE6]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center font-mono-tabular text-sm">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(variant.id, quantity + 1)}
                          aria-label={`Increase quantity of ${variant.workingName}`}
                          className="p-1.5 border border-white/15 text-[#A39E93] hover:text-[#F4EFE6]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(variant.id, 0)}
                          aria-label={`Remove ${variant.workingName} from bag`}
                          className="p-1.5 text-[#A39E93] hover:text-red-400 ml-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bundle Upsell ("Any 2 Bottles for Rs. 8,999") */}
                {summary.totalBottles % 2 === 1 && (
                  <div className="border border-[#C89B3C]/40 bg-[#C89B3C]/10 p-4 flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-xs font-mono-tabular uppercase text-[#E2B857] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        Bundle Privilege: Any 2 Bottles for {formatPkr(BRAND_CONFIG.pricing.bundleTwoBottlesPkr)}
                      </div>
                      <p className="text-xs text-[#D6D0C4]">
                        Add {complementaryVariant.exhibitCode} {complementaryVariant.workingName} and save Rs. 999 immediately.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddVariant(complementaryVariant, 1)}
                      className="px-3 py-2 bg-[#C89B3C] text-[#0A0A0A] text-xs font-semibold uppercase tracking-wider hover:bg-[#E2B857] whitespace-nowrap shrink-0"
                    >
                      + Add {complementaryVariant.exhibitCode}
                    </button>
                  </div>
                )}

                {/* Gift Card Note */}
                <div>
                  <label
                    htmlFor="cart-gift-message"
                    className="block text-xs font-mono-tabular uppercase tracking-wider text-[#A39E93] mb-1.5"
                  >
                    Gift Box Card Note (Complimentary)
                  </label>
                  <input
                    id="cart-gift-message"
                    type="text"
                    value={giftMessage}
                    onChange={(e) => onGiftMessageChange(e.target.value)}
                    placeholder="Optional dedication for the magnetic gift box..."
                    className="w-full bg-[#141418] border border-white/15 px-3.5 py-2 text-xs text-[#F4EFE6] focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>

                {/* Discount Code Field */}
                <form onSubmit={handleApplyPromo} className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Discount code (e.g. N9E10)"
                      aria-label="Discount code"
                      className="flex-1 bg-[#141418] border border-white/15 px-3.5 py-2 text-xs text-[#F4EFE6] uppercase focus:outline-none focus:border-[#C89B3C]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 border border-white/20 text-xs uppercase tracking-widest text-[#F4EFE6] hover:border-[#C89B3C]"
                    >
                      Apply
                    </button>
                  </div>
                  {promoFeedback && (
                    <div className="text-xs font-mono-tabular text-[#E2B857]">
                      {promoFeedback}
                    </div>
                  )}
                </form>

                {/* Price Breakdown */}
                <div className="border-t border-white/10 pt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-[#A39E93]">
                    <span>Subtotal ({summary.totalBottles} × 50ml EDP)</span>
                    <span className="font-mono-tabular">{formatPkr(summary.subtotalPkr)}</span>
                  </div>
                  {summary.bundleDiscountPkr > 0 && (
                    <div className="flex justify-between text-emerald-400 text-xs">
                      <span>Any 2 Bottles Bundle Savings ({summary.bundlePairsCount} pair)</span>
                      <span className="font-mono-tabular">
                        - {formatPkr(summary.bundleDiscountPkr)}
                      </span>
                    </div>
                  )}
                  {summary.promoDiscountPkr > 0 && (
                    <div className="flex justify-between text-emerald-400 text-xs">
                      <span>Privilege Code ({appliedPromo})</span>
                      <span className="font-mono-tabular">
                        - {formatPkr(summary.promoDiscountPkr)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#A39E93] text-xs">
                    <span>Nationwide Courier Delivery</span>
                    <span className="font-mono-tabular text-[#E2B857]">
                      {summary.shippingPkr === 0 ? 'FREE' : formatPkr(summary.shippingPkr)}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-semibold text-[#F4EFE6] pt-2 border-t border-white/10">
                    <span>Total (PKR)</span>
                    <span className="font-mono-tabular text-[#E2B857]">
                      {formatPkr(summary.finalTotalPkr)}
                    </span>
                  </div>
                </div>

                {/* Proceed to Checkout or WhatsApp */}
                <div className="space-y-3 pt-2">
                  <button
                    type="button"
                    data-testid="proceed-to-checkout-btn"
                    onClick={() => setStep('checkout')}
                    className="w-full inline-flex items-center justify-center gap-2 py-4 bg-[#C89B3C] text-[#0A0A0A] text-xs font-semibold uppercase tracking-widest hover:bg-[#E2B857] transition-colors"
                  >
                    <span>Proceed to Guest Checkout (COD)</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <a
                    href={directBagWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 border border-emerald-500/40 bg-emerald-950/30 text-xs font-semibold uppercase tracking-widest text-emerald-200 hover:bg-emerald-900/40 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Order Instantly on WhatsApp
                  </a>
                </div>
              </>
            )}
          </div>
        )}

        {/* STEP 2: PAKISTAN GUEST CHECKOUT FORM */}
        {step === 'checkout' && (
          <form onSubmit={handlePlaceOrder} className="p-6 space-y-5 flex-1">
            <button
              type="button"
              onClick={() => setStep('cart')}
              className="text-xs font-mono-tabular uppercase tracking-wider text-[#A39E93] hover:text-[#F4EFE6]"
            >
              ← Back to Bag ({summary.totalBottles} items · {formatPkr(summary.finalTotalPkr)})
            </button>

            <div className="border border-[#C89B3C]/30 bg-[#141418] p-3.5 text-xs text-[#D6D0C4] flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#C89B3C] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#F4EFE6] block">
                  {BRAND_CONFIG.delivery.verificationNotice}
                </strong>
                <span>{BRAND_CONFIG.delivery.estimateMajorCities}</span>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                data-testid="checkout-error-alert"
                className="p-3.5 border border-red-500/50 bg-red-950/40 text-xs text-red-200"
              >
                {formError}
              </div>
            )}

            {/* Anti-spam Honeypot (hidden from human users) */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website_url">Website</label>
              <input
                id="website_url"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="checkout-name"
                className="block text-xs font-mono-tabular uppercase tracking-wider text-[#A39E93] mb-1.5"
              >
                Full Name *
              </label>
              <input
                id="checkout-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Hamza Tariq"
                className="w-full bg-[#141418] border border-white/15 px-4 py-3 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#C89B3C]"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-phone"
                className="block text-xs font-mono-tabular uppercase tracking-wider text-[#A39E93] mb-1.5"
              >
                Mobile Number (Pakistan 11 Digits Starting 03) *
              </label>
              <input
                id="checkout-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03XX-XXXXXXX (e.g. 03001234567)"
                className="w-full bg-[#141418] border border-white/15 px-4 py-3 text-sm font-mono-tabular text-[#F4EFE6] focus:outline-none focus:border-[#C89B3C]"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-city"
                className="block text-xs font-mono-tabular uppercase tracking-wider text-[#A39E93] mb-1.5"
              >
                City *
              </label>
              <select
                id="checkout-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-[#141418] border border-white/15 px-4 py-3 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#C89B3C]"
              >
                {BRAND_CONFIG.citiesServed.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {city === 'Other' && (
              <div>
                <label
                  htmlFor="checkout-custom-city"
                  className="block text-xs font-mono-tabular uppercase tracking-wider text-[#A39E93] mb-1.5"
                >
                  Enter Your City / Town *
                </label>
                <input
                  id="checkout-custom-city"
                  type="text"
                  required
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  placeholder="Enter city or district name"
                  className="w-full bg-[#141418] border border-white/15 px-4 py-3 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#C89B3C]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="checkout-address"
                className="block text-xs font-mono-tabular uppercase tracking-wider text-[#A39E93] mb-1.5"
              >
                Full Delivery Address *
              </label>
              <textarea
                id="checkout-address"
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House/Flat No., Street, Block/Phase, Sector, Nearest Landmark"
                className="w-full bg-[#141418] border border-white/15 px-4 py-2.5 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#C89B3C]"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-notes"
                className="block text-xs font-mono-tabular uppercase tracking-wider text-[#A39E93] mb-1.5"
              >
                Delivery Instructions / Preferred Call Time (Optional)
              </label>
              <input
                id="checkout-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Call before delivery, leave at reception..."
                className="w-full bg-[#141418] border border-white/15 px-4 py-2.5 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#C89B3C]"
              />
            </div>

            {/* Payment Method Selection (COD Default Highlighted) */}
            <div className="space-y-2.5">
              <div className="text-xs font-mono-tabular uppercase tracking-wider text-[#A39E93]">
                Payment Method *
              </div>
              {(
                [
                  {
                    id: 'Cash on Delivery (COD)',
                    title: 'Cash on Delivery (COD) — Recommended',
                    desc: 'Pay in PKR cash upon receiving your sealed N9E magnetic box.',
                  },
                  {
                    id: 'Bank Transfer (IBFT / Raast)',
                    title: 'Bank Transfer (IBFT / Raast) [CONFIRM]',
                    desc: 'Account details shown immediately after order placement.',
                  },
                  {
                    id: 'JazzCash / Easypaisa',
                    title: 'JazzCash / Easypaisa Mobile Wallet [CONFIRM]',
                    desc: 'Wallet transfer instructions shown after order placement.',
                  },
                ] as const
              ).map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`w-full text-left p-3.5 border transition-colors ${
                    paymentMethod === pm.id
                      ? 'border-[#C89B3C] bg-[#C89B3C]/12'
                      : 'border-white/10 bg-[#141418] hover:border-white/25'
                  }`}
                >
                  <div className="text-xs font-semibold text-[#F4EFE6]">{pm.title}</div>
                  <div className="text-[11px] text-[#A39E93] mt-0.5">{pm.desc}</div>
                </button>
              ))}
            </div>

            <div className="border-t border-white/10 pt-4 flex items-center justify-between text-base font-semibold">
              <span>Total Payable</span>
              <span className="font-mono-tabular text-[#E2B857]">
                {formatPkr(summary.finalTotalPkr)}
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              data-testid="submit-order-btn"
              className="w-full py-4 bg-[#C89B3C] text-[#0A0A0A] text-xs font-semibold uppercase tracking-widest hover:bg-[#E2B857] transition-colors disabled:opacity-50"
            >
              {isSubmitting
                ? 'Confirming Order...'
                : `Place Order — ${formatPkr(summary.finalTotalPkr)}`}
            </button>
          </form>
        )}

        {/* STEP 3: ORDER CONFIRMED RECEIPT + PAYMENT & WHATSAPP INSTRUCTIONS */}
        {step === 'confirmed' && confirmedOrder && (
          <div
            data-testid="order-confirmed-view"
            className="p-6 space-y-6 flex-1"
          >
            <div className="border border-emerald-500/40 bg-emerald-950/25 p-5 space-y-2">
              <div className="flex items-center gap-2 text-emerald-300 text-xs font-mono-tabular uppercase tracking-widest">
                <CheckCircle2 className="w-4 h-4" />
                Order Recorded · #{confirmedOrder.orderId}
              </div>
              <h3 className="text-2xl font-display font-semibold text-[#F4EFE6]">
                Thank you, {confirmedOrder.customerName}
              </h3>
              <p className="text-xs text-[#D6D0C4] leading-relaxed">
                {BRAND_CONFIG.delivery.verificationNotice} Your 50ml flacon(s) and complimentary 3ml N9E Experience Tester Vial are being prepared.
              </p>
            </div>

            {/* Order Details Summary */}
            <div className="border border-white/10 bg-[#141418] p-5 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#A39E93]">Order Reference</span>
                <span className="font-mono-tabular text-[#F4EFE6]">
                  #{confirmedOrder.orderId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A39E93]">Verified Mobile</span>
                <span className="font-mono-tabular text-[#F4EFE6]">
                  {confirmedOrder.phoneDisplay}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A39E93]">Destination</span>
                <span className="text-[#F4EFE6]">{confirmedOrder.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A39E93]">Payment Method</span>
                <span className="text-[#E2B857]">{confirmedOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/10 text-sm font-semibold">
                <span className="text-[#F4EFE6]">Total Amount</span>
                <span className="font-mono-tabular text-[#E2B857]">
                  {formatPkr(confirmedOrder.totalPkr)}
                </span>
              </div>
            </div>

            {/* Post-Order Bank / JazzCash / Easypaisa Instructions (Marked [CONFIRM]) */}
            {confirmedOrder.paymentMethod !== 'Cash on Delivery (COD)' && (
              <div className="border border-[#C89B3C]/40 bg-[#C89B3C]/10 p-5 space-y-2 text-xs">
                <div className="font-mono-tabular uppercase text-[#E2B857]">
                  TRANSFER INSTRUCTIONS [CONFIRM ACCOUNT DETAILS]
                </div>
                {confirmedOrder.paymentMethod === 'Bank Transfer (IBFT / Raast)' ? (
                  <div className="space-y-1 text-[#F4EFE6]">
                    <div>Bank: {BRAND_CONFIG.paymentDetails.bankTransfer.bankName}</div>
                    <div>Title: {BRAND_CONFIG.paymentDetails.bankTransfer.accountTitle}</div>
                    <div className="font-mono-tabular">
                      Account: {BRAND_CONFIG.paymentDetails.bankTransfer.accountNumber}
                    </div>
                    <div className="font-mono-tabular">
                      IBAN: {BRAND_CONFIG.paymentDetails.bankTransfer.iban}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1 text-[#F4EFE6]">
                    <div>Wallet: {BRAND_CONFIG.paymentDetails.mobileWallet.provider}</div>
                    <div>Title: {BRAND_CONFIG.paymentDetails.mobileWallet.accountTitle}</div>
                    <div className="font-mono-tabular">
                      Number: {BRAND_CONFIG.paymentDetails.mobileWallet.walletNumber}
                    </div>
                  </div>
                )}
                <p className="text-[#A39E93] pt-1">
                  Please share your payment screenshot on WhatsApp using the button below to expedite dispatch.
                </p>
              </div>
            )}

            <a
              href={confirmedOrder.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-4 bg-emerald-600 text-white text-xs font-semibold uppercase tracking-widest hover:bg-emerald-500 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Send Confirmation on WhatsApp ({BRAND_CONFIG.phoneDisplay})
            </a>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 border border-white/15 text-xs uppercase tracking-widest text-[#A39E93] hover:text-[#F4EFE6]"
            >
              Continue Exploring N9E
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
