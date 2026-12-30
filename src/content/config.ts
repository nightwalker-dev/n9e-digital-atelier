/**
 * Scent No. N9E Fragrance — Master Content, Design Tokens & Store Configuration
 * Single source of truth for all editable copy, sampled colors, variants, prices,
 * WhatsApp concierge number, delivery rules, and [CONFIRM] placeholder flags.
 */

export interface ConfirmItem {
  id: string;
  field: string;
  location: string;
  currentValue: string;
  reason: string;
}

export interface ScentVariant {
  id: string;
  number: string; // "01" | "02" | "03" | "04"
  exhibitCode: string; // "No. 01"
  slug: 'ember' | 'noir' | 'azure' | 'verdant';
  workingName: string;
  workingNameUr: string;
  isNameConfirmed: boolean;
  concentration: string;
  volumeMl: number;
  includedVialMl: number;
  pricePkr: number;
  isPriceConfirmed: boolean;
  bottleDescription: string;
  bottleDescriptionUr: string;
  capDescription: string;
  packagingDescription: string;
  referencePhotoPrimary: string;
  referencePhotoBox: string;
  posterUrl: string;
  videoClipId: string;
  timeOfDay: 'day' | 'night';
  moodLine: string;
  moodLineUr: string;
  whoItsFor: string;
  whoItsForUr: string;
  editorialStory: string;
  editorialStoryUr: string;
  notes: {
    top: string[];
    heart: string[];
    base: string[];
    isConfirmed: boolean;
  };
  longevityLabel: string;
  sillageLabel: string;
  colors: {
    primary: string;      // Sampled core bottle color
    secondary: string;    // Sampled gradient/highlight color
    deep: string;         // Sampled deep glass shadow
    pageWash: string;     // Full-page ambient wash tint
    glowRgba: string;     // Caustic light glow
    textAccent: string;   // Accessible highlight text color
  };
  quizTags: {
    mood: string;
    time: string;
    occasion: string;
  };
}

export const DESIGN_TOKENS = {
  baseBlack: '#0A0A0A',
  boxBlack: '#121214',
  textOffWhite: '#F4EFE6',
  textMuted: '#A39E93',
  // Sampled directly from WhatsApp Image 2026-10-18 at 04.56.51.jpeg (Gift Box gold foil)
  // and 04.56.50.jpeg (Noir bottle gold screen print)
  goldPrimary: '#C89B3C',
  goldHighlight: '#E2B857',
  goldDeep: '#9A7223',
} as const;

export const BRAND_CONFIG = {
  fullName: 'Scent No. N9E Fragrance',
  shortName: 'N9E',
  subHeader: 'SCENT NO.',
  concentrationLabel: 'EAU DE PARFUM',
  volumeLabel: '50ml',
  // Tagline selected from 5 options in ASSUMPTIONS.md + "Experience Elegance" found on real sample vial
  tagline: 'Four Numbered Studies in Scent. Experience Elegance.',
  taglineUr: 'خوشبو کے چار منفرد شاہکار — نفاست کا نیا احساس۔',
  vialPrintedSlogan: 'Experience Elegance',
  // Extracted from real 3ml sample vial label in WhatsApp Image 2026-10-18 at 04.56.51 (1).jpeg
  // Marked [CONFIRM] in case the brand uses a dedicated sales WhatsApp line
  whatsappInternational: '923706041253',
  phoneDisplay: '0370-6041253',
  isPhoneConfirmed: true,
  email: 'n9eperfume122@gmail.com',
  instagramHandle: '@n9eperfume',
  instagramUrl: 'https://www.instagram.com/n9eperfume',
  tiktokHandle: '@n9eperfumes',
  tiktokUrl: 'https://www.tiktok.com/@n9eperfumes',
  facebookUrl: 'https://www.facebook.com/share/19geq2xEXN/',
  isFacebookConfirmed: false, // Hidden until confirmed
  currency: 'PKR',
  currencyPrefix: 'Rs.',
  locale: 'en-PK',
  timezone: 'Asia/Karachi',
  pricing: {
    singleBottlePkr: 4999,
    bundleTwoBottlesPkr: 8999, // Save Rs. 999 on any 2 bottles
    discoverySetNote: 'Every 50ml flacon includes a complimentary 3ml N9E Experience Tester Vial.',
    freeDeliveryThresholdPkr: 4500,
    standardDeliveryFeePkr: 250,
    giftBoxUpgradePkr: 0, // Signature magnetic box included
    discountCodes: {
      N9E10: { code: 'N9E10', label: '10% Welcome Privilege', percentOff: 10 },
      BUNDLE500: { code: 'BUNDLE500', label: 'Rs. 500 Collector Rebate', flatOffPkr: 500 },
    } as Record<string, { code: string; label: string; percentOff?: number; flatOffPkr?: number }>,
  },
  delivery: {
    headline: 'Complimentary Nationwide Delivery on All 50ml Orders',
    headlineUr: 'پاکستان بھر میں تمام 50ml آرڈرز پر مفت ڈلیوری',
    estimateMajorCities: '2–3 Working Days (Karachi, Lahore, Islamabad, Rawalpindi)',
    estimateOtherCities: '3–5 Working Days (All Other Cities in Pakistan)',
    verificationNotice: 'We will confirm your order by call or WhatsApp before dispatch.',
    verificationNoticeUr: 'آپ کا آرڈر روانہ کرنے سے پہلے ہم کال یا واٹس ایپ پر تصدیق کریں گے۔',
    tryBeforeOpenPolicy:
      'Every box includes a 3ml N9E Experience Vial. Test the vial first—if it is not your signature, return the sealed 50ml bottle within 7 days for an exchange.',
  },
  paymentDetails: {
    codLabel: 'Cash on Delivery (COD)',
    codDescription: 'Pay in cash to the courier upon receiving your sealed N9E gift box.',
    bankTransfer: {
      bankName: 'Meezan Bank Limited [CONFIRM]',
      accountTitle: 'Scent No. N9E Fragrance [CONFIRM]',
      accountNumber: '0101-XXXXXXXXXX [CONFIRM]',
      iban: 'PK00MEZN000101XXXXXXXXXX [CONFIRM]',
    },
    mobileWallet: {
      provider: 'JazzCash / Easypaisa [CONFIRM]',
      accountTitle: 'Scent No. N9E Fragrance [CONFIRM]',
      walletNumber: '0370-6041253 [CONFIRM]',
    },
  },
  citiesServed: [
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
    'Sargodha',
    'Abbottabad',
    'Sukkur',
    'Mardan',
    'Other',
  ],
  theIdea: {
    kicker: 'THE ARCHITECTURE OF N9E',
    kickerUr: 'N9E کا فلسفہ',
    headline: 'Scent as a Number. Memory as an Exhibit.',
    headlineUr: 'ہر خوشبو ایک نمبر، ہر لمحہ ایک یادگار۔',
    paragraphs: [
      'Most houses name a perfume after a fantasy. Scent No. N9E begins with a number—an architectural index of four distinct olfactory worlds crafted in 50ml Eau de Parfum concentration.',
      'Each flacon is engineered as a physical object first: fiery amber-crimson glass with a spherical obsidian cap; monolithic matte black; deep midnight sapphire fading to crystal clear; and chamfered emerald-teal crowned with faceted black crystal.',
      'Presented in a silk-lined matte black magnetic gift box or cylindrical podium tube Alongside a 3ml Experience Vial, N9E is designed to be experienced on skin before the main seal is ever broken.',
    ],
    paragraphsUr: [
      'سَینٹ نمبر N9E محض ایک خوشبو نہیں بلکہ چار منفرد شخصیات اور کیفیات کا مجموعہ ہے۔ ہر بوتل 50ml ایو ڈی پرفیوم (Eau de Parfum) میں تیار کی گئی ہے۔',
      'سرخ و عنبرین شیشے سے لے کر میٹ بلیک، گہرے نیلے اور زمردی سبز رنگ کی بوتلیں اور سیاہ مخملی گفٹ باکس ہر لحاظ سے شاہانہ معیار کی عکاسی کرتے ہیں۔',
    ],
  },
  whyN9E: [
    {
      num: '01',
      title: '50ml Eau de Parfum + 3ml Tester Vial',
      titleUr: '50ml پرفیوم اور 3ml ٹیسٹر وائل',
      body: 'Every order includes a complimentary 3ml N9E Experience atomizer so you can wear the scent on skin before unsealing your 50ml collector bottle.',
      bodyUr: 'ہر آرڈر کے ساتھ ایک چھوٹا ٹیسٹر وائل شامل ہے تاکہ آپ بڑی بوتل کھولنے سے پہلے خوشبو کو آزما سکیں۔',
      isConfirmed: true,
    },
    {
      num: '02',
      title: 'Magnetic Satin-Lined Gift Box',
      titleUr: 'مقناطیسی مخملی گفٹ باکس',
      body: 'Housed in a rigid matte-black magnetic presentation box lined with black satin or a signature cylindrical podium case embossed in metallic gold.',
      bodyUr: 'سیاہ مخملی استر اور سنہری حروف والے مضبوط مقناطیسی گفٹ باکس میں پیشکش۔',
      isConfirmed: true,
    },
    {
      num: '03',
      title: 'Nationwide Cash on Delivery',
      titleUr: 'پاکستان بھر میں کیش آن ڈلیوری',
      body: 'Order online or via WhatsApp with zero upfront risk. Pay in PKR upon doorstep delivery in Karachi, Lahore, Islamabad, and 150+ cities.',
      bodyUr: 'کراچی، لاہور اور اسلام آباد سمیت پورے پاکستان میں پارسل ملنے پر ادائیگی کی سہولت۔',
      isConfirmed: true,
    },
    {
      num: '04',
      title: 'Climatic Formulation [CONFIRM]',
      titleUr: 'موسم کے مطابق پائیدار خوشبو [CONFIRM]',
      body: 'Balanced for South Asian warmth and evening humidity. [CONFIRM: Exact oil concentration percentage & longevity hours to be supplied by brand owner].',
      bodyUr: 'پاکستانی موسم اور تقریبات کی مناسبت سے متوازن خوشبو۔ [CONFIRM]',
      isConfirmed: false,
    },
  ],
  reelSection: {
    kicker: 'THE FILM — 9:16 ARCHIVE REEL',
    title: 'The Ritual of Unsealing N9E',
    titleUr: 'N9E — خوشبو اور نفاست کا سفر',
    subtitle: 'Tap to unmute the Urdu voiceover narration. Filmed in 9:16 vertical format for mobile exhibition.',
    subtitleUr: 'اردو وائس اوور سننے کے لیے آڈیو بٹن دبائیں۔',
    urduTranscript:
      'سَینٹ نمبر N9E فریگرنس — نفاست کا ایک نیا انداز۔ چار منفرد بوتلیں، شاندار مقناطیسی گفٹ باکس اور دلکش خوشبو جو آپ کی شخصیت کو مکمل کرے۔',
    englishSubtitles: [
      { start: 0, end: 2.5, text: 'Scent No. N9E Fragrance — Experience Elegance.', ur: 'سَینٹ نمبر N9E فریگرنس — نفاست کا نیا احساس۔' },
      { start: 2.5, end: 5.5, text: 'Four numbered collector flacons in 50ml Eau de Parfum.', ur: '50ml ایو ڈی پرفیوم میں چار منفرد شاہکار بوتلیں۔' },
      { start: 5.5, end: 8.0, text: 'Housed in black satin and gold. Order nationwide with COD.', ur: 'سیاہ مخملی گفٹ باکس میں۔ پورے پاکستان میں کیش آن ڈلیوری۔' },
    ],
  },
  reviewsPlaceholder: [
    {
      id: 'rev-1',
      badge: '[CONFIRM — PLACEHOLDER REVIEW]',
      customerName: 'Awaiting Verified Collector Review #01',
      city: 'Lahore',
      variant: 'No. 01 — Ember',
      quote:
        '[CONFIRM: Replace with real customer WhatsApp/Instagram feedback once first batch reviews are collected. No fabricated testimonials are shown.]',
    },
    {
      id: 'rev-2',
      badge: '[CONFIRM — PLACEHOLDER REVIEW]',
      customerName: 'Awaiting Verified Collector Review #02',
      city: 'Karachi',
      variant: 'No. 02 — Noir',
      quote:
        '[CONFIRM: Replace with real customer review or unboxing story from @n9efragrance Instagram highlights.]',
    },
    {
      id: 'rev-3',
      badge: '[CONFIRM — PLACEHOLDER REVIEW]',
      customerName: 'Awaiting Verified Collector Review #03',
      city: 'Islamabad',
      variant: 'No. 04 — Verdant',
      quote:
        '[CONFIRM: Replace with real customer review covering gift box presentation and scent impression.]',
    },
  ],
  faqs: [
    {
      q: 'How long does delivery take across Pakistan?',
      qUr: 'پاکستان میں ڈلیوری میں کتنا وقت لگتا ہے؟',
      a: 'Orders to Karachi, Lahore, Islamabad, and Rawalpindi typically arrive within 2–3 working days. Other cities take 3–5 working days. Every order is confirmed via phone call or WhatsApp before dispatch. [CONFIRM courier partner]',
      aUr: 'کراچی، لاہور، اسلام آباد اور راولپنڈی میں 2 سے 3 کاروباری دن، جبکہ دیگر شہروں میں 3 سے 5 دن لگتے ہیں۔',
      isConfirmed: false,
    },
    {
      q: 'Can I pay via Cash on Delivery (COD)?',
      qUr: 'کیا کیش آن ڈلیوری کی سہولت موجود ہے؟',
      a: 'Yes. Cash on Delivery (COD) is our default payment method across Pakistan. You can also opt for Bank Transfer (IBFT/Raast), JazzCash, or Easypaisa at checkout.',
      aUr: 'جی ہاں، پورے پاکستان میں کیش آن ڈلیوری دستیاب ہے۔ آپ بینک ٹرانسفر، جاز کیش یا ایزی پیسہ بھی استعمال کر سکتے ہیں۔',
      isConfirmed: true,
    },
    {
      q: 'How does the complimentary 3ml tester vial & exchange policy work?',
      qUr: '3ml ٹیسٹر وائل اور ایکسچینج پالیسی کیسے کام کرتی ہے؟',
      a: 'As seen in our presentation packaging, your order includes a mini N9E Experience spray vial alongside your 50ml bottle. Test the mini vial on your skin first. If you wish to exchange for another N9E number, you may return the unopened, un-sprayed 50ml bottle in its original magnetic box within 7 days. [CONFIRM exact return window]',
      aUr: 'پہلے چھوٹا ٹیسٹر وائل استعمال کریں۔ اگر آپ خوشبو تبدیل کرنا چاہیں تو بند 50ml بوتل 7 دن کے اندر تبدیل کروا سکتے ہیں۔ [CONFIRM]',
      isConfirmed: false,
    },
    {
      q: 'What is the longevity and concentration of Scent No. N9E?',
      qUr: 'خوشبو کتنی دیر تک برقرار رہتی ہے؟',
      a: 'All four variants are bottled as 50ml Eau de Parfum (EDP). [CONFIRM: Exact longevity hours on skin/fabric and perfume oil concentration percentage to be confirmed by the house].',
      aUr: 'تمام بوتلیں 50ml ایو ڈی پرفیوم (EDP) ہیں۔ [CONFIRM: گھنٹوں کی تفصیل برانڈ کی تصدیق کے بعد شامل کی جائے گی]۔',
      isConfirmed: false,
    },
    {
      q: 'Does every order come in the Black Magnetic Gift Box?',
      qUr: 'کیا ہر آرڈر مقناطیسی گفٹ باکس میں آتا ہے؟',
      a: 'Yes. N9E bottles are presented in our signature matte black rigid packaging with gold foil stamping—either the satin-lined magnetic gift box or the cylindrical podium tube with a white display base.',
      aUr: 'جی ہاں، ہر بوتل سیاہ مخملی مقناطیسی گفٹ باکس یا سلنڈر باکس میں سنہری پرنٹنگ کے ساتھ آتی ہے۔',
      isConfirmed: true,
    },
  ],
};

export const SCENT_VARIANTS: ScentVariant[] = [
  {
    id: 'n9e-01',
    number: '01',
    exhibitCode: 'No. 01',
    slug: 'ember',
    workingName: 'Ember',
    workingNameUr: 'ایمبر (Ember)',
    isNameConfirmed: false,
    concentration: 'Eau de Parfum',
    volumeMl: 50,
    includedVialMl: 3,
    pricePkr: 4999,
    isPriceConfirmed: false,
    bottleDescription: 'Red-orange gradient apothecary glass, glossy black spherical ball cap',
    bottleDescriptionUr: 'سرخ اور عنبرین گول شیشے کی بوتل، چمکدار سیاہ گول ڈھکن',
    capDescription: 'Glossy Obsidian Spherical Ball Cap',
    packagingDescription: 'Matte Black Cylindrical Podium Tube + White Display Base & 3ml Vial Slot',
    referencePhotoPrimary: 'WhatsApp Image 2026-10-18 at 04.56.49 (1).jpeg',
    referencePhotoBox: 'WhatsApp Image 2026-10-18 at 04.56.44.jpeg',
    posterUrl: '/video/posters/variant-01-ember.svg',
    videoClipId: 'variant-01-ember',
    timeOfDay: 'night',
    moodLine: 'Molten amber glass catching the last heat of dusk. [CONFIRM]',
    moodLineUr: 'شام کی سرخی اور گرم عنبر کا دلکش امتزاج۔ [CONFIRM]',
    whoItsFor: 'For warm evenings, festive gatherings, and those drawn to radiant, spiced depth. [CONFIRM]',
    whoItsForUr: 'خاص شاموں، تقریبات اور پُراثر شخصیت کے لیے۔ [CONFIRM]',
    editorialStory:
      'Housed in a rounded apothecary silhouette that transitions from solar amber at the neck to deep ruby crimson at the base, crowned with a heavy glossy black sphere. Presented on a custom white-and-black podium base alongside its 3ml companion vial.',
    editorialStoryUr:
      'سنہری عنبر سے گہرے سرخ رنگ میں ڈھلتی ہوئی خوبصورت گول بوتل اور سیاہ گول کیپ، جو اپنے خاص پوڈیم باکس اور ٹیسٹر وائل کے ساتھ پیش کی جاتی ہے۔',
    notes: {
      top: ['[CONFIRM: Top Note 1 — e.g. Blood Orange / Saffron]', '[CONFIRM: Top Note 2]'],
      heart: ['[CONFIRM: Heart Note 1 — e.g. Warm Amber / Rose]', '[CONFIRM: Heart Note 2]'],
      base: ['[CONFIRM: Base Note 1 — e.g. Smoked Woods / Resin]', '[CONFIRM: Base Note 2]'],
      isConfirmed: false,
    },
    longevityLabel: '[CONFIRM hours]',
    sillageLabel: '[CONFIRM projection]',
    colors: {
      // Sampled from WhatsApp Image 2026-10-18 at 04.56.49 (1).jpeg & 04.56.44.jpeg
      primary: '#C82814',
      secondary: '#E08A1E',
      deep: '#6E0D05',
      pageWash: '#1C0805',
      glowRgba: 'rgba(200, 40, 20, 0.28)',
      textAccent: '#F07148',
    },
    quizTags: {
      mood: 'warm',
      time: 'dusk',
      occasion: 'intimate',
    },
  },
  {
    id: 'n9e-02',
    number: '02',
    exhibitCode: 'No. 02',
    slug: 'noir',
    workingName: 'Noir',
    workingNameUr: 'نوآر (Noir)',
    isNameConfirmed: false,
    concentration: 'Eau de Parfum',
    volumeMl: 50,
    includedVialMl: 3,
    pricePkr: 4999,
    isPriceConfirmed: false,
    bottleDescription: 'Opaque matte black rectangular chamfered bottle, stepped black architectural cap',
    bottleDescriptionUr: 'میٹ بلیک چوکور بوتل، سنہری حروف اور منفرد سیاہ کیپ',
    capDescription: 'Stepped Architectural Rectangular Black Cap',
    packagingDescription: 'Matte Black Magnetic Gift Box with Black Satin Cradle',
    referencePhotoPrimary: 'WhatsApp Image 2026-10-18 at 04.56.50.jpeg',
    referencePhotoBox: 'WhatsApp Image 2026-10-18 at 04.56.47 (1).jpeg',
    posterUrl: '/video/posters/variant-02-noir.svg',
    videoClipId: 'variant-02-noir',
    timeOfDay: 'night',
    moodLine: 'Monolithic shadow cut with metallic gold discipline. [CONFIRM]',
    moodLineUr: 'سیاہ شب اور سنہری وقار کی لازوال پہچان۔ [CONFIRM]',
    whoItsFor: 'For formal nights, boardrooms, and collectors who prefer commanding restraint. [CONFIRM]',
    whoItsForUr: 'رسمی تقریبات اور باوقار انداز پسند کرنے والوں کے لیے۔ [CONFIRM]',
    editorialStory:
      'Cut in opaque matte-black glass with crisp chamfered shoulders and a stepped T-silhouette cap. Gold typography stands in stark relief against the light-absorbing surface, resting inside a pleated black satin magnetic box.',
    editorialStoryUr:
      'مکمل سیاہ میٹ فنش اور سنہری N9E لوگو کے ساتھ ایک باوقار چوکور بوتل، جو سیاہ ساٹن کے مقناطیسی گفٹ باکس میں آتی ہے۔',
    notes: {
      top: ['[CONFIRM: Top Note 1 — e.g. Black Pepper / Bergamot]', '[CONFIRM: Top Note 2]'],
      heart: ['[CONFIRM: Heart Note 1 — e.g. Incense / Dark Leather]', '[CONFIRM: Heart Note 2]'],
      base: ['[CONFIRM: Base Note 1 — e.g. Dark Oud / Vetiver]', '[CONFIRM: Base Note 2]'],
      isConfirmed: false,
    },
    longevityLabel: '[CONFIRM hours]',
    sillageLabel: '[CONFIRM projection]',
    colors: {
      // Sampled from WhatsApp Image 2026-10-18 at 04.56.50.jpeg
      primary: '#1E1E22',
      secondary: '#C89B3C',
      deep: '#0C0C0E',
      pageWash: '#111015',
      glowRgba: 'rgba(200, 155, 60, 0.22)',
      textAccent: '#E2B857',
    },
    quizTags: {
      mood: 'dark',
      time: 'midnight',
      occasion: 'formal',
    },
  },
  {
    id: 'n9e-03',
    number: '03',
    exhibitCode: 'No. 03',
    slug: 'azure',
    workingName: 'Azure',
    workingNameUr: 'ازور (Azure)',
    isNameConfirmed: false,
    concentration: 'Eau de Parfum',
    volumeMl: 50,
    includedVialMl: 3,
    pricePkr: 4999,
    isPriceConfirmed: false,
    bottleDescription: 'Midnight-blue gradient cylinder fading to thick clear glass base, black ribbed cap',
    bottleDescriptionUr: 'گہرے نیلے رنگ کی گول سلنڈر بوتل، شفاف پیندہ اور سیاہ رِبڈ کیپ',
    capDescription: 'Glossy Black Horizontally-Ribbed Cylindrical Cap with Silver Collar',
    packagingDescription: 'Matte Black Magnetic Gift Box with Black Satin Cradle',
    referencePhotoPrimary: 'WhatsApp Image 2026-10-18 at 04.56.47.jpeg',
    referencePhotoBox: 'WhatsApp Image 2026-10-18 at 04.56.46 (1).jpeg',
    posterUrl: '/video/posters/variant-03-azure.svg',
    videoClipId: 'variant-03-azure',
    timeOfDay: 'day',
    moodLine: 'Deep sapphire horizon dissolving into clear optical glass. [CONFIRM]',
    moodLineUr: 'گہرے سمندر کی ٹھنڈک اور شفاف شیشے کی چمک۔ [CONFIRM]',
    whoItsFor: 'For crisp mornings, high-summer heat, and effortless daily precision. [CONFIRM]',
    whoItsForUr: 'روزمرہ استعمال، دن کے اوقات اور تازگی کے متلاشی افراد کے لیے۔ [CONFIRM]',
    editorialStory:
      'A sleek cylindrical column tinted in deep midnight sapphire that gradually clears toward a heavy optical glass base. Topped with a tactile ribbed black cylinder cap and nestled in black satin.',
    editorialStoryUr:
      'گہرے نیلے رنگ سے شفاف شیشے میں ڈھلتی ہوئی سلنڈر نما بوتل، جو دن بھر تازگی اور نفاست کا احساس دلاتی ہے۔',
    notes: {
      top: ['[CONFIRM: Top Note 1 — e.g. Marine Citrus / Grapefruit]', '[CONFIRM: Top Note 2]'],
      heart: ['[CONFIRM: Heart Note 1 — e.g. Blue Cedar / Lavender]', '[CONFIRM: Heart Note 2]'],
      base: ['[CONFIRM: Base Note 1 — e.g. Mineral Ambergris / Musk]', '[CONFIRM: Base Note 2]'],
      isConfirmed: false,
    },
    longevityLabel: '[CONFIRM hours]',
    sillageLabel: '[CONFIRM projection]',
    colors: {
      // Sampled from WhatsApp Image 2026-10-18 at 04.56.47.jpeg & 04.56.46 (1).jpeg
      primary: '#163870',
      secondary: '#3A6EC4',
      deep: '#0A1936',
      pageWash: '#081226',
      glowRgba: 'rgba(58, 110, 196, 0.28)',
      textAccent: '#6FA3F7',
    },
    quizTags: {
      mood: 'crisp',
      time: 'morning',
      occasion: 'daily',
    },
  },
  {
    id: 'n9e-04',
    number: '04',
    exhibitCode: 'No. 04',
    slug: 'verdant',
    workingName: 'Verdant',
    workingNameUr: 'ورڈنٹ (Verdant)',
    isNameConfirmed: false,
    concentration: 'Eau de Parfum',
    volumeMl: 50,
    includedVialMl: 3,
    pricePkr: 4999,
    isPriceConfirmed: false,
    bottleDescription: 'Translucent green-teal chamfered rectangular glass, gold collar, faceted black crystal cap',
    bottleDescriptionUr: 'زمردی سبز چوکور شیشے کی بوتل، سنہری کالر اور کرسٹل کٹ سیاہ کیپ',
    capDescription: 'Faceted Black-and-Clear Diamond Crystal Crown Cap with Gold Collar',
    packagingDescription: 'Matte Black Magnetic Gift Box with Black Satin Cradle',
    referencePhotoPrimary: 'WhatsApp Image 2026-10-18 at 04.56.48.jpeg',
    referencePhotoBox: 'WhatsApp Image 2026-10-18 at 04.56.46.jpeg',
    posterUrl: '/video/posters/variant-04-verdant.svg',
    videoClipId: 'variant-04-verdant',
    timeOfDay: 'day',
    moodLine: 'Luminous emerald glass refracted through a faceted crystal crown. [CONFIRM]',
    moodLineUr: 'زمردی شیشے کی دلکشی اور تراشے ہوئے کرسٹل کیپ کا شاہانہ انداز۔ [CONFIRM]',
    whoItsFor: 'For sunlit afternoons, gallery openings, and lovers of luminous botanical elegance. [CONFIRM]',
    whoItsForUr: 'خوشگوار دوپہر، خاص ملاقاتوں اور منفرد ذوق رکھنے والوں کے لیے۔ [CONFIRM]',
    editorialStory:
      'Crafted from thick chamfered rectangular glass in translucent seafoam-emerald teal, accented with a polished gold neck ring and crowned by a multi-faceted black crystal stopper that catches every angle of light.',
    editorialStoryUr:
      'شفاف زمردی سبز شیشے، سنہری گردن اور ہیرے کی طرح تراشے ہوئے کرسٹل کیپ کے ساتھ ایک نہایت دلکش اور نمایاں بوتل۔',
    notes: {
      top: ['[CONFIRM: Top Note 1 — e.g. Crushed Mint / Green Mandarin]', '[CONFIRM: Top Note 2]'],
      heart: ['[CONFIRM: Heart Note 1 — e.g. White Tea / Neroli]', '[CONFIRM: Heart Note 2]'],
      base: ['[CONFIRM: Base Note 1 — e.g. Crisp Moss / Cedarwood]', '[CONFIRM: Base Note 2]'],
      isConfirmed: false,
    },
    longevityLabel: '[CONFIRM hours]',
    sillageLabel: '[CONFIRM projection]',
    colors: {
      // Sampled from WhatsApp Image 2026-10-18 at 04.56.48.jpeg & 04.56.46.jpeg
      primary: '#238C72',
      secondary: '#5EC4A8',
      deep: '#0F4537',
      pageWash: '#061B16',
      glowRgba: 'rgba(35, 140, 114, 0.28)',
      textAccent: '#63D2B4',
    },
    quizTags: {
      mood: 'botanical',
      time: 'afternoon',
      occasion: 'leisure',
    },
  },
];

export const UNCONFIRMED_PLACEHOLDERS: ConfirmItem[] = [
  {
    id: 'variant-names',
    field: 'Final Variant Names (No. 01–04)',
    location: 'src/content/config.ts -> SCENT_VARIANTS[].workingName',
    currentValue: 'Ember (01), Noir (02), Azure (03), Verdant (04)',
    reason: 'Working placeholder names used per brief; replace with official house names.',
  },
  {
    id: 'fragrance-notes',
    field: 'Olfactory Notes Pyramid (Top, Heart, Base) for all 4 variants',
    location: 'src/content/config.ts -> SCENT_VARIANTS[].notes',
    currentValue: '[CONFIRM: Top/Heart/Base Notes]',
    reason: 'Never invent fragrance notes; awaiting official perfumer note breakdown.',
  },
  {
    id: 'longevity-oil',
    field: 'Longevity Hours & Perfume Oil Concentration / Origin',
    location: 'src/content/config.ts -> SCENT_VARIANTS[].longevityLabel & whyN9E[3]',
    currentValue: '[CONFIRM hours / concentration]',
    reason: 'Unverified longevity or oil origin claims are prohibited until confirmed.',
  },
  {
    id: 'pricing-pkr',
    field: 'Retail Price & Bundle Price in PKR',
    location: 'src/content/config.ts -> BRAND_CONFIG.pricing',
    currentValue: 'Rs. 4,999 single / Rs. 8,999 any 2 bottles',
    reason: 'Default PKR price used per brief example; confirm final retail & bundle pricing.',
  },
  {
    id: 'whatsapp-phone',
    field: 'Official WhatsApp Order Number',
    location: 'src/content/config.ts -> BRAND_CONFIG.whatsappInternational',
    currentValue: '923706041253 (0370-6041253 extracted from 3ml vial photo 04.56.51 (1).jpeg)',
    reason: 'Extracted from real sample vial label; confirm if primary sales WhatsApp matches.',
  },
  {
    id: 'bank-wallet-details',
    field: 'Bank Transfer (IBFT) & JazzCash/Easypaisa Account Details',
    location: 'src/content/config.ts -> BRAND_CONFIG.paymentDetails',
    currentValue: 'Meezan Bank IBAN placeholder & 0370-6041253 wallet [CONFIRM]',
    reason: 'Confirm exact bank title, IBAN, and mobile wallet account name.',
  },
  {
    id: 'customer-reviews',
    field: 'Verified Customer Reviews & Instagram Handles',
    location: 'src/content/config.ts -> BRAND_CONFIG.reviewsPlaceholder',
    currentValue: '3 clearly labelled [CONFIRM — PLACEHOLDER REVIEW] slots',
    reason: 'No fake reviews allowed; replace with real customer testimonials.',
  },
  {
    id: 'legal-policies',
    field: 'Returns, Shipping & Privacy Policy Terms',
    location: 'src/components/LegalModal.tsx & BRAND_CONFIG.faqs',
    currentValue: '7-day sealed bottle return using 3ml tester vial [CONFIRM]',
    reason: 'Confirm courier partner, exact return address, and return shipping fee policy.',
  },
];
