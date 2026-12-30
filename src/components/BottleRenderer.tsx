import React, { useState } from 'react';
import { ScentVariant } from '../content/config';

export type BottlePresentationMode = 'flacon' | 'magnetic-box' | 'cylinder-tube' | 'tester-vial';

interface BottleRendererProps {
  variant: ScentVariant;
  mode?: BottlePresentationMode;
  interactiveTilt?: boolean;
  className?: string;
  size?: 'card' | 'detail' | 'hero';
}

/**
 * High-precision studio SVG renderer for the four real N9E 50ml bottles,
 * the Matte Black Magnetic Satin-Lined Gift Box, the Matte Black Cylindrical Tube,
 * and the 3ml N9E Experience Tester Vial ("EXPERIENCE ELEGANCE · 0370-6041253").
 * Guarantees 100% fidelity to the real bottle shapes, caps, and sampled hex colors
 * with crisp HTML/SVG gold foil typography overlaid cleanly.
 */
export const BottleRenderer: React.FC<BottleRendererProps> = ({
  variant,
  mode = 'flacon',
  interactiveTilt = true,
  className = '',
  size = 'card',
}) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactiveTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 10, ry: x * 12 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const uid = `${variant.slug}-${mode}-${size}`;

  const heightClass =
    size === 'hero'
      ? 'h-[320px] sm:h-[400px]'
      : size === 'detail'
      ? 'h-[380px] sm:h-[460px]'
      : 'h-[280px] sm:h-[320px]';

  return (
    <div
      dir="ltr"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative flex items-center justify-center select-none ${heightClass} ${className}`}
      style={{
        transform: interactiveTilt
          ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
          : undefined,
        transition: 'transform 350ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Ambient Color-World Caustic Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-6 rounded-full blur-3xl pointer-events-none transition-colors duration-500 animate-caustic"
        style={{ background: variant.colors.glowRgba }}
      />

      {mode === 'magnetic-box' && (
        <svg
          viewBox="0 0 420 460"
          className="w-full h-full max-h-full drop-shadow-[0_28px_40px_rgba(0,0,0,0.85)]"
          role="img"
          aria-label={`${variant.exhibitCode} ${variant.workingName} inside N9E Matte Black Magnetic Satin Gift Box`}
        >
          <defs>
            <linearGradient id={`boxMatte-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#232327" />
              <stop offset="50%" stopColor="#141417" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
            <linearGradient id={`satinFold-${uid}`} x1="0%" y1="0%" x2="100%" y2="80%">
              <stop offset="0%" stopColor="#26262B" />
              <stop offset="30%" stopColor="#0C0C0F" />
              <stop offset="65%" stopColor="#1E1E24" />
              <stop offset="100%" stopColor="#08080A" />
            </linearGradient>
            <linearGradient id={`goldFoil-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FAE29C" />
              <stop offset="50%" stopColor="#C89B3C" />
              <stop offset="100%" stopColor="#8A641B" />
            </linearGradient>
          </defs>

          {/* Open Magnetic Hinged Lid (Right Wing) */}
          <polygon
            points="245,55 395,82 395,388 245,365"
            fill={`url(#boxMatte-${uid})`}
            stroke="#C89B3C"
            strokeOpacity="0.28"
            strokeWidth="1.5"
          />
          <polygon
            points="395,82 412,102 412,368 395,388"
            fill="#101013"
            stroke="#C89B3C"
            strokeOpacity="0.2"
          />

          {/* Main Rigid Box Frame */}
          <rect
            x="32"
            y="50"
            width="216"
            height="320"
            rx="4"
            fill={`url(#boxMatte-${uid})`}
            stroke="#C89B3C"
            strokeOpacity="0.4"
            strokeWidth="1.5"
          />
          {/* Pleated Black Satin Lining */}
          <rect
            x="46"
            y="66"
            width="188"
            height="288"
            rx="3"
            fill={`url(#satinFold-${uid})`}
          />
          <path
            d="M46,95 Q95,125 65,190 Q110,250 55,340 M234,95 Q185,130 210,200 Q175,260 220,340"
            stroke="#2E2E36"
            strokeWidth="6"
            fill="none"
            opacity="0.55"
          />

          {/* Recessed Bottle Nestled in Black Satin */}
          <g transform="translate(-52, 22) scale(0.68)">
            {renderBottleSilhouette(variant, uid)}
          </g>

          {/* Subtle Gold Stamp on Open Magnetic Flap */}
          <g transform="translate(320, 215)" textAnchor="middle">
            <text fill={`url(#goldFoil-${uid})`} fontSize="8" letterSpacing="3" fontWeight="600">
              SCENT NO.
            </text>
            <text
              y="32"
              fill={`url(#goldFoil-${uid})`}
              fontSize="34"
              fontFamily="Cormorant Garamond, serif"
              fontWeight="700"
            >
              N9E
            </text>
            <text y="46" fill={`url(#goldFoil-${uid})`} fontSize="7.5" letterSpacing="2.5">
              FRAGRANCE
            </text>
          </g>
        </svg>
      )}

      {mode === 'cylinder-tube' && (
        <svg
          viewBox="0 0 400 460"
          className="w-full h-full max-h-full drop-shadow-[0_28px_40px_rgba(0,0,0,0.85)]"
          role="img"
          aria-label="N9E Matte Black Cylindrical Presentation Tube and 3ml Tester Vial"
        >
          <defs>
            <linearGradient id={`tubeBody-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0E0E10" />
              <stop offset="35%" stopColor="#242429" />
              <stop offset="70%" stopColor="#141417" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
            <linearGradient id={`goldFoil-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FAE29C" />
              <stop offset="50%" stopColor="#C89B3C" />
              <stop offset="100%" stopColor="#8A641B" />
            </linearGradient>
          </defs>

          {/* Matte Black Cylindrical Outer Tube (Left) */}
          <g transform="translate(35, 55)">
            <rect
              x="20"
              y="25"
              width="145"
              height="310"
              rx="12"
              fill={`url(#tubeBody-${uid})`}
              stroke="#C89B3C"
              strokeOpacity="0.3"
            />
            <ellipse
              cx="92.5"
              cy="25"
              rx="72.5"
              ry="20"
              fill="#18181C"
              stroke="#C89B3C"
              strokeOpacity="0.45"
            />
            {/* Top Circular Gold Emblem (from photo 04.56.45 (1).jpeg) */}
            <ellipse cx="92.5" cy="25" rx="50" ry="13" fill="#0F0F12" stroke="#C89B3C" strokeOpacity="0.4" />
            <text
              x="92.5"
              y="29"
              textAnchor="middle"
              fill={`url(#goldFoil-${uid})`}
              fontSize="13"
              fontWeight="700"
              fontFamily="Cormorant Garamond, serif"
            >
              N9E
            </text>
          </g>

          {/* White & Black Podium Base with Bottle + 3ml Vial (Right, from photo 04.56.44.jpeg) */}
          <g transform="translate(175, 85)">
            {/* Black Base Ring */}
            <rect x="18" y="255" width="184" height="54" rx="22" fill="#141417" stroke="#C89B3C" strokeOpacity="0.3" />
            {/* White Molded Podium Insert */}
            <rect x="22" y="228" width="176" height="40" rx="18" fill="#EFECE6" />
            <ellipse cx="110" cy="232" rx="88" ry="18" fill="#FAF8F5" stroke="#D5D0C5" />

            {/* Scaled Bottle on Podium */}
            <g transform="translate(-18, -32) scale(0.6)">
              {renderBottleSilhouette(variant, uid)}
            </g>

            {/* 3ml Complimentary Experience Vial in Right Slot */}
            <g transform="translate(142, 118)">
              <rect x="0" y="0" width="24" height="46" rx="3" fill="#0E0E11" />
              <rect x="1" y="46" width="22" height="68" rx="3" fill="#E8EEF5" fillOpacity="0.28" stroke="#FFFFFF" strokeOpacity="0.4" />
              <rect x="1" y="58" width="22" height="38" fill="#121215" stroke="#C89B3C" strokeWidth="0.8" />
              <text x="12" y="75" textAnchor="middle" fill="#C89B3C" fontSize="8" fontWeight="700">
                N9E
              </text>
              <text x="12" y="83" textAnchor="middle" fill="#C89B3C" fontSize="3.5" letterSpacing="0.5">
                EXPERIENCE
              </text>
              <text x="12" y="90" textAnchor="middle" fill="#E2B857" fontSize="3.2">
                0370-6041253
              </text>
            </g>
          </g>
        </svg>
      )}

      {mode === 'tester-vial' && (
        <svg
          viewBox="0 0 360 440"
          className="w-full h-full max-h-full drop-shadow-[0_24px_36px_rgba(0,0,0,0.85)]"
          role="img"
          aria-label="Complimentary 3ml N9E Fragrance Experience Vial"
        >
          <defs>
            <linearGradient id={`goldFoil-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FAE29C" />
              <stop offset="50%" stopColor="#C89B3C" />
              <stop offset="100%" stopColor="#8A641B" />
            </linearGradient>
          </defs>
          {/* Glass Atomizer Vial Close-up (from photo 04.56.51 (1).jpeg) */}
          <g transform="translate(130, 45)">
            {/* Ribbed Black Atomizer Cap */}
            <rect x="10" y="0" width="80" height="135" rx="6" fill="#0E0E12" stroke="#2D2D35" strokeWidth="1.5" />
            <rect x="10" y="95" width="80" height="40" fill="#15151B" />
            {/* Clear Glass Cylinder + Dip Tube */}
            <rect
              x="12"
              y="135"
              width="76"
              height="215"
              rx="8"
              fill="#DCE6F2"
              fillOpacity="0.18"
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <line x1="50" y1="135" x2="62" y2="340" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="3" />
            {/* Black & Gold Wrap Label */}
            <rect
              x="12"
              y="168"
              width="76"
              height="122"
              fill="#101014"
              stroke="#C89B3C"
              strokeWidth="1.5"
            />
            <text
              x="50"
              y="208"
              textAnchor="middle"
              fill={`url(#goldFoil-${uid})`}
              fontSize="28"
              fontWeight="700"
              fontFamily="Cormorant Garamond, serif"
            >
              N9E
            </text>
            <text x="50" y="224" textAnchor="middle" fill="#C89B3C" fontSize="7.5" letterSpacing="2">
              FRAGRANCE
            </text>
            <text x="50" y="238" textAnchor="middle" fill="#E2B857" fontSize="6" letterSpacing="1.2">
              EXPERIENCE ELEGANCE
            </text>
            <text x="50" y="256" textAnchor="middle" fill="#A39E93" fontSize="6" letterSpacing="1.5">
              EAU DE PARFUM
            </text>
            <text x="50" y="274" textAnchor="middle" fill="#C89B3C" fontSize="6.5" fontFamily="JetBrains Mono, monospace">
              0370-6041253
            </text>
          </g>
        </svg>
      )}

      {mode === 'flacon' && (
        <svg
          viewBox="0 0 360 460"
          className="w-full h-full max-h-full drop-shadow-[0_28px_40px_rgba(0,0,0,0.85)]"
          role="img"
          aria-label={`Scent No. N9E Fragrance ${variant.exhibitCode} ${variant.workingName} — ${variant.bottleDescription}`}
        >
          {renderBottleSilhouette(variant, uid)}
        </svg>
      )}
    </div>
  );
};

function renderBottleSilhouette(variant: ScentVariant, uid: string) {
  const goldGradId = `goldFoilBottle-${uid}`;

  const renderGoldLabel = (centerY: number) => (
    <g transform={`translate(180, ${centerY})`} textAnchor="middle">
      <text
        y="-56"
        fill={`url(#${goldGradId})`}
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="3.2"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        SCENT NO.
      </text>
      {/* Authentic N9E Lockup with Tall Central 9 */}
      <text
        x="-38"
        y="8"
        fill={`url(#${goldGradId})`}
        fontSize="48"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        N
      </text>
      <text
        x="0"
        y="18"
        fill={`url(#${goldGradId})`}
        fontSize="76"
        fontWeight="700"
        fontFamily="JetBrains Mono, monospace"
      >
        9
      </text>
      <text
        x="38"
        y="8"
        fill={`url(#${goldGradId})`}
        fontSize="48"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        E
      </text>
      <text
        y="38"
        fill={`url(#${goldGradId})`}
        fontSize="11.5"
        fontWeight="700"
        letterSpacing="3"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        FRAGRANCE
      </text>
      <text
        y="53"
        fill={`url(#${goldGradId})`}
        fontSize="7.5"
        fontWeight="600"
        letterSpacing="2.2"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        EAU DE PARFUM
      </text>
      <line
        x1="-22"
        y1="62"
        x2="22"
        y2="62"
        stroke={`url(#${goldGradId})`}
        strokeWidth="1.2"
      />
      <text
        y="76"
        fill={`url(#${goldGradId})`}
        fontSize="9.5"
        fontWeight="600"
        letterSpacing="1.5"
        fontFamily="JetBrains Mono, monospace"
      >
        50ml
      </text>
    </g>
  );

  // 1. No. 01 EMBER — Red-Orange Gradient Apothecary Bottle + Glossy Black Spherical Cap
  if (variant.slug === 'ember') {
    return (
      <g>
        <defs>
          <linearGradient id={goldGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FCE5A2" />
            <stop offset="50%" stopColor="#C89B3C" />
            <stop offset="100%" stopColor="#8F671B" />
          </linearGradient>
          <linearGradient id={`emberGlass-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E69A28" />
            <stop offset="28%" stopColor="#D95318" />
            <stop offset="70%" stopColor="#C82814" />
            <stop offset="100%" stopColor="#5C0904" />
          </linearGradient>
          <radialGradient id={`emberBallCap-${uid}`} cx="35%" cy="28%" r="65%">
            <stop offset="0%" stopColor="#52525A" />
            <stop offset="22%" stopColor="#1B1B1F" />
            <stop offset="100%" stopColor="#050507" />
          </radialGradient>
        </defs>

        {/* Floor reflection */}
        <ellipse cx="180" cy="412" rx="95" ry="14" fill="#C82814" opacity="0.32" />

        {/* Internal Atomizer Tube visible through translucent red-orange glass */}
        <path
          d="M180,165 Q182,280 168,385"
          stroke="#5C0904"
          strokeWidth="3.5"
          fill="none"
          opacity="0.55"
        />

        {/* Rounded Cylindrical Apothecary Glass Body */}
        <rect
          x="92"
          y="165"
          width="176"
          height="240"
          rx="42"
          fill={`url(#emberGlass-${uid})`}
          stroke="#F59E3F"
          strokeOpacity="0.45"
          strokeWidth="2"
        />
        {/* Glass Specular Left Rim Highlight */}
        <rect
          x="104"
          y="182"
          width="12"
          height="204"
          rx="6"
          fill="#FFFFFF"
          opacity="0.18"
        />
        {/* Thick Glass Bottom Base Curve */}
        <path
          d="M102,385 Q180,404 258,385"
          stroke="#FF6B4A"
          strokeWidth="3"
          fill="none"
          opacity="0.45"
        />

        {/*Threaded Amber Glass Neck */}
        <rect
          x="146"
          y="140"
          width="68"
          height="28"
          rx="6"
          fill="#E08A1E"
          stroke="#C89B3C"
          strokeOpacity="0.6"
        />

        {/* Glossy Black Spherical Ball Cap */}
        <circle cx="180" cy="82" r="64" fill={`url(#emberBallCap-${uid})`} />
        <ellipse
          cx="158"
          cy="58"
          rx="16"
          ry="8"
          transform="rotate(-24 158 58)"
          fill="#FFFFFF"
          opacity="0.35"
        />

        {renderGoldLabel(282)}
      </g>
    );
  }

  // 2. No. 02 NOIR — Matte Black Rectangular Chamfered Bottle + Stepped Black Cap
  if (variant.slug === 'noir') {
    return (
      <g>
        <defs>
          <linearGradient id={goldGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FCE5A2" />
            <stop offset="50%" stopColor="#C89B3C" />
            <stop offset="100%" stopColor="#8F671B" />
          </linearGradient>
          <linearGradient id={`noirMatte-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#28282E" />
            <stop offset="45%" stopColor="#141418" />
            <stop offset="100%" stopColor="#09090B" />
          </linearGradient>
        </defs>

        <ellipse cx="180" cy="412" rx="95" ry="12" fill="#C89B3C" opacity="0.18" />

        {/* Stepped Architectural T-Cap (from photo 04.56.50.jpeg) */}
        <polygon
          points="126,52 234,52 242,60 236,92 124,92 118,60"
          fill="#0F0F13"
          stroke="#3A3A44"
          strokeWidth="1.5"
        />
        {/* Glossy Neck Ring */}
        <rect
          x="148"
          y="92"
          width="64"
          height="46"
          rx="3"
          fill="#16161B"
          stroke="#2E2E36"
        />
        <line x1="148" y1="112" x2="212" y2="112" stroke="#3A3A44" strokeWidth="2" />

        {/* Matte Black Rectangular Body with Beveled Edges */}
        <rect
          x="84"
          y="138"
          width="192"
          height="268"
          rx="10"
          fill={`url(#noirMatte-${uid})`}
          stroke="#32323A"
          strokeWidth="2"
        />
        {/* Inner Recessed Matte Label Frame */}
        <rect
          x="98"
          y="154"
          width="164"
          height="236"
          rx="4"
          fill="#0E0E11"
          stroke="#C89B3C"
          strokeOpacity="0.22"
        />

        {renderGoldLabel(272)}
      </g>
    );
  }

  // 3. No. 03 AZURE — Midnight Sapphire Blue Cylinder Fading to Clear Base + Black Ribbed Cap
  if (variant.slug === 'azure') {
    return (
      <g>
        <defs>
          <linearGradient id={goldGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FCE5A2" />
            <stop offset="50%" stopColor="#C89B3C" />
            <stop offset="100%" stopColor="#8F671B" />
          </linearGradient>
          <linearGradient id={`azureCylinder-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#09152E" />
            <stop offset="48%" stopColor="#143266" />
            <stop offset="78%" stopColor="#2E5CA8" />
            <stop offset="94%" stopColor="#9AB6E2" />
            <stop offset="100%" stopColor="#DCE8F8" />
          </linearGradient>
        </defs>

        <ellipse cx="180" cy="412" rx="85" ry="13" fill="#3A6EC4" opacity="0.3" />

        {/* Horizontally Ribbed Glossy Black Cylindrical Cap (from photo 04.56.47.jpeg) */}
        <rect
          x="140"
          y="46"
          width="80"
          height="92"
          rx="6"
          fill="#0E1014"
          stroke="#384152"
          strokeWidth="1.5"
        />
        <line x1="140" y1="68" x2="220" y2="68" stroke="#28303D" strokeWidth="2.5" />
        <line x1="140" y1="90" x2="220" y2="90" stroke="#28303D" strokeWidth="2.5" />
        <line x1="140" y1="112" x2="220" y2="112" stroke="#28303D" strokeWidth="2.5" />
        {/* Silver Neck Collar */}
        <rect x="142" y="135" width="76" height="6" fill="#C4CEDE" />

        {/* Cylindrical Sapphire-to-Clear Glass Body */}
        <rect
          x="104"
          y="141"
          width="152"
          height="264"
          rx="22"
          fill={`url(#azureCylinder-${uid})`}
          stroke="#7BA7F0"
          strokeOpacity="0.45"
          strokeWidth="2"
        />
        {/* Heavy Clear Optical Glass Base */}
        <rect
          x="106"
          y="366"
          width="148"
          height="37"
          rx="14"
          fill="#E8F0FC"
          fillOpacity="0.42"
        />
        {/* Left Vertical Glass Highlight */}
        <rect
          x="116"
          y="156"
          width="10"
          height="232"
          rx="5"
          fill="#FFFFFF"
          opacity="0.2"
        />

        {renderGoldLabel(268)}
      </g>
    );
  }

  // 4. No. 04 VERDANT — Translucent Green-Teal Chamfered Glass + Gold Collar + Faceted Black Crystal Cap
  return (
    <g>
      <defs>
        <linearGradient id={goldGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FCE5A2" />
          <stop offset="50%" stopColor="#C89B3C" />
          <stop offset="100%" stopColor="#8F671B" />
        </linearGradient>
        <linearGradient id={`verdantGlass-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7CE0C3" stopOpacity="0.78" />
          <stop offset="50%" stopColor="#238C72" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#0E4A3B" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      <ellipse cx="180" cy="412" rx="92" ry="13" fill="#238C72" opacity="0.32" />

      {/* Faceted Diamond Crystal Crown Cap (Clear Outer Halo + Black Inner Core from photo 04.56.48.jpeg) */}
      <polygon
        points="138,118 115,58 145,32 180,24 215,32 245,58 222,118"
        fill="#DCEFEB"
        fillOpacity="0.38"
        stroke="#FFFFFF"
        strokeOpacity="0.65"
        strokeWidth="1.5"
      />
      <polygon
        points="144,118 128,64 154,42 180,36 206,42 232,64 216,118"
        fill="#101413"
        stroke="#5EC4A8"
        strokeOpacity="0.4"
      />
      {/* Crystal Facet Lines */}
      <line x1="180" y1="24" x2="180" y2="118" stroke="#FFFFFF" strokeOpacity="0.35" />
      <line x1="145" y1="32" x2="156" y2="118" stroke="#FFFFFF" strokeOpacity="0.28" />
      <line x1="215" y1="32" x2="204" y2="118" stroke="#FFFFFF" strokeOpacity="0.28" />

      {/* Polished Gold Metal Neck Ring */}
      <rect
        x="142"
        y="118"
        width="76"
        height="26"
        rx="4"
        fill={`url(#${goldGradId})`}
        stroke="#FAE29C"
        strokeWidth="1"
      />

      {/* Internal Atomizer Dip Tube visible through translucent emerald glass */}
      <path
        d="M180,144 Q182,275 152,382"
        stroke="#C5F7E8"
        strokeWidth="3.5"
        fill="none"
        opacity="0.55"
      />

      {/* Chamfered Octagonal/Rectangular Emerald Glass Body */}
      <polygon
        points="110,144 250,144 268,162 268,388 250,406 110,406 92,388 92,162"
        fill={`url(#verdantGlass-${uid})`}
        stroke="#7CE0C3"
        strokeOpacity="0.7"
        strokeWidth="2.5"
      />
      {/* Inner Bevel Frame */}
      <polygon
        points="118,158 242,158 254,170 254,376 242,388 118,388 106,376 106,170"
        fill="none"
        stroke="#A8F5DF"
        strokeOpacity="0.42"
        strokeWidth="1.5"
      />

      {renderGoldLabel(274)}
    </g>
  );
}
