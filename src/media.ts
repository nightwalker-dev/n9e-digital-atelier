/**
 * Scent No. N9E Fragrance — Media & Asset Slots (/src/media.ts)
 *
 * Rules:
 * - Every video slot is optional and has a poster fallback.
 * - Videos below the fold are lazy-loaded and play only while in view (IntersectionObserver).
 * - Hero video target < 8 MB; variant/reel/gift videos < 4 MB.
 * - Bottle cutouts are placed over backgrounds using CSS layering only (contact shadow, floor reflection, rim glow).
 */

export interface VideoSlot {
  id: string;
  src?: string; // Optional video file path (e.g. '/video/hero.mp4'); degrades gracefully to poster when empty or blocked
  webmSrc?: string;
  poster: string;
  aspectRatio: '16:9' | '9:16' | '4:5';
  maxSizeMb: number;
  tapToUnmute?: boolean;
  description: string;
}

export interface MoodAsset {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  promptForNanoBanana: string;
}

export interface BottleCutoutSlot {
  number: '01' | '02' | '03' | '04';
  slug: 'ember' | 'noir' | 'azure' | 'verdant';
  /** If you upload /public/cutouts/bottle-01-cutout.png, swap or let the component try .png then .svg */
  pngSrc: string;
  svgFallbackSrc: string;
  width: number;
  height: number;
  sampledHex: string;
  rimGlowRgba: string;
  /** Staggered visual height in the hero bottle row */
  staggerTranslateY: string;
  parallaxFactor: number;
  alt: string;
}

export const MOOD_ASSETS: Record<
  'heroPoster' | 'textureVelvet' | 'mistEmber' | 'mistNoir' | 'mistAzure' | 'mistVerdant' | 'giftRibbon',
  MoodAsset
> = {
  heroPoster: {
    id: 'hero-poster',
    src: '/video/posters/hero-lineup.jpg',
    width: 1280,
    height: 720,
    alt: 'Four Scent No. N9E Fragrance 50ml bottles standing on black obsidian in drifting smoke',
    promptForNanoBanana:
      '16:9 dark luxury velvet drape background with soft warm gold rim light and subtle drifting smoke in upper frame, empty dark obsidian lower center floor for product placement, no objects, no bottles, no text, no logos, photorealistic editorial lighting.',
  },
  textureVelvet: {
    id: 'texture-velvet',
    src: '/mood/texture-velvet.svg',
    width: 1200,
    height: 1200,
    alt: 'Macro texture of matte black silk velvet',
    promptForNanoBanana:
      '1:1 macro close-up of deep matte black velvet fabric with subtle directional sheen and soft shadow folds, no objects, no text, no logos.',
  },
  mistEmber: {
    id: 'mist-ember',
    src: '/mood/mist-ember.svg',
    width: 1200,
    height: 1600,
    alt: 'Abstract red-orange and warm amber mist caustics',
    promptForNanoBanana:
      '3:4 abstract atmospheric colored mist and glass light caustics in deep red-orange (#D83A18) and warm amber (#F2A922) emerging from near-black shadow (#050505), no objects, no bottles, no text.',
  },
  mistNoir: {
    id: 'mist-noir',
    src: '/mood/mist-noir.svg',
    width: 1200,
    height: 1600,
    alt: 'Abstract charcoal smoke and faint gold caustic light',
    promptForNanoBanana:
      '3:4 abstract charcoal velvet smoke (#18181C) with a single faint warm gold (#C89B3C) light refraction in deep shadow (#050505), no objects, no bottles, no text.',
  },
  mistAzure: {
    id: 'mist-azure',
    src: '/mood/mist-azure.svg',
    width: 1200,
    height: 1600,
    alt: 'Abstract midnight sapphire-blue mist and ice light refraction',
    promptForNanoBanana:
      '3:4 abstract midnight sapphire-blue (#104E9E) and ice-blue (#1E78D6) atmospheric mist and water-like light caustics over near-black (#050505), no objects, no bottles, no text.',
  },
  mistVerdant: {
    id: 'mist-verdant',
    src: '/mood/mist-verdant.svg',
    width: 1200,
    height: 1600,
    alt: 'Abstract emerald-teal mist and crystal light refraction',
    promptForNanoBanana:
      '3:4 abstract emerald-teal (#0D7058) and seafoam (#199E7B) atmospheric mist and crystal light refraction in deep shadow (#050505), no objects, no bottles, no text.',
  },
  giftRibbon: {
    id: 'gift-ribbon',
    src: '/mood/gift-ribbon.svg',
    width: 1200,
    height: 900,
    alt: 'Macro of black grosgrain ribbon and warm cream tissue paper',
    promptForNanoBanana:
      '4:3 macro photography of a matte black grosgrain ribbon resting across folded warm cream tissue paper (#F3EDE2), soft natural window shadow, no text, no logos.',
  },
};

export const BOTTLE_CUTOUTS: BottleCutoutSlot[] = [
  {
    number: '01',
    slug: 'ember',
    pngSrc: '/cutouts/bottle-01-cutout.png',
    svgFallbackSrc: '/cutouts/bottle-01-cutout.svg',
    width: 400,
    height: 600,
    sampledHex: '#D83A18',
    rimGlowRgba: 'rgba(216, 58, 24, 0.42)',
    staggerTranslateY: 'translate-y-2',
    parallaxFactor: -6,
    alt: 'Scent No. N9E No. 01 Ember — 50ml red-orange gradient glass bottle with black ball cap',
  },
  {
    number: '02',
    slug: 'noir',
    pngSrc: '/cutouts/bottle-02-cutout.png',
    svgFallbackSrc: '/cutouts/bottle-02-cutout.svg',
    width: 400,
    height: 600,
    sampledHex: '#18181C',
    rimGlowRgba: 'rgba(200, 155, 60, 0.34)',
    staggerTranslateY: '-translate-y-2',
    parallaxFactor: 5,
    alt: 'Scent No. N9E No. 02 Noir — 50ml matte black rectangular bottle with stepped black cap',
  },
  {
    number: '03',
    slug: 'azure',
    pngSrc: '/cutouts/bottle-03-cutout.png',
    svgFallbackSrc: '/cutouts/bottle-03-cutout.svg',
    width: 400,
    height: 600,
    sampledHex: '#104E9E',
    rimGlowRgba: 'rgba(30, 120, 214, 0.42)',
    staggerTranslateY: 'translate-y-1',
    parallaxFactor: -4,
    alt: 'Scent No. N9E No. 03 Azure — 50ml blue cylinder bottle with black ribbed cap',
  },
  {
    number: '04',
    slug: 'verdant',
    pngSrc: '/cutouts/bottle-04-cutout.png',
    svgFallbackSrc: '/cutouts/bottle-04-cutout.svg',
    width: 400,
    height: 600,
    sampledHex: '#0D7058',
    rimGlowRgba: 'rgba(25, 158, 123, 0.42)',
    staggerTranslateY: '-translate-y-1.5',
    parallaxFactor: 6,
    alt: 'Scent No. N9E No. 04 Verdant — 50ml green-teal rectangular bottle with black crystal cap',
  },
];

export const MEDIA_SLOTS: {
  heroVideo: VideoSlot;
  variantVideos: Record<'ember' | 'noir' | 'azure' | 'verdant', VideoSlot>;
  reelVideo: VideoSlot;
  giftVideo: VideoSlot;
} = {
  heroVideo: {
    id: 'hero-video',
    src: '/video/hero-lineup.mp4',
    poster: '/video/posters/hero-lineup.jpg',
    aspectRatio: '16:9',
    maxSizeMb: 8,
    description: 'Four N9E 50ml bottles on black obsidian with drifting atmospheric smoke',
  },
  variantVideos: {
    ember: {
      id: 'variant-01-ember',
      src: '/video/no-01-ember.mp4',
      poster: '/video/posters/no-01-ember.jpg',
      aspectRatio: '16:9',
      maxSizeMb: 5,
      description: 'No. 01 Ember bottle on dark volcanic stone with warm ember smoke and golden caustics',
    },
    noir: {
      id: 'variant-02-noir',
      src: '/video/no-02-noir.mp4',
      poster: '/video/posters/no-02-noir.jpg',
      aspectRatio: '16:9',
      maxSizeMb: 4,
      description: 'No. 02 Noir matte black rectangular bottle revealed in black pleated satin with warm gold light',
    },
    azure: {
      id: 'variant-03-azure',
      src: '/video/no-03-azure.mp4',
      poster: '/video/posters/no-03-azure.jpg',
      aspectRatio: '16:9',
      maxSizeMb: 4,
      description: 'No. 03 Azure sapphire cylinder bottle on wet dark stone with cool mist',
    },
    verdant: {
      id: 'variant-04-verdant',
      src: '/video/no-04-verdant.mp4',
      poster: '/video/posters/no-04-verdant.jpg',
      aspectRatio: '16:9',
      maxSizeMb: 4,
      description: 'No. 04 Verdant emerald-teal rectangular bottle with crystal crown cap on dark stone',
    },
  },
  reelVideo: {
    id: 'reel-video',
    src: '/video/no-01-ember.mp4',
    poster: '/video/posters/no-01-ember.jpg',
    aspectRatio: '9:16',
    maxSizeMb: 5,
    tapToUnmute: true,
    description: '9:16 vertical reel cycling through all four N9E bottle films with Urdu voiceover',
  },
  giftVideo: {
    id: 'gift-video',
    src: '/video/gift-box-opening-1080p.mp4',
    poster: '/video/posters/gift-box-1080p.jpg',
    aspectRatio: '16:9',
    maxSizeMb: 5,
    description: '1080p Full HD black magnetic satin gift box opening to reveal 50ml N9E bottle and 3ml tester vial',
  },
};

export const GOOGLE_FLOW_VEO_PROMPTS = [
  {
    slot: 'heroVideo (16:9, 8s, 720p, Veo 3.1 Lite)',
    firstFrame: 'bottle-01-cutout.png ... bottle-04-cutout.png composite or hero-poster',
    prompt:
      'Extremely slow cinematic camera push-in across a dark obsidian reflective table with subtle drifting smoke and warm gold rim lighting (#C89B3C). Camera movement only, bottles remain completely stationary. No dialogue, no music, ambient room tone only.',
    negativePrompt:
      'text, watermark, extra bottles, warped bottle shape, changed color, rotating bottle, flicker',
  },
  {
    slot: 'variantVideos.ember (4:5 or 9:16, 8s, 720p, Veo 3.1 Lite)',
    firstFrame: 'bottle-01-cutout.png',
    prompt:
      'Stationary red-orange gradient apothecary perfume bottle with glossy black spherical cap on dark stone. Slow camera push-in while warm amber-crimson (#D83A18) mist drifts behind the glass. Camera movement only, bottle never rotates.',
    negativePrompt:
      'text, watermark, extra bottles, warped bottle shape, changed color, rotating bottle, flicker',
  },
  {
    slot: 'variantVideos.noir (4:5 or 9:16, 8s, 720p, Veo 3.1 Lite)',
    firstFrame: 'bottle-02-cutout.png',
    prompt:
      'Stationary matte black rectangular perfume bottle with stepped black cap. Slow camera push-in as a thin warm gold (#C89B3C) rim light travels softly across the chamfered edge. Camera movement only.',
    negativePrompt:
      'text, watermark, extra bottles, warped bottle shape, changed color, rotating bottle, flicker',
  },
  {
    slot: 'variantVideos.azure (4:5 or 9:16, 8s, 720p, Veo 3.1 Lite)',
    firstFrame: 'bottle-03-cutout.png',
    prompt:
      'Stationary sapphire-blue cylindrical perfume bottle with clear glass base and black ribbed cap. Slow camera push-in with cool cobalt (#104E9E) light caustics rippling softly in the background. Camera movement only.',
    negativePrompt:
      'text, watermark, extra bottles, warped bottle shape, changed color, rotating bottle, flicker',
  },
  {
    slot: 'variantVideos.verdant (4:5 or 9:16, 8s, 720p, Veo 3.1 Lite)',
    firstFrame: 'bottle-04-cutout.png',
    prompt:
      'Stationary emerald-teal rectangular glass perfume bottle with gold collar and faceted black crystal crown cap. Slow camera push-in as soft emerald (#0D7058) mist drifts behind the glass. Camera movement only.',
    negativePrompt:
      'text, watermark, extra bottles, warped bottle shape, changed color, rotating bottle, flicker',
  },
] as const;
