import React from 'react';
import { X } from 'lucide-react';
import { BRAND_CONFIG, UNCONFIRMED_PLACEHOLDERS } from '../content/config';

export type LegalModalType = 'shipping' | 'returns' | 'privacy' | 'placeholders' | null;

interface LegalModalProps {
  activeModal: LegalModalType;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ activeModal, onClose }) => {
  if (!activeModal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div className="relative w-full max-w-2xl bg-[#111114] border border-[#C89B3C]/35 p-6 sm:p-8 max-h-[85dvh] overflow-y-auto space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close policy dialog"
          className="absolute top-4 right-4 p-2 text-[#A39E93] hover:text-[#F4EFE6]"
        >
          <X className="w-5 h-5" />
        </button>

        {activeModal === 'shipping' && (
          <>
            <div className="text-xs font-mono-tabular uppercase tracking-widest text-[#C89B3C]">
              POLICY TEMPLATE [CONFIRM]
            </div>
            <h3 id="legal-modal-title" className="text-2xl font-display font-semibold text-[#F4EFE6]">
              Shipping & Nationwide Cash on Delivery Policy
            </h3>
            <div className="space-y-3 text-sm text-[#D6D0C4] leading-relaxed">
              <p>
                <strong>Verification Before Dispatch:</strong> {BRAND_CONFIG.delivery.verificationNotice}
              </p>
              <p>
                <strong>Delivery Timelines:</strong> {BRAND_CONFIG.delivery.estimateMajorCities}. {BRAND_CONFIG.delivery.estimateOtherCities}. [CONFIRM courier partner: TCS / Leopards / PostEx].
              </p>
              <p>
                <strong>Shipping Charges:</strong> Complimentary delivery across Pakistan on all orders over Rs. {BRAND_CONFIG.pricing.freeDeliveryThresholdPkr.toLocaleString()} (all 50ml N9E flacons qualify for free shipping).
              </p>
            </div>
          </>
        )}

        {activeModal === 'returns' && (
          <>
            <div className="text-xs font-mono-tabular uppercase tracking-widest text-[#C89B3C]">
              POLICY TEMPLATE [CONFIRM]
            </div>
            <h3 id="legal-modal-title" className="text-2xl font-display font-semibold text-[#F4EFE6]">
              Returns, Exchange & 3ml Tester Vial Policy
            </h3>
            <div className="space-y-3 text-sm text-[#D6D0C4] leading-relaxed">
              <p>
                <strong>Try Before Unsealing:</strong> {BRAND_CONFIG.delivery.tryBeforeOpenPolicy}
              </p>
              <p>
                <strong>Eligibility [CONFIRM]:</strong> To qualify for an exchange or refund within 7 days of delivery, the main 50ml bottle and its magnetic gift box must remain unopened, un-sprayed, and in original condition. Only the complimentary 3ml tester vial may be used for skin testing.
              </p>
              <p>
                <strong>Damaged in Transit:</strong> If your glass flacon arrives damaged, contact us on WhatsApp ({BRAND_CONFIG.phoneDisplay}) within 24 hours with an unboxing photo/video for a complimentary replacement.
              </p>
            </div>
          </>
        )}

        {activeModal === 'privacy' && (
          <>
            <div className="text-xs font-mono-tabular uppercase tracking-widest text-[#C89B3C]">
              POLICY TEMPLATE [CONFIRM]
            </div>
            <h3 id="legal-modal-title" className="text-2xl font-display font-semibold text-[#F4EFE6]">
              Privacy Policy — Scent No. N9E Fragrance (Pakistan)
            </h3>
            <div className="space-y-3 text-sm text-[#D6D0C4] leading-relaxed">
              <p>
                Scent No. N9E Fragrance collects only the information necessary to fulfill and verify your order across Pakistan: Full Name, Mobile Number (03XX-XXXXXXX), City, and Delivery Address.
              </p>
              <p>
                Your phone number is used strictly for order confirmation via call/WhatsApp and courier dispatch updates. We never sell or share customer data with third-party marketers. [CONFIRM official registered business address & email].
              </p>
            </div>
          </>
        )}

        {activeModal === 'placeholders' && (
          <>
            <div className="text-xs font-mono-tabular uppercase tracking-widest text-[#E2B857]">
              HIDDEN VARIABLES & [CONFIRM] AUDIT REPORT
            </div>
            <h3 id="legal-modal-title" className="text-2xl font-display font-semibold text-[#F4EFE6]">
              Unconfirmed Items Checklist (`npm run check:placeholders`)
            </h3>
            <p className="text-xs text-[#A39E93]">
              Per project rules, zero unverified facts (notes, longevity hours, oil origin, customer reviews) were invented. Edit <code className="text-[#E2B857]">src/content/config.ts</code> to replace these placeholders:
            </p>
            <div className="space-y-3">
              {UNCONFIRMED_PLACEHOLDERS.map((item) => (
                <div key={item.id} className="border border-white/10 bg-[#0A0A0A] p-3.5 text-xs space-y-1">
                  <div className="font-semibold text-[#E2B857]">{item.field}</div>
                  <div className="font-mono-tabular text-[11px] text-[#A39E93]">{item.location}</div>
                  <div className="text-[#F4EFE6]">Current: {item.currentValue}</div>
                  <div className="text-[#A39E93] italic">{item.reason}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
