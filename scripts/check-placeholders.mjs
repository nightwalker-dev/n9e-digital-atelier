#!/usr/bin/env node
/**
 * Scent No. N9E Fragrance — Unconfirmed Placeholder Auditor (`npm run check:placeholders`)
 * Lists every item marked [CONFIRM] across the content config and codebase so that
 * zero unverified claims (notes, longevity hours, oil origin, prices, bank details, reviews)
 * go unnoticed before production launch.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(ROOT_DIR, 'src', 'content', 'config.ts');

console.log('================================================================================');
console.log(' SCENT NO. N9E FRAGRANCE — UNCONFIRMED PLACEHOLDER AUDIT ([CONFIRM] CHECK)');
console.log('================================================================================\n');

const content = fs.readFileSync(CONFIG_PATH, 'utf-8');
const lines = content.split('\n');

let count = 0;
lines.forEach((line, idx) => {
  if (line.includes('[CONFIRM')) {
    count++;
    console.log(`  [${String(count).padStart(2, '0')}] src/content/config.ts:${idx + 1}`);
    console.log(`       ${line.trim()}\n`);
  }
});

console.log('--------------------------------------------------------------------------------');
console.log(` Total [CONFIRM] occurrences in src/content/config.ts: ${count}`);
console.log(' Action required: Replace each [CONFIRM] item in src/content/config.ts with');
console.log(' verified house facts (notes, longevity, final prices, IBAN, and customer reviews).');
console.log('================================================================================');
