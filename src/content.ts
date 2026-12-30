/**
 * Scent No. N9E Fragrance — Single Source of Truth (/src/content.ts)
 *
 * Everything editable — prices, working names, scent notes [CONFIRM], WhatsApp number,
 * delivery rules, bank/wallet details, Google Apps Script webhook URL, social links,
 * Rana Hammad Ali Rajput [CONFIRM] contact details, and bilingual copy — lives here.
 */

import { BOTTLE_CUTOUTS, MOOD_ASSETS } from './media';

/** Hero background video source (4-bottle obsidian lineup with drifting smoke). Degrades gracefully to poster if blocked. */
export const HERO_VIDEO_SRC: string | undefined = '/video/hero-lineup.mp4';

/** Configurable vertical translate offset for the hero background video/poster. */
export const HERO_VIDEO_OFFSET_Y = '0%';

export interface BottleContent {
  id: 'no-01' | 'no-02' | 'no-03' | 'no-04';
  hash: '#no-01' | '#no-02' | '#no-03' | '#no-04';
  number: '01' | '02' | '03' | '04';
  code: 'No. 01' | 'No. 02' | 'No. 03' | 'No. 04';
  slug: 'ember' | 'noir' | 'azure' | 'verdant';
  workingName: string;
  isNameConfirmed: false;
  concentration: '50ml Eau de Parfum';
  pricePkr: number;
  priceFormatted: string;
  isPriceConfirmed: false;
  architectureLine: string;
  poeticLine: string;
  whoItsFor: string;
  sampledHex: string;
  secondaryHex: string;
  deepHex: string;
  pageWashRgba: string;
  rimGlowRgba: string;
  cutoutPng: string;
  cutoutSvgFallback: string;
  mistBg: string;
  videoSrc: string;
  videoPoster: string;
  bottlePhoto: string;
  packagingPhoto: string;
  packagingLabel: string;
  notes: {
    top: string;
    heart: string;
    base: string;
    isConfirmed: false;
  };
}

export const SITE_CONTENT = {
  brand: {
    fullName: 'Scent No. N9E Fragrance',
    shortName: 'N9E',
    descriptor: 'FRAGRANCE',
    concentration: '50ml Eau de Parfum',
    packaging: 'Black magnetic gift box with gold print',
    country: 'Pakistan',
    locale: 'en-PK',
    timezone: 'Asia/Karachi',
    currency: 'PKR',
    sampledGoldHex: '#C89B3C',
    fallbackGoldHex: '#C9A45C',
  },

  hero: {
    headingPrefix: 'Know your ',
    headingItalicWord: 'number.',
    emailPlaceholder: 'Enter your email',
    emailButtonAriaLabel: 'Submit email to join the private list',
    emailThankYou: 'You are on the private list. Your welcome privilege is reserved.',
    emailError: 'Please enter a valid email address.',
    offerSubtitle: 'Join the list for 10% off your first order. [CONFIRM offer]',
    exploreCta: 'Explore the collection',
    whatsappCta: 'Order on WhatsApp',
  },

  nav: {
    links: [
      { label: 'Collection', href: '#collection' },
      { label: 'Gift', href: '#gift' },
      { label: 'About', href: '#about' },
    ],
  },

  commerce: {
    /** Strict wa.me format: 92XXXXXXXXXX (no plus, no leading zero). Link format: 923706041253 */
    whatsappNumber: '923706041253',
    /** Display format: 0370-6041253 */
    whatsappDisplay: '0370-6041253',
    whatsappLink: 'https://wa.me/923706041253',
    phoneNumber: '0370-6041253',
    phoneLink: 'tel:+923706041253',
    isWhatsappConfirmed: true,
    singleBottlePricePkr: 4999,
    singleBottleFormatted: 'Rs. 4,999',
    anyTwoBundlePricePkr: 8999,
    anyTwoBundleFormatted: 'Rs. 8,999',
    freeDeliveryThresholdPkr: 4500,
    standardDeliveryFeePkr: 250,
    giftBoxAddOnPkr: 0, // Included in signature presentation [CONFIRM if surcharge applies]
    /** Optional Google Apps Script webhook URL that appends orders to a Google Sheet when set. */
    googleSheetsWebhookUrl: '',
    /** Optional Meta Pixel ID for trackEvent() [CONFIRM]. */
    metaPixelId: '',
    paymentMethods: {
      cod: {
        label: 'Cash on Delivery (COD)',
        badge: 'Recommended across Pakistan',
        instructions: 'Pay in cash when your sealed magnetic box arrives at your doorstep. We confirm every order by call or WhatsApp before dispatch.',
      },
      bankTransfer: {
        label: 'Bank Transfer (IBAN)',
        bankName: '[CONFIRM Bank Name]',
        accountTitle: 'Scent No. N9E Fragrance [CONFIRM]',
        iban: 'PK00XXXX0000000000000000 [CONFIRM]',
      },
      mobileWallet: {
        label: 'JazzCash / Easypaisa',
        accountTitle: '[CONFIRM Account Title]',
        walletNumber: '0370-6041253 [CONFIRM]',
      },
    },
    trustStrip: [
      'Cash on Delivery nationwide',
      'Call or WhatsApp confirmation before dispatch',
      'Delivery estimate: 2–5 working days [CONFIRM]',
      '7-day sealed bottle exchange policy [CONFIRM]',
    ],
  },

  contact: {
    // Hammad is the internal contact person; per instructions do NOT show personal name, role or photo publicly.
    // Public contact is brand channels only.
    brandName: 'Scent No. N9E Fragrance',
    whatsappDisplay: '0370-6041253',
    whatsappLink: 'https://wa.me/923706041253',
    phoneDisplay: '0370-6041253',
    phoneLink: 'tel:+923706041253',
    email: 'n9eperfume122@gmail.com',
    emailLink: 'mailto:n9eperfume122@gmail.com',
    instagramHandle: '@n9eperfume',
    instagramUrl: 'https://www.instagram.com/n9eperfume',
    tiktokHandle: '@n9eperfumes',
    tiktokUrl: 'https://www.tiktok.com/@n9eperfumes',
    facebookUrl: 'https://www.facebook.com/share/19geq2xEXN/',
    isFacebookConfirmed: false, // Hidden until confirmed whether brand page or personal profile
    facebookNote: '[CONFIRM whether this is the brand page or a personal profile]',
    city: '[CONFIRM City, Pakistan]',
    address: '[CONFIRM Physical Address]',
    businessHours: '[CONFIRM Business Hours]',
    smallPrint: 'Cash on Delivery, confirmed by call or WhatsApp',
  },

  bottles: [
    {
      id: 'no-01',
      hash: '#no-01',
      number: '01',
      code: 'No. 01',
      slug: 'ember',
      workingName: 'Ember',
      isNameConfirmed: false,
      concentration: '50ml Eau de Parfum',
      pricePkr: 4999,
      priceFormatted: 'Rs. 4,999',
      isPriceConfirmed: false,
      architectureLine: 'Red-orange gradient glass, black ball cap',
      poeticLine: 'Warmth held in molten glass. Built for late dusk and long memory.',
      whoItsFor: 'For evenings that begin quietly and linger past midnight. [CONFIRM]',
      sampledHex: '#D83A18',
      secondaryHex: '#F2A922',
      deepHex: '#8C1607',
      pageWashRgba: 'rgba(216, 58, 24, 0.14)',
      rimGlowRgba: BOTTLE_CUTOUTS[0].rimGlowRgba,
      cutoutPng: BOTTLE_CUTOUTS[0].pngSrc,
      cutoutSvgFallback: BOTTLE_CUTOUTS[0].svgFallbackSrc,
      mistBg: MOOD_ASSETS.mistEmber.src,
      videoSrc: '/video/no-01-ember.mp4',
      videoPoster: '/video/posters/no-01-ember.jpg',
      bottlePhoto: '/photos/no-01-ember-bottle.jpg',
      packagingPhoto: '/photos/no-01-ember-tube-box.jpg',
      packagingLabel: 'Cylindrical Podium Tube & Box',
      notes: {
        top: '[CONFIRM top notes — e.g. Blood Orange, Pink Pepper]',
        heart: '[CONFIRM heart notes — e.g. Warm Amber, Labdanum]',
        base: '[CONFIRM base notes — e.g. Smoked Woods, Dry Musk]',
        isConfirmed: false,
      },
    },
    {
      id: 'no-02',
      hash: '#no-02',
      number: '02',
      code: 'No. 02',
      slug: 'noir',
      workingName: 'Noir',
      isNameConfirmed: false,
      concentration: '50ml Eau de Parfum',
      pricePkr: 4999,
      priceFormatted: 'Rs. 4,999',
      isPriceConfirmed: false,
      architectureLine: 'Matte black rectangular flacon, stepped black cap',
      poeticLine: 'Architecture in shadow. Unspoken presence in a crowded room.',
      whoItsFor: 'For formal nights, black tailoring, and quiet authority. [CONFIRM]',
      sampledHex: '#18181C',
      secondaryHex: '#2C2C34',
      deepHex: '#09090B',
      pageWashRgba: 'rgba(200, 155, 60, 0.10)',
      rimGlowRgba: BOTTLE_CUTOUTS[1].rimGlowRgba,
      cutoutPng: BOTTLE_CUTOUTS[1].pngSrc,
      cutoutSvgFallback: BOTTLE_CUTOUTS[1].svgFallbackSrc,
      mistBg: MOOD_ASSETS.mistNoir.src,
      videoSrc: '/video/no-02-noir.mp4',
      videoPoster: '/video/posters/no-02-noir.jpg',
      bottlePhoto: '/photos/no-02-noir-bottle.jpg',
      packagingPhoto: '/photos/no-02-noir-gift-box.jpg',
      packagingLabel: 'Matte Black Magnetic Satin Box',
      notes: {
        top: '[CONFIRM top notes — e.g. Black Cardamom, Bergamot]',
        heart: '[CONFIRM heart notes — e.g. Dark Leather, Incense]',
        base: '[CONFIRM base notes — e.g. Aged Oud, Patchouli]',
        isConfirmed: false,
      },
    },
    {
      id: 'no-03',
      hash: '#no-03',
      number: '03',
      code: 'No. 03',
      slug: 'azure',
      workingName: 'Azure',
      isNameConfirmed: false,
      concentration: '50ml Eau de Parfum',
      pricePkr: 4999,
      priceFormatted: 'Rs. 4,999',
      isPriceConfirmed: false,
      architectureLine: 'Blue cylinder fading to clear ice base, black ribbed cap',
      poeticLine: 'Cold air over deep water. Clean, composed, unhurried.',
      whoItsFor: 'For crisp mornings, white linen, and effortless clarity. [CONFIRM]',
      sampledHex: '#104E9E',
      secondaryHex: '#1E78D6',
      deepHex: '#071F42',
      pageWashRgba: 'rgba(16, 78, 158, 0.16)',
      rimGlowRgba: BOTTLE_CUTOUTS[2].rimGlowRgba,
      cutoutPng: BOTTLE_CUTOUTS[2].pngSrc,
      cutoutSvgFallback: BOTTLE_CUTOUTS[2].svgFallbackSrc,
      mistBg: MOOD_ASSETS.mistAzure.src,
      videoSrc: '/video/no-03-azure.mp4',
      videoPoster: '/video/posters/no-03-azure.jpg',
      bottlePhoto: '/photos/no-03-azure-bottle.jpg',
      packagingPhoto: '/photos/no-03-azure-gift-box.jpg',
      packagingLabel: 'Matte Black Magnetic Satin Box',
      notes: {
        top: '[CONFIRM top notes — e.g. Sea Salt, Crisp Citrus]',
        heart: '[CONFIRM heart notes — e.g. Blue Iris, Juniper]',
        base: '[CONFIRM base notes — e.g. Mineral Ambergris, Driftwood]',
        isConfirmed: false,
      },
    },
    {
      id: 'no-04',
      hash: '#no-04',
      number: '04',
      code: 'No. 04',
      slug: 'verdant',
      workingName: 'Verdant',
      isNameConfirmed: false,
      concentration: '50ml Eau de Parfum',
      pricePkr: 4999,
      priceFormatted: 'Rs. 4,999',
      isPriceConfirmed: false,
      architectureLine: 'Green-teal rectangular glass, gold collar, black crystal cap',
      poeticLine: 'Light cut through emerald glass. Botanical stillness after rain.',
      whoItsFor: 'For sunlit afternoons, gallery spaces, and quiet distinction. [CONFIRM]',
      sampledHex: '#0D7058',
      secondaryHex: '#199E7B',
      deepHex: '#063B2E',
      pageWashRgba: 'rgba(13, 112, 88, 0.16)',
      rimGlowRgba: BOTTLE_CUTOUTS[3].rimGlowRgba,
      cutoutPng: BOTTLE_CUTOUTS[3].pngSrc,
      cutoutSvgFallback: BOTTLE_CUTOUTS[3].svgFallbackSrc,
      mistBg: MOOD_ASSETS.mistVerdant.src,
      videoSrc: '/video/no-04-verdant.mp4',
      videoPoster: '/video/posters/no-04-verdant.jpg',
      bottlePhoto: '/photos/no-04-verdant-bottle.jpg',
      packagingPhoto: '/photos/no-04-verdant-gift-box.jpg',
      packagingLabel: 'Matte Black Magnetic Satin Box',
      notes: {
        top: '[CONFIRM top notes — e.g. Crushed Mint, Green Mandarin]',
        heart: '[CONFIRM heart notes — e.g. White Tea, Neroli]',
        base: '[CONFIRM base notes — e.g. Oakmoss, Vetiver]',
        isConfirmed: false,
      },
    },
  ] as BottleContent[],

  collection: {
    eyebrow: 'THE ARCHIVE · 01 — 04',
    heading: 'Four numbers. Four worlds.',
    subheading:
      'Select a number to enter its chromatic world. Press left or right arrow keys to move through the archive.',
    inspectCta: 'View scent study',
    addToBagCta: 'Add to bag',
    whatsappCta: 'Order on WhatsApp',
  },

  idea: {
    eyebrow: 'THE IDEA · SCENT AS A NUMBER',
    heading: 'Wear it once. Be remembered.',
    paragraphs: [
      'Most houses hide behind loud adjectives. We chose numbers. Four distinct studies in 50ml Eau de Parfum—each housed in its own glass architecture, each owning a single chromatic mood.',
      'From the molten warmth of No. 01 to the faceted emerald stillness of No. 04, your number is designed to become a quiet personal signature across Pakistan’s changing seasons.',
    ],
    pillars: [
      {
        index: 'I',
        title: 'Glass & Weight',
        body: 'Heavy-base collector flacons paired with spherical, stepped, ribbed, and faceted crystal closures.',
      },
      {
        index: 'II',
        title: 'The 3ml Ritual',
        body: 'Every magnetic gift box includes a 3ml tester vial so you can experience the scent on skin before breaking the 50ml seal. [CONFIRM policy]',
      },
      {
        index: 'III',
        title: 'Direct to Door',
        body: 'Cash on Delivery across Pakistan, confirmed personally by call or WhatsApp before dispatch.',
      },
    ],
  },

  reel: {
    eyebrow: 'FILM STUDY · 9:16',
    heading: 'In motion, in shadow.',
    subheading:
      'Designed for vertical viewing. Tap to unmute the Urdu narration or cycle through the four numbered bottles.',
    urduLines: [
      {
        code: 'No. 01 · Ember',
        urdu: 'نمبر ایک — شام کی مدہم روشنی اور گہری تپش۔',
        english: 'No. 01 — Low evening light and lingering warmth. [CONFIRM voiceover script]',
      },
      {
        code: 'No. 02 · Noir',
        urdu: 'نمبر دو — سیاہ مخمل اور خاموش وقار۔',
        english: 'No. 02 — Black velvet and unspoken presence. [CONFIRM voiceover script]',
      },
      {
        code: 'No. 03 · Azure',
        urdu: 'نمبر تین — گہرے پانی پر ٹھنڈی ہوا کا سکون۔',
        english: 'No. 03 — Cool air over deep water. [CONFIRM voiceover script]',
      },
      {
        code: 'No. 04 · Verdant',
        urdu: 'نمبر چار — بارش کے بعد زمرد جیسی خاموشی۔',
        english: 'No. 04 — Emerald stillness after rain. [CONFIRM voiceover script]',
      },
    ],
  },

  gift: {
    eyebrow: 'THE RITUAL OF GIFTING',
    heading: 'Unbound slowly. Kept long after.',
    body: 'Every 50ml flacon rests inside our matte black magnetic presentation box with gold foil print, wrapped in warm cream tissue and black grosgrain ribbon.',
    toggleLabel: 'Include personal gift card & ribbon presentation',
    cardPlaceholder: 'Write a quiet note for the recipient...',
    maxChars: 140,
    ribbonCaption: 'Scroll to untie the grosgrain seal',
    testerRitual: {
      eyebrow: 'THE 3ML TESTER TRIAL RITUAL',
      title: 'Experience on skin before breaking the 50ml seal.',
      body: 'Every order arrives with a complimentary 3ml N9E Experience Tester Vial beside your 50ml flacon. Spray the tester on your pulse points. Wear it through a full day. If it is not your signature, return or exchange the unopened, sealed 50ml box within 7 days. [CONFIRM policy]',
      photo: '/photos/tester-vial-3ml.jpg',
      badge: 'Complimentary with every 50ml order',
    },
    lookbook: [
      {
        id: 'tester',
        title: '3ml Experience Tester Vial',
        caption: 'Signature glass vial with gold foil lettering & 0370-6041253 concierge number',
        photo: '/photos/tester-vial-3ml.jpg',
        type: 'photo' as const,
      },
      {
        id: 'tube-box',
        title: 'Cylindrical Podium Tube & Box',
        caption: 'Matte black cylindrical presentation tube with gold seal & white display podium',
        photo: '/photos/no-01-ember-tube-box.jpg',
        type: 'photo' as const,
      },
      {
        id: 'magnetic-noir',
        title: 'Matte Black Magnetic Box (No. 02 Noir)',
        caption: 'Rigid collector box lined with pleated black satin and gold hot-stamped wordmark',
        photo: '/photos/no-02-noir-gift-box.jpg',
        type: 'photo' as const,
      },
      {
        id: 'magnetic-azure',
        title: 'Matte Black Magnetic Box (No. 03 Azure)',
        caption: 'Sapphire flacon displayed with custom magnetic presentation packaging',
        photo: '/photos/no-03-azure-gift-box.jpg',
        type: 'photo' as const,
      },
      {
        id: 'magnetic-verdant',
        title: 'Matte Black Magnetic Box (No. 04 Verdant)',
        caption: 'Emerald-teal flacon showcased in luxury presentation box',
        photo: '/photos/no-04-verdant-gift-box.jpg',
        type: 'photo' as const,
      },
    ],
  },

  quiz: {
    eyebrow: 'FIND YOUR N9E · THREE QUESTIONS',
    heading: 'Discover your number.',
    subheading:
      'Answer three brief questions on atmosphere, hour, and setting. Receive your numbered match and a shareable scent card.',
    questions: [
      {
        id: 'mood',
        prompt: '01. Which atmosphere draws you in?',
        options: [
          { value: 'warm', label: 'Molten warmth & glowing amber', mapsTo: 'ember' },
          { value: 'dark', label: 'Deep shadow & quiet authority', mapsTo: 'noir' },
          { value: 'crisp', label: 'Cold water & open horizon', mapsTo: 'azure' },
          { value: 'botanical', label: 'Rain-washed leaves & cut glass', mapsTo: 'verdant' },
        ],
      },
      {
        id: 'time',
        prompt: '02. Which hour belongs to you?',
        options: [
          { value: 'dusk', label: 'Late dusk (7 PM – 10 PM)', mapsTo: 'ember' },
          { value: 'midnight', label: 'After midnight', mapsTo: 'noir' },
          { value: 'morning', label: 'First light (7 AM – 11 AM)', mapsTo: 'azure' },
          { value: 'afternoon', label: 'Golden afternoon', mapsTo: 'verdant' },
        ],
      },
      {
        id: 'occasion',
        prompt: '03. How do you wish to be remembered?',
        options: [
          { value: 'intimate', label: 'Close, warm, unmistakable', mapsTo: 'ember' },
          { value: 'formal', label: 'Tailored, composed, rare', mapsTo: 'noir' },
          { value: 'daily', label: 'Effortless, clean, unhurried', mapsTo: 'azure' },
          { value: 'leisure', label: 'Luminous, botanical, distinct', mapsTo: 'verdant' },
        ],
      },
    ],
  },

  faqs: [
    {
      q: 'How does the 3ml tester vial & exchange policy work?',
      a: 'Every 50ml order includes a complimentary 3ml tester vial inside the parcel. Wear the 3ml vial on your skin first. If the number is not right for you, keep the 50ml flacon sealed and request an exchange within 7 days of delivery. [CONFIRM exchange terms]',
    },
    {
      q: 'What payment methods do you accept across Pakistan?',
      a: 'Cash on Delivery (COD) is available nationwide and selected by default. We also support direct Bank Transfer (IBAN) and JazzCash / Easypaisa upon order confirmation. [CONFIRM bank/wallet accounts]',
    },
    {
      q: 'How long does delivery take?',
      a: 'Orders to Karachi, Lahore, Islamabad, and Rawalpindi typically arrive within 2–3 working days. All other cities across Pakistan take 3–5 working days after WhatsApp or phone verification. [CONFIRM courier & timeline]',
    },
    {
      q: 'What concentration are the four N9E fragrances?',
      a: 'All four editions (No. 01 through No. 04) are bottled as 50ml Eau de Parfum in heavy collector glass with signature magnetic gift box presentation.',
    },
    {
      q: 'Is there a savings privilege when ordering two bottles?',
      a: 'Yes. Selecting any 2 bottles automatically applies the Duo collector rate of Rs. 8,999 (saving Rs. 999) with complimentary nationwide delivery. [CONFIRM bundle price]',
    },
  ],

  policies: {
    shipping: {
      title: 'Shipping & Nationwide COD Policy [CONFIRM]',
      paragraphs: [
        'Every order placed on Scent No. N9E Fragrance is verified via call or WhatsApp message before dispatch to ensure accurate delivery.',
        'Estimated delivery is 2–3 working days for major metropolitan cities (Karachi, Lahore, Islamabad, Rawalpindi) and 3–5 working days for the rest of Pakistan. [CONFIRM courier partner]',
        'Orders above Rs. 4,500 (including any single 50ml bottle) qualify for complimentary nationwide shipping.',
      ],
    },
    returns: {
      title: 'Returns & 3ml Tester Exchange Policy [CONFIRM]',
      paragraphs: [
        'Each 50ml bottle arrives with a 3ml tester vial so you can experience the composition on your skin before opening the main bottle seal.',
        'If you wish to exchange or return your fragrance, the 50ml bottle and its magnetic presentation box must remain completely sealed and unused within 7 days of receipt. [CONFIRM return address & restocking fee]',
      ],
    },
    privacy: {
      title: 'Privacy & Client Data Policy [CONFIRM]',
      paragraphs: [
        'We collect only the contact and delivery details required to verify and dispatch your order across Pakistan (Name, Mobile Number, City, and Delivery Address).',
        'Your phone number and email are never sold or shared with third parties outside of our designated courier partner.',
      ],
    },
  },

  pakistanCities: [
    'Karachi',
    'Lahore',
    'Islamabad',
    'Rawalpindi',
    'Faisalabad',
    'Multan',
    'Peshawar',
    'Quetta',
    'Sialkot',
    'Gujranwala',
    'Hyderabad',
    'Bahawalpur',
    'Abbottabad',
    'Other',
  ],

  /** Stage 3 Urdu i18n dictionary — all strings tagged [CONFIRM translation] */
  i18nUrdu: {
    heroHeading: 'اپنا نمبر پہچانیں۔ [CONFIRM translation]',
    offerSubtitle: 'پہلے آرڈر پر 10% رعایت کے لیے فہرست میں شامل ہوں۔ [CONFIRM translation]',
    exploreCta: 'کلیکشن دیکھیں [CONFIRM translation]',
    whatsappCta: 'واٹس ایپ پر آرڈر کریں [CONFIRM translation]',
    collectionHeading: 'چار نمبر۔ چار خوشبوؤں کی دنیا۔ [CONFIRM translation]',
    ideaHeading: 'ایک بار پہنیں۔ ہمیشہ یاد رہیں۔ [CONFIRM translation]',
    quizHeading: 'اپنا مخصوص نمبر تلاش کریں۔ [CONFIRM translation]',
    giftHeading: 'تحفہ دینے کی خاموش روایت۔ [CONFIRM translation]',
    faqHeading: 'عام پوچھے گئے سوالات۔ [CONFIRM translation]',
    aboutHeading: 'رابطہ اور تعارف۔ [CONFIRM translation]',
  },

  /** Master list of open [CONFIRM] items for transparency */
  confirmItems: [
    'Working variant names: Ember (No. 01), Noir (No. 02), Azure (No. 03), Verdant (No. 04) [CONFIRM]',
    'Retail price (Rs. 4,999) and 2-bottle bundle price (Rs. 8,999) [CONFIRM]',
    'First-order email list offer: 10% off [CONFIRM offer]',
    'Top, heart, and base scent notes for No. 01 – No. 04 [CONFIRM]',
    'Official WhatsApp sales number (currently 923706041253 from sample vial photo) [CONFIRM]',
    'Rana Hammad Ali Rajput role, city, and whether https://www.facebook.com/share/19geq2xEXN/ is brand or personal [CONFIRM]',
    'Delivery timeline (2–5 working days), courier partner, and 7-day sealed exchange policy [CONFIRM]',
    'Bank transfer IBAN and JazzCash/Easypaisa merchant details [CONFIRM]',
    'Urdu i18n strings and 9:16 Reel voiceover lines [CONFIRM translation]',
    'Optional Meta Pixel ID and Google Apps Script Sheet webhook URL [CONFIRM]',
  ],
} as const;

/**
 * Formats integer PKR currency strictly as "Rs. 4,999" (no decimals).
 */
export function formatPkr(amount: number): string {
  const clean = Math.max(0, Math.round(amount));
  return `Rs. ${clean.toLocaleString('en-US')}`;
}

/**
 * Builds a clean wa.me URL using strict 92XXXXXXXXXX format (no plus, no leading zero).
 */
export function buildWhatsAppUrl(message: string): string {
  const cleanPhone = SITE_CONTENT.commerce.whatsappNumber.replace(/\D/g, '').replace(/^00/, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Auto-formats Pakistani phone input as 03XX-XXXXXXX while typing (never blocks input)
 * and validates 11 digits starting with 03.
 */
export function formatAndValidatePkPhone(raw: string): {
  formatted: string;
  valid: boolean;
  international: string;
  error: string;
} {
  const digits = raw.replace(/\D/g, '');
  let normalized = digits;
  if ( normalized.startsWith('923') && normalized.length <= 12 ) {
    normalized = '0' + normalized.slice(2);
  }
  const sliced = normalized.slice(0, 11);
  const formatted =
    sliced.length > 4 ? `${sliced.slice(0, 4)}-${sliced.slice(4)}` : sliced;
  const valid = /^03\d{9}$/.test(sliced);
  return {
    formatted,
    valid,
    international: valid ? `92${sliced.slice(1)}` : '',
    error: valid ? '' : 'Enter an 11-digit mobile number starting with 03 (e.g. 0300-1234567).',
  };
}

/**
 * Generates an order reference in the format N9E-YYMMDD-XXXX
 */
export function generateOrderNumber(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `N9E-${yy}${mm}${dd}-${rand}`;
}

export type TrackEventName =
  | 'view_item'
  | 'add_to_cart'
  | 'begin_checkout'
  | 'order_submitted'
  | 'whatsapp_click';

/**
 * Analytics helper: logs in dev and forwards to Meta Pixel when SITE_CONTENT.commerce.metaPixelId is configured.
 */
export function trackEvent(
  event: TrackEventName,
  payload: Record<string, unknown> = {}
): void {
  if (import.meta.env.DEV) {
    console.info(`[N9E trackEvent] ${event}`, payload);
  }
  const win = window as Window & { fbq?: (...args: unknown[]) => void };
  if (SITE_CONTENT.commerce.metaPixelId && typeof win.fbq === 'function') {
    win.fbq('trackCustom', event, payload);
  }
}

