import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatPkr,
  validatePakistanPhone,
  calculateCartSummary,
  buildWhatsAppOrderUrl,
  recommendScentSlug,
} from './commerce.ts';

test('formatPkr formats integer PKR with comma thousands and no decimals', () => {
  assert.equal(formatPkr(4999), 'Rs. 4,999');
  assert.equal(formatPkr(8999), 'Rs. 8,999');
  assert.equal(formatPkr(0), 'Rs. 0');
});

test('validatePakistanPhone accepts valid 03XX numbers and normalizes to 92XXXXXXXXXX', () => {
  const r1 = validatePakistanPhone('03706041253');
  assert.equal(r1.valid, true);
  assert.equal(r1.displayFormat, '0370-6041253');
  assert.equal(r1.internationalFormat, '923706041253');

  const r2 = validatePakistanPhone('0300-1234567');
  assert.equal(r2.valid, true);
  assert.equal(r2.cleanedLocal, '03001234567');
  assert.equal(r2.internationalFormat, '923001234567');

  const bad = validatePakistanPhone('04212345678');
  assert.equal(bad.valid, false);
});

test('calculateCartSummary applies Any 2 Bottles bundle discount and free delivery', () => {
  const single = calculateCartSummary([
    { variantId: 'n9e-01', exhibitCode: 'No. 01', name: 'Ember', pricePkr: 4999, quantity: 1 },
  ]);
  assert.equal(single.totalBottles, 1);
  assert.equal(single.bundleDiscountPkr, 0);
  assert.equal(single.shippingPkr, 0);
  assert.equal(single.finalTotalPkr, 4999);

  const pair = calculateCartSummary([
    { variantId: 'n9e-01', exhibitCode: 'No. 01', name: 'Ember', pricePkr: 4999, quantity: 1 },
    { variantId: 'n9e-02', exhibitCode: 'No. 02', name: 'Noir', pricePkr: 4999, quantity: 1 },
  ]);
  assert.equal(pair.totalBottles, 2);
  assert.equal(pair.subtotalPkr, 9998);
  assert.equal(pair.bundleDiscountPkr, 999);
  assert.equal(pair.finalTotalPkr, 8999);
});

test('buildWhatsAppOrderUrl uses strict international number with no plus or leading zero', () => {
  const url = buildWhatsAppOrderUrl({
    whatsappInternational: '+92-370-6041253',
    items: [{ exhibitCode: 'No. 01', name: 'Ember', quantity: 1, pricePkr: 4999 }],
    totalPkr: 4999,
    customerName: 'Zainab Ali',
    city: 'Lahore',
  });
  assert.ok(url.startsWith('https://wa.me/923706041253?text='));
  assert.ok(url.includes('No.%2001%20Ember'));
  assert.ok(url.includes('Rs.%204%2C999'));
});

test('recommendScentSlug maps quiz answers to the matching N9E number', () => {
  assert.equal(
    recommendScentSlug({ mood: 'warm', time: 'dusk', occasion: 'intimate' }),
    'ember'
  );
  assert.equal(
    recommendScentSlug({ mood: 'dark', time: 'midnight', occasion: 'formal' }),
    'noir'
  );
  assert.equal(
    recommendScentSlug({ mood: 'crisp', time: 'morning', occasion: 'daily' }),
    'azure'
  );
  assert.equal(
    recommendScentSlug({ mood: 'botanical', time: 'afternoon', occasion: 'leisure' }),
    'verdant'
  );
});
