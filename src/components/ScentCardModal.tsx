import React, { useEffect, useRef, useState } from 'react';
import { Download, X, Share2 } from 'lucide-react';
import { ScentVariant, BRAND_CONFIG } from '../content/config';
import { formatPkr } from '../utils/commerce';

interface ScentCardModalProps {
  variant: ScentVariant | null;
  onClose: () => void;
  collectorName?: string;
}

/**
 * Generates a shareable 9:16 (1080x1920) Instagram Story "My Scent Card"
 * client-side using HTML5 Canvas in the selected bottle's exact color world.
 */
export const ScentCardModal: React.FC<ScentCardModalProps> = ({
  variant,
  onClose,
  collectorName = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [customTag, setCustomTag] = useState(collectorName);
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    if (!variant || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1080;
    const h = 1920;
    canvas.width = w;
    canvas.height = h;

    // 1. Background Color World Radial Gradient
    const bgGrad = ctx.createRadialGradient(w / 2, h * 0.45, 80, w / 2, h * 0.5, 1100);
    bgGrad.addColorStop(0, variant.colors.primary);
    bgGrad.addColorStop(0.55, variant.colors.pageWash);
    bgGrad.addColorStop(1, '#0A0A0A');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Architectural Hairline Frame
    ctx.strokeStyle = 'rgba(200, 155, 60, 0.42)';
    ctx.lineWidth = 2;
    ctx.strokeRect(64, 64, w - 128, h - 128);

    // 3. Giant Editorial Exhibit Numeral
    ctx.fillStyle = 'rgba(244, 239, 230, 0.07)';
    ctx.font = '700 420px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(variant.number, w / 2, 620);

    // 4. Top Brand Header
    ctx.fillStyle = '#E2B857';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SCENT NO.', w / 2, 165);

    ctx.fillStyle = '#C89B3C';
    ctx.font = '700 132px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('N9E', w / 2, 285);

    ctx.fillStyle = '#E2B857';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('F R A G R A N C E', w / 2, 332);

    // 5. Center Bottle Silhouette Illustration
    ctx.save();
    ctx.translate(w / 2, 860);

    // Glow halo
    const glow = ctx.createRadialGradient(0, 0, 20, 0, 0, 320);
    glow.addColorStop(0, variant.colors.secondary);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 320, 0, Math.PI * 2);
    ctx.fill();

    // Bottle Cap
    ctx.fillStyle = '#111115';
    if (variant.slug === 'ember') {
      ctx.beginPath();
      ctx.arc(0, -210, 95, 0, Math.PI * 2);
      ctx.fill();
    } else if (variant.slug === 'verdant') {
      ctx.beginPath();
      ctx.moveTo(-75, -135);
      ctx.lineTo(-105, -245);
      ctx.lineTo(0, -295);
      ctx.lineTo(105, -245);
      ctx.lineTo(75, -135);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#C89B3C';
      ctx.fillRect(-65, -135, 130, 32);
    } else if (variant.slug === 'azure') {
      ctx.fillRect(-68, -260, 136, 135);
    } else {
      ctx.fillRect(-105, -245, 210, 68);
      ctx.fillRect(-55, -177, 110, 52);
    }

    // Bottle Body
    const bottleGrad = ctx.createLinearGradient(0, -120, 0, 260);
    bottleGrad.addColorStop(0, variant.colors.secondary);
    bottleGrad.addColorStop(0.6, variant.colors.primary);
    bottleGrad.addColorStop(1, variant.colors.deep);
    ctx.fillStyle = bottleGrad;
    ctx.strokeStyle = '#C89B3C';
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.roundRect(-150, -115, 300, 370, variant.slug === 'ember' ? 56 : 18);
    ctx.fill();
    ctx.stroke();

    // Gold N9E Stamp on Bottle
    ctx.fillStyle = '#E2B857';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SCENT NO.', 0, 15);
    ctx.font = '700 92px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('N9E', 0, 102);
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('EAU DE PARFUM · 50ml', 0, 148);
    ctx.restore();

    // 6. Exhibition Title & Mood Caption
    ctx.fillStyle = '#C89B3C';
    ctx.font = '600 32px "JetBrains Mono", monospace';
    ctx.fillText(`EXHIBIT ${variant.exhibitCode.toUpperCase()}`, w / 2, 1340);

    ctx.fillStyle = '#F4EFE6';
    ctx.font = '700 84px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(variant.workingName, w / 2, 1435);

    ctx.fillStyle = '#D6D0C4';
    ctx.font = 'italic 36px "Cormorant Garamond", Georgia, serif';
    const cleanMood = variant.moodLine.replace('[CONFIRM]', '').trim();
    ctx.fillText(`“${cleanMood}”`, w / 2, 1515);

    if (customTag.trim()) {
      ctx.fillStyle = '#E2B857';
      ctx.font = '500 30px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`CURATED FOR ${customTag.trim().toUpperCase()}`, w / 2, 1605);
    }

    // 7. Footer Signature
    ctx.fillStyle = 'rgba(200, 155, 60, 0.35)';
    ctx.fillRect(w / 2 - 140, 1675, 280, 2);

    ctx.fillStyle = '#F4EFE6';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `50ml Eau de Parfum · ${formatPkr(variant.pricePkr)}`,
      w / 2,
      1735
    );

    ctx.fillStyle = '#C89B3C';
    ctx.font = '500 26px "JetBrains Mono", monospace';
    ctx.fillText(`${BRAND_CONFIG.instagramHandle} · Pakistan`, w / 2, 1795);

    setDataUrl(canvas.toDataURL('image/png'));
  }, [variant, customTag]);

  if (!variant) return null;

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `Scent-No-N9E-${variant.number}-${variant.workingName}-Story.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scent-card-modal-title"
    >
      <div className="relative w-full max-w-3xl bg-[#111114] border border-[#C89B3C]/30 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close My Scent Card generator"
          className="absolute top-4 right-4 p-2 text-[#A39E93] hover:text-[#F4EFE6] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: 9:16 Live Canvas Preview */}
        <div className="md:col-span-5 flex justify-center">
          <div className="relative w-[220px] sm:w-[250px] aspect-[9/16] border border-[#C89B3C]/40 overflow-hidden shadow-2xl bg-[#0A0A0A]">
            <canvas
              ref={canvasRef}
              data-testid="scent-story-canvas"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* Right: Controls */}
        <div className="md:col-span-7 space-y-5">
          <div className="text-xs font-mono-tabular uppercase tracking-[0.25em] text-[#C89B3C]">
            9:16 INSTAGRAM STORY EDITION
          </div>
          <h3
            id="scent-card-modal-title"
            className="text-2xl sm:text-3xl font-display font-semibold text-[#F4EFE6]"
          >
            My N9E Scent Card — {variant.exhibitCode} {variant.workingName}
          </h3>
          <p className="text-sm text-[#A39E93] leading-relaxed">
            Rendered client-side at 1080×1920 in {variant.workingName}’s sampled color world (
            <span className="font-mono-tabular text-[#F4EFE6]">{variant.colors.primary}</span>).
            Save and share directly to your Instagram Story or WhatsApp Status.
          </p>

          <div>
            <label
              htmlFor="scent-card-collector-name"
              className="block text-xs uppercase tracking-widest text-[#A39E93] mb-2"
            >
              Personalize Collector Name (Optional)
            </label>
            <input
              id="scent-card-collector-name"
              type="text"
              maxLength={28}
              value={customTag}
              onChange={(e) => setCustomTag(e.target.value)}
              placeholder="e.g. Ayesha Khan"
              className="w-full bg-[#0A0A0A] border border-white/15 px-4 py-2.5 text-sm text-[#F4EFE6] focus:outline-none focus:border-[#C89B3C]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#C89B3C] text-[#0A0A0A] text-xs font-semibold uppercase tracking-widest hover:bg-[#E2B857] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              Download 9:16 Story PNG
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-4 py-3 border border-white/15 text-xs uppercase tracking-widest text-[#F4EFE6] hover:border-[#C89B3C] transition-colors whitespace-nowrap shrink-0"
            >
              <Share2 className="w-4 h-4" />
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
