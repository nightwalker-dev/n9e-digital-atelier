# ASSUMPTIONS.md — Scent No. N9E Fragrance (`N9E`)

This file records all creative, technical, and commercial assumptions made autonomously during the build so that zero unconfirmed product facts are ever presented as fake claims.

---

## 1. Brand Tagline Options (5 Candidates)

1. **"Four numbers. Four worlds."** *(Selected — used in `/src/content/config.ts` and hero headline)*
2. *"Wear the number they remember."*
3. *"Fifty millilitres of quiet obsession."*
4. *"Numbered for the few. Bottled in shadow and gold."*
5. *"Four studies in glass, mist, and memory."*

---

## 2. Sampled Design Tokens (Extracted from Real Product Photos)

- **Base Obsidian Canvas**: `#0A0A0A`
- **Elevated Studio Surface**: `#111114`
- **Warm Off-White Alabaster Text**: `#F4EFE6`
- **Sampled Gift-Box Metallic Gold**: `#C89B3C` (extracted from the gold foil `SCENT NO. N9E FRAGRANCE` print on the black magnetic box and cylindrical tube)
- **No. 01 — Ember (Red-Orange Bottle)**:
  - Primary Sampled Hex: `#D83A18`
  - Top Gradient Amber-Gold: `#F2A922`
  - Deep Crimson Base: `#8C1607`
  - Full-Page Color Wash Token: `rgba(216, 58, 24, 0.16)`
- **No. 02 — Noir (Matte Black Rectangular Bottle)**:
  - Primary Sampled Hex: `#18181C`
  - Top Charcoal Highlight: `#2C2C34`
  - Deep Obsidian Base: `#09090B`
  - Full-Page Color Wash Token: `rgba(200, 155, 60, 0.11)`
- **No. 03 — Azure (Sapphire-Blue Cylinder Bottle)**:
  - Primary Sampled Hex: `#104E9E`
  - Top Cobalt Highlight: `#1E78D6`
  - Clear/Ice Base Transition: `#D8E6F5`
  - Full-Page Color Wash Token: `rgba(16, 78, 158, 0.18)`
- **No. 04 — Verdant (Emerald-Teal Rectangular Bottle)**:
  - Primary Sampled Hex: `#0D7058`
  - Top Emerald Highlight: `#199E7B`
  - Deep Forest Base: `#063B2E`
  - Full-Page Color Wash Token: `rgba(13, 112, 88, 0.18)`

---

## 3. Hidden Variables Marked `[CONFIRM]`

All items below are centralized in `/src/content/config.ts` and audited via `npm run check:placeholders`:

1. **Final Variant Names (`[CONFIRM]`)**: Working titles `Ember` (No. 01), `Noir` (No. 02), `Azure` (No. 03), and `Verdant` (No. 04) are used alongside their exhibit numbers (`No. 01` – `No. 04`).
2. **Olfactory Notes Pyramid (`[CONFIRM]`)**: Top, heart, and base notes are framed as *Olfactory Direction `[CONFIRM]`* rather than unverified chemical ingredients.
3. **Pricing in PKR (`[CONFIRM]`)**:
   - Single 50ml Eau de Parfum (with Magnetic Gift Box + 3ml Tester Vial): `Rs. 6,850`
   - The Duo (Any 2 Bottles): `Rs. 12,500` (saves Rs. 1,200)
   - The Complete Numbered Archive (All 4 Bottles): `Rs. 24,000` (saves Rs. 3,400)
   - Free nationwide shipping threshold: `Rs. 5,000`
4. **WhatsApp Concierge & Payment Accounts (`[CONFIRM]`)**:
   - Default WhatsApp number: `+92 300 0000000`
   - Bank Transfer IBAN & JazzCash / Easypaisa merchant details marked `[CONFIRM]` inside checkout.
5. **Courier & Return Window (`[CONFIRM]`)**:
   - Major cities (Karachi, Lahore, Islamabad/Rawalpindi): 2–3 business days.
   - Rest of Pakistan: 3–5 business days.
   - 7-day unopened 50ml return guarantee after testing the complimentary 3ml sample vial.
