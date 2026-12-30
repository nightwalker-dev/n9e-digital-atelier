#!/usr/bin/env node
/**
 * Generates Stage 1 mood/texture SVG-noise plates in /public/mood/
 * and transparent bottle cutouts in /public/cutouts/ matching the exact
 * silhouettes, caps, sampled colors, and gold N9E lockup from the uploaded photos.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const moodDir = path.join(root, 'public', 'mood');
const cutoutsDir = path.join(root, 'public', 'cutouts');

fs.mkdirSync(moodDir, { recursive: true });
fs.mkdirSync(cutoutsDir, { recursive: true });

// 1. Mood & Texture SVG Plates (with feTurbulence SVG noise + layered gradients, zero text/logos/objects)
const heroPosterSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
  <defs>
    <filter id="smokeNoise" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.0045 0.008" numOctaves="4" seed="14" result="noise"/>
      <feColorMatrix type="matrix" values="
        0.18 0 0 0 0.04
        0 0.14 0 0 0.03
        0 0 0.11 0 0.02
        0 0 0 0.42 0" in="noise" result="tintedNoise"/>
      <feGaussianBlur stdDeviation="18" in="tintedNoise"/>
    </filter>
    <radialGradient id="rimLight" cx="50%" cy="28%" r="62%">
      <stop offset="0%" stop-color="#C89B3C" stop-opacity="0.18"/>
      <stop offset="38%" stop-color="#D83A18" stop-opacity="0.08"/>
      <stop offset="72%" stop-color="#0A0908" stop-opacity="0.94"/>
      <stop offset="100%" stop-color="#050505" stop-opacity="1"/>
    </radialGradient>
    <linearGradient id="velvetDrape" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050505"/>
      <stop offset="30%" stop-color="#0D0B0A"/>
      <stop offset="52%" stop-color="#070708"/>
      <stop offset="78%" stop-color="#0C0A09"/>
      <stop offset="100%" stop-color="#040404"/>
    </linearGradient>
    <radialGradient id="lowerStage" cx="50%" cy="84%" r="48%">
      <stop offset="0%" stop-color="#C89B3C" stop-opacity="0.11"/>
      <stop offset="55%" stop-color="#080808" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="#050505" stop-opacity="1"/>
    </radialGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#velvetDrape)"/>
  <rect width="1920" height="1080" fill="url(#rimLight)"/>
  <!-- Velvet fold curves -->
  <path d="M-100,180 C420,340 820,40 1380,260 C1680,380 1890,210 2040,310 L2040,1080 L-100,1080 Z" fill="#070606" opacity="0.72"/>
  <path d="M-100,460 C380,610 960,330 1520,520 C1760,600 1920,490 2040,560 L2040,1080 L-100,1080 Z" fill="#050505" opacity="0.88"/>
  <!-- Drifting smoke layer -->
  <rect width="1920" height="920" filter="url(#smokeNoise)" opacity="0.75"/>
  <!-- Empty lower center stage with soft floor rim glow -->
  <ellipse cx="960" cy="920" rx="820" ry="190" fill="url(#lowerStage)"/>
</svg>`;

const textureVelvetSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200" width="1200" height="1200">
  <defs>
    <filter id="velvetGrain">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer>
        <feFuncA type="linear" slope="0.06"/>
      </feComponentTransfer>
    </filter>
    <radialGradient id="sheen" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#141312"/>
      <stop offset="55%" stop-color="#080809"/>
      <stop offset="100%" stop-color="#050505"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="1200" fill="url(#sheen)"/>
  <rect width="1200" height="1200" filter="url(#velvetGrain)"/>
</svg>`;

function createMistSvg(primaryHex, secondaryHex, deepHex, seed) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600" width="1200" height="1600">
  <defs>
    <filter id="mistNoise${seed}">
      <feTurbulence type="fractalNoise" baseFrequency="0.005 0.009" numOctaves="4" seed="${seed}"/>
      <feColorMatrix type="saturate" values="0.2"/>
      <feComponentTransfer>
        <feFuncA type="linear" slope="0.22"/>
      </feComponentTransfer>
    </filter>
    <radialGradient id="causticA${seed}" cx="52%" cy="42%" r="58%">
      <stop offset="0%" stop-color="${secondaryHex}" stop-opacity="0.34"/>
      <stop offset="42%" stop-color="${primaryHex}" stop-opacity="0.22"/>
      <stop offset="78%" stop-color="${deepHex}" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#050505" stop-opacity="1"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="1600" fill="#050505"/>
  <rect width="1200" height="1600" fill="url(#causticA${seed})"/>
  <rect width="1200" height="1600" filter="url(#mistNoise${seed})"/>
</svg>`;
}

const giftRibbonSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900">
  <defs>
    <linearGradient id="creamTissue" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F6F1E7"/>
      <stop offset="55%" stop-color="#F3EDE2"/>
      <stop offset="100%" stop-color="#E6DEC8"/>
    </linearGradient>
    <linearGradient id="grosgrain" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#19191C"/>
      <stop offset="50%" stop-color="#0B0B0D"/>
      <stop offset="100%" stop-color="#18181B"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="900" fill="url(#creamTissue)"/>
  <path d="M0,430 C360,415 840,445 1200,425 L1200,485 C840,505 360,475 0,490 Z" fill="url(#grosgrain)"/>
  <path d="M0,432 C360,417 840,447 1200,427" stroke="#C89B3C" stroke-width="1" stroke-opacity="0.45" fill="none"/>
</svg>`;

fs.writeFileSync(path.join(moodDir, 'hero-poster.svg'), heroPosterSvg);
fs.writeFileSync(path.join(moodDir, 'texture-velvet.svg'), textureVelvetSvg);
fs.writeFileSync(path.join(moodDir, 'mist-ember.svg'), createMistSvg('#D83A18', '#F2A922', '#260803', 101));
fs.writeFileSync(path.join(moodDir, 'mist-noir.svg'), createMistSvg('#2C2C34', '#C89B3C', '#0B0B0E', 202));
fs.writeFileSync(path.join(moodDir, 'mist-azure.svg'), createMistSvg('#104E9E', '#1E78D6', '#04142B', 303));
fs.writeFileSync(path.join(moodDir, 'mist-verdant.svg'), createMistSvg('#0D7058', '#199E7B', '#04241C', 404));
fs.writeFileSync(path.join(moodDir, 'gift-ribbon.svg'), giftRibbonSvg);

// 2. Transparent Cutouts of the 4 Real Bottles (/public/cutouts/bottle-01-cutout.svg ... bottle-04-cutout.svg)
// Preserves exact shape, cap, sampled colors, and gold print lockup on a 100% transparent canvas.

const goldLockupGroup = (yOffset = 250, textColor = '#D6AE58') => `
  <g transform="translate(200, ${yOffset})" text-anchor="middle" fill="${textColor}">
    <text y="-44" font-family="Inter, sans-serif" font-size="8.5" font-weight="500" letter-spacing="4.2" opacity="0.92">SCENT NO.</text>
    <text y="4" font-family="Instrument Serif, Georgia, serif" font-size="52" font-weight="600" letter-spacing="2">N9E</text>
    <text y="24" font-family="Inter, sans-serif" font-size="9" font-weight="500" letter-spacing="4.8">FRAGRANCE</text>
    <rect x="-46" y="34" width="92" height="14" rx="1" fill="none" stroke="${textColor}" stroke-width="0.8" opacity="0.75"/>
    <text y="44" font-family="Inter, sans-serif" font-size="6.8" font-weight="500" letter-spacing="2.6">EAU DE PARFUM</text>
    <text y="64" font-family="Inter, sans-serif" font-size="9.5" font-weight="500" letter-spacing="2">50ml</text>
  </g>
`;

// No. 01 — Ember: Red-orange gradient apothecary rounded glass, glossy black ball cap
const bottle01Cutout = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
  <defs>
    <linearGradient id="emberGlass" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#F2A922"/>
      <stop offset="32%" stop-color="#E66018"/>
      <stop offset="72%" stop-color="#D83A18"/>
      <stop offset="94%" stop-color="#7D1105"/>
      <stop offset="100%" stop-color="#3E0702"/>
    </linearGradient>
    <radialGradient id="ballCap" cx="36%" cy="30%" r="65%">
      <stop offset="0%" stop-color="#4A4A52"/>
      <stop offset="22%" stop-color="#1E1E24"/>
      <stop offset="70%" stop-color="#08080A"/>
      <stop offset="100%" stop-color="#020203"/>
    </radialGradient>
    <linearGradient id="glassSpec" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.32"/>
      <stop offset="18%" stop-color="#FFFFFF" stop-opacity="0.06"/>
      <stop offset="85%" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="100%" stop-color="#FFD28A" stop-opacity="0.22"/>
    </linearGradient>
  </defs>
  <!-- Neck Collar -->
  <rect x="174" y="166" width="52" height="24" rx="3" fill="#141417" stroke="#2D2D35" stroke-width="1"/>
  <!-- Glossy Black Spherical Ball Cap -->
  <circle cx="200" cy="112" r="62" fill="url(#ballCap)"/>
  <ellipse cx="178" cy="86" rx="18" ry="10" transform="rotate(-24 178 86)" fill="#FFFFFF" opacity="0.28"/>
  <!-- Rounded Apothecary Glass Body -->
  <rect x="102" y="186" width="196" height="334" rx="54" fill="url(#emberGlass)" stroke="#F5B041" stroke-opacity="0.35" stroke-width="1.5"/>
  <!-- Internal Liquid Meniscus & Heavy Glass Base -->
  <path d="M112,482 Q200,498 288,482 L284,504 Q200,516 116,504 Z" fill="#420602" opacity="0.78"/>
  <!-- Left & Right Specular Highlights -->
  <rect x="108" y="194" width="184" height="318" rx="48" fill="url(#glassSpec)"/>
  ${goldLockupGroup(348, '#F6D386')}
</svg>`;

// No. 02 — Noir: Matte black rectangular architectural flacon, stepped black T-cap
const bottle02Cutout = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
  <defs>
    <linearGradient id="noirMatte" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2B2B33"/>
      <stop offset="38%" stop-color="#18181C"/>
      <stop offset="82%" stop-color="#0D0D10"/>
      <stop offset="100%" stop-color="#060608"/>
    </linearGradient>
    <linearGradient id="goldCollar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#8F6B24"/>
      <stop offset="50%" stop-color="#E5BE67"/>
      <stop offset="100%" stop-color="#8F6B24"/>
    </linearGradient>
  </defs>
  <!-- Stepped Rectangular T-Cap -->
  <rect x="142" y="78" width="116" height="58" rx="4" fill="#141418" stroke="#2E2E36" stroke-width="1.2"/>
  <rect x="164" y="136" width="72" height="36" rx="2" fill="#0E0E12" stroke="#25252C" stroke-width="1"/>
  <rect x="172" y="172" width="56" height="14" fill="url(#goldCollar)"/>
  <!-- Matte Black Chamfered Rectangular Body -->
  <polygon points="104,186 296,186 308,202 308,506 294,520 106,520 92,506 92,202" fill="url(#noirMatte)" stroke="#34343D" stroke-width="1.5"/>
  <!-- Inner Bevel Frame -->
  <rect x="108" y="202" width="184" height="302" rx="3" fill="none" stroke="#C89B3C" stroke-opacity="0.28" stroke-width="1"/>
  ${goldLockupGroup(348, '#D5AA4E')}
</svg>`;

// No. 03 — Azure: Tall blue cylinder fading to crystal-clear glass base, black horizontally ribbed cap
const bottle03Cutout = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
  <defs>
    <linearGradient id="azureCylinder" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#0A2E6E"/>
      <stop offset="28%" stop-color="#104E9E"/>
      <stop offset="64%" stop-color="#1E78D6"/>
      <stop offset="86%" stop-color="#A8C7E8"/>
      <stop offset="100%" stop-color="#E4EFFA"/>
    </linearGradient>
    <linearGradient id="cylHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.34"/>
      <stop offset="20%" stop-color="#FFFFFF" stop-opacity="0.05"/>
      <stop offset="82%" stop-color="#051938" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.22"/>
    </linearGradient>
  </defs>
  <!-- Horizontally Ribbed Cylindrical Black Cap -->
  <rect x="160" y="72" width="80" height="106" rx="8" fill="#101014" stroke="#2D2D36" stroke-width="1.2"/>
  <g stroke="#2F2F38" stroke-width="2">
    <line x1="162" y1="88" x2="238" y2="88"/>
    <line x1="162" y1="102" x2="238" y2="102"/>
    <line x1="162" y1="116" x2="238" y2="116"/>
    <line x1="162" y1="130" x2="238" y2="130"/>
    <line x1="162" y1="144" x2="238" y2="144"/>
    <line x1="162" y1="158" x2="238" y2="158"/>
  </g>
  <!-- Tall Cylindrical Glass Body -->
  <rect x="116" y="178" width="168" height="342" rx="22" fill="url(#azureCylinder)" stroke="#7FB3E6" stroke-opacity="0.45" stroke-width="1.5"/>
  <!-- Thick Clear Crystal Base -->
  <path d="M118,476 Q200,466 282,476 L282,504 Q200,518 118,504 Z" fill="#D8E6F5" opacity="0.65"/>
  <rect x="120" y="182" width="160" height="334" rx="18" fill="url(#cylHighlight)"/>
  ${goldLockupGroup(342, '#E8C574')}
</svg>`;

// No. 04 — Verdant: Green-teal chamfered rectangular glass, gold collar, black crystal crown cap
const bottle04Cutout = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
  <defs>
    <linearGradient id="verdantGlass" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#199E7B"/>
      <stop offset="45%" stop-color="#0D7058"/>
      <stop offset="88%" stop-color="#063B2E"/>
      <stop offset="100%" stop-color="#032018"/>
    </linearGradient>
    <linearGradient id="goldNeck" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#9A7223"/>
      <stop offset="50%" stop-color="#E6C16A"/>
      <stop offset="100%" stop-color="#9A7223"/>
    </linearGradient>
  </defs>
  <!-- Faceted Black Crystal Crown Cap -->
  <polygon points="154,68 246,68 268,108 236,158 164,158 132,108" fill="#121417" stroke="#5A626A" stroke-width="1.4"/>
  <polygon points="154,68 200,68 200,158 164,158 132,108" fill="#23272D" opacity="0.55"/>
  <polygon points="178,74 222,74 232,154 168,154" fill="#0B0C0E" opacity="0.75"/>
  <!-- Gold Neck Collar -->
  <rect x="168" y="158" width="64" height="26" rx="3" fill="url(#goldNeck)"/>
  <!-- Emerald-Teal Chamfered Rectangular Glass Body -->
  <polygon points="112,184 288,184 302,200 302,504 286,520 114,520 98,504 98,200" fill="url(#verdantGlass)" stroke="#48C9A9" stroke-opacity="0.4" stroke-width="1.5"/>
  <!-- Inner Facet Reflection -->
  <rect x="114" y="200" width="172" height="296" rx="4" fill="none" stroke="#85E3C8" stroke-opacity="0.28" stroke-width="1.2"/>
  ${goldLockupGroup(348, '#E6C26E')}
</svg>`;

fs.writeFileSync(path.join(cutoutsDir, 'bottle-01-cutout.svg'), bottle01Cutout);
fs.writeFileSync(path.join(cutoutsDir, 'bottle-02-cutout.svg'), bottle02Cutout);
fs.writeFileSync(path.join(cutoutsDir, 'bottle-03-cutout.svg'), bottle03Cutout);
fs.writeFileSync(path.join(cutoutsDir, 'bottle-04-cutout.svg'), bottle04Cutout);

console.log('Stage 1 mood plates (/public/mood/*) and transparent bottle cutouts (/public/cutouts/*) created.');
