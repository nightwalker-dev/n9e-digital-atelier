# N9E Digital Atelier

[![Vite](https://img.shields.io/badge/Build-Vite%20%2B%20TypeScript-646CFF?style=flat-square&logo=vite&logoColor=white)](vite.config.ts)
[![Gemini](https://img.shields.io/badge/AI%20Media-Gemini%20%2B%20Veo%203.1-4285F4?style=flat-square&logo=google&logoColor=white)](scripts/)

Luxury digital atelier storefront with bespoke motion posters, optional Veo 3.1 video clip generation, and Google Sheets order webhook integration.

---

## Where to Put API Keys & How It Works

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Fill in your environment variables inside `.env.local` (already ignored by `.gitignore`):
   - `GEMINI_API_KEY` — Optional, used by `npm run generate:media` to generate Veo 3.1 video clips into `public/video/`.
   - `GOOGLE_SHEETS_WEBHOOK_URL` — Optional webhook URL to forward storefront orders to a Google Sheet alongside local `data/orders.json`.

---

## Run Locally

```bash
npm install
npm run dev
```

To build for production:
```bash
npm run build
```

---

<div align="center">

**Tags & Hashtags:**
`#everythingaddyourself` `#digitalatelier` `#vite` `#typescript` `#geminiapi` `#veo`

</div>
