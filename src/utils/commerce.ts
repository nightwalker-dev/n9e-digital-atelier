/**
 * Pure commerce, validation, currency formatting, WhatsApp link generation,
 * and scent recommendation logic for Scent No. N9E Fragrance (Pakistan).
 */

export interface CartItemInput {
  variantId: string;
  exhibitCode: string;
  name: string;
  pricePkr: number;
  quantity: number;
}

export interface CartSummary {
  totalBottles: number;
  subtotalPkr: number;
  bundleDiscountPkr: number;
  promoDiscountPkr: number;
  shippingPkr: number;
  finalTotalPkr: number;
  freeDeliveryProgress: number; // 0 to 100
  amountToFreeDeliveryPkr: number;
  bundlePairsCount: number;
}

/**
 * Formats integer PKR amounts as "Rs. 4,999" (no decimals, comma thousands).
 */
export function formatPkr(amount: number): string {
  const rounded = Math.max(0, Math.round(amount));
  return `Rs. ${rounded.toLocaleString('en-US')}`;
}

/**
 * Validates Pakistani mobile numbers (11 digits starting with 03, optional dash/spaces).
 * Also accepts +923XXXXXXXXX or 923XXXXXXXXX and normalizes to display (03XX-XXXXXXX)
 * and international wa.me format (923XXXXXXXXX).
 */
export function validatePakistanPhone(rawInput: string): {
  valid: boolean;
  cleanedLocal: string;
  displayFormat: string;
  internationalFormat: string;
  error?: string;
} {
  const digitsOnly = rawInput.replace(/\D/g, '');

  let local11 = '';
  if (digitsOnly.length === 11 && digitsOnly.startsWith('03')) {
    local11 = digitsOnly;
  } else if (digitsOnly.length === 12 && digitsOnly.startsWith('923')) {
    local11 = '0' + digitsOnly.slice(2);
  } else if (digitsOnly.length === 10 && digitsOnly.startsWith('3')) {
    local11 = '0' + digitsOnly;
  } else {
    return {
      valid: false,
      cleanedLocal: '',
      displayFormat: rawInput,
      internationalFormat: '',
      error: 'Enter a valid 11-digit Pakistani mobile number starting with 03 (e.g. 0300-1234567).',
    };
  }

  const displayFormat = `${local11.slice(0, 4)}-${local11.slice(4)}`;
  const internationalFormat = `92${local11.slice(1)}`;

  return {
    valid: true,
    cleanedLocal: local11,
    displayFormat,
    internationalFormat,
  };
}

/**
 * Calculates cart totals including the "Any 2 Bottles for Rs. 8,999" bundle offer,
 * optional discount codes, and free delivery progress.
 */
export function calculateCartSummary(
  items: CartItemInput[],
  options: {
    singleBottlePricePkr?: number;
    bundleTwoPricePkr?: number;
    freeDeliveryThresholdPkr?: number;
    standardDeliveryFeePkr?: number;
    promoCode?: string;
  } = {}
): CartSummary {
  const singlePrice = options.singleBottlePricePkr ?? 4999;
  const bundleTwoPrice = options.bundleTwoPricePkr ?? 8999;
  const freeThreshold = options.freeDeliveryThresholdPkr ?? 4500;
  const deliveryFee = options.standardDeliveryFeePkr ?? 250;

  const totalBottles = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotalPkr = items.reduce(
    (sum, item) => sum + Math.max(0, item.quantity) * item.pricePkr,
    0
  );

  // Every pair of bottles qualifies for the "Any 2 Bottles" bundle savings
  const bundlePairsCount = Math.floor(totalBottles / 2);
  const savingsPerPair = Math.max(0, singlePrice * 2 - bundleTwoPrice);
  const bundleDiscountPkr = bundlePairsCount * savingsPerPair;

  const afterBundle = Math.max(0, subtotalPkr - bundleDiscountPkr);

  let promoDiscountPkr = 0;
  const normalizedCode = (options.promoCode ?? '').trim().toUpperCase();
  if (normalizedCode === 'N9E10') {
    promoDiscountPkr = Math.round(afterBundle * 0.1);
  } else if (normalizedCode === 'BUNDLE500' && totalBottles >= 2) {
    promoDiscountPkr = 500;
  }

  const netMerchandise = Math.max(0, afterBundle - promoDiscountPkr);
  const shippingPkr = totalBottles === 0 || netMerchandise >= freeThreshold ? 0 : deliveryFee;
  const finalTotalPkr = netMerchandise + shippingPkr;

  const freeDeliveryProgress =
    totalBottles === 0
      ? 0
      : Math.min(100, Math.round((netMerchandise / freeThreshold) * 100));
  const amountToFreeDeliveryPkr = Math.max(0, freeThreshold - netMerchandise);

  return {
    totalBottles,
    subtotalPkr,
    bundleDiscountPkr,
    promoDiscountPkr,
    shippingPkr,
    finalTotalPkr,
    freeDeliveryProgress,
    amountToFreeDeliveryPkr,
    bundlePairsCount,
  };
}

/**
 * Builds a wa.me URL with international phone format (no '+', no leading '0')
 * and a clean pre-filled order message.
 */
export function buildWhatsAppOrderUrl(params: {
  whatsappInternational: string;
  items: { exhibitCode: string; name: string; quantity: number; pricePkr: number }[];
  totalPkr: number;
  customerName?: string;
  customerPhone?: string;
  city?: string;
  address?: string;
  giftMessage?: string;
  paymentMethod?: string;
  orderId?: string;
}): string {
  // Strip any '+' or leading '00' to guarantee strict 92XXXXXXXXXX format
  const cleanNumber = params.whatsappInternational.replace(/\D/g, '').replace(/^00/, '');

  const lines: string[] = [
    `Assalam-o-Alaikum Scent No. N9E Fragrance,`,
    params.orderId
      ? `I would like to confirm my Order #${params.orderId}:`
      : `I would like to place an order:`,
    '',
  ];

  for (const item of params.items) {
    lines.push(
      `• ${item.exhibitCode} ${item.name} (50ml EDP) × ${item.quantity} — ${formatPkr(
        item.pricePkr * item.quantity
      )}`
    );
  }

  lines.push('');
  lines.push(`Total Payable: ${formatPkr(params.totalPkr)}`);

  if (params.paymentMethod) {
    lines.push(`Payment Method: ${params.paymentMethod}`);
  }
  if (params.giftMessage && params.giftMessage.trim()) {
    lines.push(`Gift Card Message: "${params.giftMessage.trim()}"`);
  }
  if (params.customerName) {
    lines.push('');
    lines.push(`Customer: ${params.customerName}`);
  }
  if (params.customerPhone) {
    lines.push(`Phone: ${params.customerPhone}`);
  }
  if (params.city) {
    lines.push(`City: ${params.city}`);
  }
  if (params.address) {
    lines.push(`Address: ${params.address}`);
  }

  const encodedText = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${cleanNumber}?text=${encodedText}`;
}

/**
 * Recommends one of the 4 N9E variants ("ember" | "noir" | "azure" | "verdant")
 * based on the 3-question "Find Your N9E" scent quiz.
 */
export function recommendScentSlug(answers: {
  mood: 'warm' | 'dark' | 'crisp' | 'botanical';
  time: 'dusk' | 'midnight' | 'morning' | 'afternoon';
  occasion: 'intimate' | 'formal' | 'daily' | 'leisure';
}): 'ember' | 'noir' | 'azure' | 'verdant' {
  const scores: Record<'ember' | 'noir' | 'azure' | 'verdant', number> = {
    ember: 0,
    noir: 0,
    azure: 0,
    verdant: 0,
  };

  // Mood weight (primary driver: +3)
  if (answers.mood === 'warm') scores.ember += 3;
  if (answers.mood === 'dark') scores.noir += 3;
  if (answers.mood === 'crisp') scores.azure += 3;
  if (answers.mood === 'botanical') scores.verdant += 3;

  // Time weight (+2)
  if (answers.time === 'dusk') scores.ember += 2;
  if (answers.time === 'midnight') scores.noir += 2;
  if (answers.time === 'morning') scores.azure += 2;
  if (answers.time === 'afternoon') scores.verdant += 2;

  // Occasion weight (+2)
  if (answers.occasion === 'intimate') scores.ember += 2;
  if (answers.occasion === 'formal') scores.noir += 2;
  if (answers.occasion === 'daily') scores.azure += 2;
  if (answers.occasion === 'leisure') scores.verdant += 2;

  const ordered: ('ember' | 'noir' | 'azure' | 'verdant')[] = [
    'ember',
    'noir',
    'azure',
    'verdant',
  ];
  let best: 'ember' | 'noir' | 'azure' | 'verdant' = 'ember';
  for (const slug of ordered) {
    if (scores[slug] > scores[best]) {
      best = slug;
    }
  }
  return best;
}
