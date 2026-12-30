import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { GoogleGenAI, GenerateVideosOperation } from '@google/genai';
import { validatePakistanPhone, buildWhatsAppOrderUrl } from './src/utils/commerce.ts';
import { BRAND_CONFIG } from './src/content/config.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env.local') });
dotenv.config({ path: path.join(__dirname, '.env') });

const DATA_DIR = path.join(__dirname, 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const PUBLIC_VIDEO_DIR = path.join(__dirname, 'public', 'video');
const MANIFEST_FILE = path.join(PUBLIC_VIDEO_DIR, 'manifest.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_VIDEO_DIR, { recursive: true });

if (!fs.existsSync(ORDERS_FILE)) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2), 'utf-8');
}

// Simple in-memory rate limiter per IP (max 6 order submissions per 10 minutes)
const rateLimitMap = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const maxRequests = 6;
  const timestamps = (rateLimitMap.get(ip) || []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    rateLimitMap.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  return false;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Health & Backend Configuration Check
  app.get('/api/config-status', (_req, res) => {
    const hasWebhook = Boolean((process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim());
    const hasGeminiKey = Boolean(getGeminiClient());
    res.json({
      hasGoogleSheetsWebhook: hasWebhook,
      hasGeminiServerKey: hasGeminiKey,
      orderStorageMode: hasWebhook ? 'google-sheets-and-server-log' : 'server-log-and-whatsapp-fallback',
    });
  });

  // Media Manifest Endpoint
  app.get('/api/media/manifest', (_req, res) => {
    if (fs.existsSync(MANIFEST_FILE)) {
      try {
        const data = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf-8'));
        res.json(data);
        return;
      } catch {
        // fallback below
      }
    }
    res.json({ mode: 'poster-fallback', clips: {} });
  });

  // Order Submission Endpoint (with Honeypot, Rate Limit, Pakistani Phone Validation, Server JSON Persistence & Google Sheets Webhook)
  app.post('/api/orders', async (req, res) => {
    try {
      const clientIp =
        (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
        req.socket.remoteAddress ||
        'unknown';

      // 1. Honeypot check (bots fill hidden "website_url" field)
      if (req.body?.website_url && String(req.body.website_url).trim() !== '') {
        res.status(200).json({
          ok: true,
          orderId: 'N9E-FILTERED',
          message: 'Order received.',
        });
        return;
      }

      // 2. Rate limit check
      if (isRateLimited(clientIp)) {
        res.status(429).json({
          ok: false,
          error: 'Too many order attempts from this connection. Please wait a few minutes or order directly on WhatsApp.',
        });
        return;
      }

      const {
        customerName,
        phone,
        city,
        customCity,
        address,
        notes,
        giftMessage,
        paymentMethod,
        promoCode,
        items,
        totalPkr,
      } = req.body || {};

      if (!customerName || String(customerName).trim().length < 2) {
        res.status(400).json({ ok: false, error: 'Please enter your full name.' });
        return;
      }

      const phoneCheck = validatePakistanPhone(String(phone || ''));
      if (!phoneCheck.valid) {
        res.status(400).json({
          ok: false,
          error: phoneCheck.error || 'Enter a valid 11-digit Pakistani mobile number starting with 03.',
        });
        return;
      }

      const resolvedCity = city === 'Other' ? String(customCity || '').trim() : String(city || '').trim();
      if (!resolvedCity) {
        res.status(400).json({ ok: false, error: 'Please select or enter your city in Pakistan.' });
        return;
      }

      if (!address || String(address).trim().length < 8) {
        res.status(400).json({
          ok: false,
          error: 'Please enter your complete street address (House/Flat, Block/Sector, Landmark).',
        });
        return;
      }

      if (!Array.isArray(items) || items.length === 0) {
        res.status(400).json({ ok: false, error: 'Your bag is empty.' });
        return;
      }

      let existingOrders: unknown[] = [];
      try {
        existingOrders = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf-8'));
        if (!Array.isArray(existingOrders)) existingOrders = [];
      } catch {
        existingOrders = [];
      }

      const seq = String(existingOrders.length + 1041);
      const orderId = `N9E-${seq}`;
      const createdAtKarachi = new Intl.DateTimeFormat('en-PK', {
        timeZone: 'Asia/Karachi',
        dateStyle: 'medium',
        timeStyle: 'medium',
      }).format(new Date());

      const whatsappUrl = buildWhatsAppOrderUrl({
        whatsappInternational: BRAND_CONFIG.whatsappInternational,
        items,
        totalPkr: Number(totalPkr) || 0,
        customerName: String(customerName).trim(),
        customerPhone: phoneCheck.displayFormat,
        city: resolvedCity,
        address: String(address).trim(),
        giftMessage: giftMessage ? String(giftMessage).trim() : undefined,
        paymentMethod: String(paymentMethod || 'Cash on Delivery (COD)'),
        orderId,
      });

      const orderRecord = {
        orderId,
        createdAt: new Date().toISOString(),
        createdAtKarachi,
        customerName: String(customerName).trim(),
        phoneDisplay: phoneCheck.displayFormat,
        phoneInternational: phoneCheck.internationalFormat,
        city: resolvedCity,
        address: String(address).trim(),
        notes: String(notes || '').trim(),
        giftMessage: String(giftMessage || '').trim(),
        paymentMethod: String(paymentMethod || 'Cash on Delivery (COD)'),
        promoCode: String(promoCode || '').trim(),
        items,
        totalPkr: Number(totalPkr) || 0,
        currency: 'PKR',
        whatsappUrl,
        status: 'PENDING_WHATSAPP_CONFIRMATION',
      };

      existingOrders.push(orderRecord);
      fs.writeFileSync(ORDERS_FILE, JSON.stringify(existingOrders, null, 2), 'utf-8');

      // Forward to Google Apps Script Webhook (Google Sheets) if configured
      let webhookForwarded = false;
      const webhookUrl = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim();
      if (webhookUrl) {
        try {
          const whRes = await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderRecord),
          });
          webhookForwarded = whRes.ok;
        } catch (whErr) {
          console.error('[N9E-ORDER:WEBHOOK_ERR]', whErr);
        }
      }

      res.status(201).json({
        ok: true,
        order: orderRecord,
        webhookForwarded,
        storageMode: webhookUrl
          ? webhookForwarded
            ? 'google-sheets-synced'
            : 'server-persisted-webhook-retry'
          : 'server-persisted-and-whatsapp',
      });
    } catch (err) {
      console.error('[N9E-ORDER:ERR]', err);
      res.status(500).json({
        ok: false,
        error: 'Unable to process order right now. Please use the Order on WhatsApp button.',
      });
    }
  });

  // Server-Side Veo Video Generation Endpoints (3-step POST pattern per gemini-api skill)
  app.post('/api/generate-video', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Using studio poster + CSS motion fallback.',
      });
      return;
    }
    try {
      const { prompt, aspectRatio = '16:9', resolution = '720p', model = 'veo-3.1-generate-preview' } = req.body || {};
      const operation = await ai.models.generateVideos({
        model,
        prompt: String(prompt || ''),
        config: {
          numberOfVideos: 1,
          resolution: resolution === '1080p' ? '1080p' : '720p',
          aspectRatio: aspectRatio === '9:16' ? '9:16' : '16:9',
        },
      });
      res.json({ operationName: operation.name });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Veo generation request failed';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/video-status', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_API_KEY not configured' });
      return;
    }
    try {
      const op = new GenerateVideosOperation();
      op.name = String(req.body?.operationName || '');
      const updated = await ai.operations.getVideosOperation({ operation: op });
      res.json({ done: Boolean(updated.done) });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to poll video operation';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/video-download', async (req, res) => {
    const ai = getGeminiClient();
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!ai || !apiKey) {
      res.status(503).json({ error: 'GEMINI_API_KEY not configured' });
      return;
    }
    try {
      const op = new GenerateVideosOperation();
      op.name = String(req.body?.operationName || '');
      const updated = await ai.operations.getVideosOperation({ operation: op });
      const uri = updated.response?.generatedVideos?.[0]?.video?.uri;
      if (!uri) {
        res.status(404).json({ error: 'Video URI not ready' });
        return;
      }
      const videoRes = await fetch(uri, {
        headers: { 'x-goog-api-key': apiKey },
      });
      res.setHeader('Content-Type', 'video/mp4');
      const arrayBuf = await videoRes.arrayBuffer();
      res.send(Buffer.from(arrayBuf));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to download video';
      res.status(500).json({ error: message });
    }
  });

  // Vite Dev Server or Production Static Assets
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[N9E Server] Listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
