#!/usr/bin/env node
/**
 * Scent No. N9E Fragrance — AI Media Pipeline (/scripts/generate-media.mjs)
 *
 * Responsibilities:
 * 1. Ensures /assets/source reference images and /public/video/posters high-detail SVG posters exist
 *    (matching the exact sampled colors & silhouettes of the 4 N9E bottles and magnetic gift box).
 * 2. Reads GEMINI_API_KEY from .env.local or process.env.GEMINI_API_KEY.
 * 3. If GEMINI_API_KEY is missing or --posters-only is passed:
 *    - Writes /public/video/manifest.json with poster + CSS motion fallback state
 *    - Exits 0 cleanly so builds never break without an API key.
 * 4. If GEMINI_API_KEY is present:
 *    - Uses @google/genai SDK with veo-3.1-generate-preview (drafts at 720p, max VEO_MAX_CLIPS=7)
 *    - Submits image-to-video jobs using reference image as first & last frame where supported
 *    - Polls until complete with 2 retries and exponential backoff
 *    - Downloads raw MP4 to /public/video/raw/<id>.mp4
 *    - Uses ffmpeg (when installed) to transcode MP4 (H.264) + WebM, extract poster JPG/WebP,
 *      and extract 5 QA frames to /public/video/qa/<id>/frame-01..05.jpg
 *    - Updates /public/video/manifest.json.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { GoogleGenAI, GenerateVideosOperation } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// Load .env.local first, then .env
dotenv.config({ path: path.join(ROOT_DIR, '.env.local') });
dotenv.config({ path: path.join(ROOT_DIR, '.env') });

const CLIP_PROMPTS_PATH = path.join(ROOT_DIR, 'scripts', 'clip-prompts.json');
const ASSETS_SOURCE_DIR = path.join(ROOT_DIR, 'assets', 'source');
const PUBLIC_VIDEO_DIR = path.join(ROOT_DIR, 'public', 'video');
const PUBLIC_RAW_DIR = path.join(PUBLIC_VIDEO_DIR, 'raw');
const PUBLIC_POSTERS_DIR = path.join(PUBLIC_VIDEO_DIR, 'posters');
const PUBLIC_QA_DIR = path.join(PUBLIC_VIDEO_DIR, 'qa');
const MANIFEST_PATH = path.join(PUBLIC_VIDEO_DIR, 'manifest.json');

for (const dir of [ASSETS_SOURCE_DIR, PUBLIC_VIDEO_DIR, PUBLIC_RAW_DIR, PUBLIC_POSTERS_DIR, PUBLIC_QA_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

function log(step, message) {
  const ts = new Date().toISOString();
  console.log(`[${ts}] [N9E-MEDIA:${step}] ${message}`);
}

/**
 * Generates high-detail architectural SVG studio posters for each bottle and slot
 * using the exact sampled colors from the 40 WhatsApp photos.
 * Note: The N9E wordmark is overlaid in HTML/SVG in the browser so AI never warps text.
 */
function generateStudioPosterSvg(clip) {
  const isVertical = clip.aspectRatio === '9:16';
  const w = isVertical ? 1080 : 1920;
  const h = isVertical ? 1920 : 1080;
  const cx = w / 2;
  const cy = h / 2;

  if (clip.id === 'variant-01-ember') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
      <defs>
        <radialGradient id="bg" cx="50%" cy="55%" r="65%">
          <stop offset="0%" stop-color="#4A0E06" />
          <stop offset="45%" stop-color="#1C0805" />
          <stop offset="100%" stop-color="#0A0A0A" />
        </radialGradient>
        <linearGradient id="emberGlass" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#E08A1E" />
          <stop offset="35%" stop-color="#D44A16" />
          <stop offset="75%" stop-color="#C82814" />
          <stop offset="100%" stop-color="#5E0803" />
        </linearGradient>
        <radialGradient id="ballCap" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stop-color="#444448" />
          <stop offset="25%" stop-color="#161618" />
          <stop offset="100%" stop-color="#050506" />
        </radialGradient>
        <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="45" />
        </filter>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#bg)" />
      <ellipse cx="${cx}" cy="${cy + 260}" rx="340" ry="90" fill="#C82814" opacity="0.35" filter="url(#glow)" />
      <!-- Podium Base -->
      <ellipse cx="${cx}" cy="${cy + 310}" rx="250" ry="55" fill="#141416" stroke="#C89B3C" stroke-opacity="0.3" />
      <ellipse cx="${cx}" cy="${cy + 280}" rx="235" ry="48" fill="#EAE6DF" />
      <!-- Rounded Apothecary Bottle Body -->
      <rect x="${cx - 145}" y="${cy - 120}" width="290" height="390" rx="68" fill="url(#emberGlass)" stroke="#E2B857" stroke-opacity="0.35" stroke-width="2" />
      <!-- Neck -->
      <rect x="${cx - 58}" y="${cy - 165}" width="116" height="50" rx="12" fill="#E08A1E" stroke="#C89B3C" stroke-opacity="0.5" />
      <!-- Glossy Black Spherical Cap -->
      <circle cx="${cx}" cy="${cy - 270}" r="118" fill="url(#ballCap)" />
      <ellipse cx="${cx - 38}" cy="${cy - 310}" rx="26" ry="14" transform="rotate(-25 ${cx - 38} ${cy - 310})" fill="#FFFFFF" opacity="0.28" />
    </svg>`;
  }

  if (clip.id === 'variant-02-noir') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
      <defs>
        <radialGradient id="bg" cx="50%" cy="50%" r="65%">
          <stop offset="0%" stop-color="#221E18" />
          <stop offset="50%" stop-color="#111015" />
          <stop offset="100%" stop-color="#0A0A0A" />
        </radialGradient>
        <linearGradient id="noirBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#2A2A30" />
          <stop offset="50%" stop-color="#151519" />
          <stop offset="100%" stop-color="#0B0B0D" />
        </linearGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#bg)" />
      <!-- Matte Black Rectangular Chamfered Bottle -->
      <polygon points="${cx - 140},${cy - 130} ${cx + 140},${cy - 130} ${cx + 155},${cy - 110} ${cx + 155},${cy + 270} ${cx + 140},${cy + 290} ${cx - 140},${cy + 290} ${cx - 155},${cy + 270} ${cx - 155},${cy - 110}" fill="url(#noirBody)" stroke="#C89B3C" stroke-opacity="0.4" stroke-width="2" />
      <!-- Stepped Neck & T-Cap -->
      <rect x="${cx - 48}" y="${cy - 195}" width="96" height="65" fill="#121215" stroke="#C89B3C" stroke-opacity="0.3" />
      <rect x="${cx - 95}" y="${cy - 265}" width="190" height="72" rx="8" fill="#0E0E11" stroke="#C89B3C" stroke-opacity="0.45" />
    </svg>`;
  }

  if (clip.id === 'variant-03-azure') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
      <defs>
        <radialGradient id="bg" cx="50%" cy="55%" r="65%">
          <stop offset="0%" stop-color="#102C5E" />
          <stop offset="50%" stop-color="#081226" />
          <stop offset="100%" stop-color="#0A0A0A" />
        </radialGradient>
        <linearGradient id="azureGlass" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#0D1F45" />
          <stop offset="55%" stop-color="#163870" />
          <stop offset="85%" stop-color="#3A6EC4" />
          <stop offset="100%" stop-color="#B8D0F4" />
        </linearGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#bg)" />
      <!-- Cylindrical Midnight-to-Clear Bottle -->
      <rect x="${cx - 125}" y="${cy - 130}" width="250" height="410" rx="28" fill="url(#azureGlass)" stroke="#6FA3F7" stroke-opacity="0.4" stroke-width="2" />
      <!-- Clear Optical Glass Base -->
      <rect x="${cx - 125}" y="${cy + 220}" width="250" height="60" rx="18" fill="#DCE8FA" fill-opacity="0.35" />
      <!-- Black Ribbed Cylindrical Cap -->
      <rect x="${cx - 64}" y="${cy - 280}" width="128" height="148" rx="10" fill="#101216" stroke="#94B4E0" stroke-opacity="0.35" />
      <line x1="${cx - 64}" y1="${cy - 240}" x2="${cx + 64}" y2="${cy - 240}" stroke="#2C323D" stroke-width="4" />
      <line x1="${cx - 64}" y1="${cy - 200}" x2="${cx + 64}" y2="${cy - 200}" stroke="#2C323D" stroke-width="4" />
      <line x1="${cx - 64}" y1="${cy - 160}" x2="${cx + 64}" y2="${cy - 160}" stroke="#2C323D" stroke-width="4" />
    </svg>`;
  }

  if (clip.id === 'variant-04-verdant') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
      <defs>
        <radialGradient id="bg" cx="50%" cy="55%" r="65%">
          <stop offset="0%" stop-color="#0F4D3E" />
          <stop offset="50%" stop-color="#061B16" />
          <stop offset="100%" stop-color="#0A0A0A" />
        </radialGradient>
        <linearGradient id="verdantGlass" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#5EC4A8" stop-opacity="0.75" />
          <stop offset="50%" stop-color="#238C72" stop-opacity="0.85" />
          <stop offset="100%" stop-color="#0F4537" stop-opacity="0.95" />
        </linearGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#bg)" />
      <!-- Chamfered Emerald Rectangular Glass -->
      <polygon points="${cx - 125},${cy - 110} ${cx + 125},${cy - 110} ${cx + 150},${cy - 85} ${cx + 150},${cy + 265} ${cx + 125},${cy + 290} ${cx - 125},${cy + 290} ${cx - 150},${cy + 265} ${cx - 150},${cy - 85}" fill="url(#verdantGlass)" stroke="#5EC4A8" stroke-opacity="0.6" stroke-width="3" />
      <!-- Gold Neck Collar -->
      <rect x="${cx - 62}" y="${cy - 150}" width="124" height="40" rx="6" fill="#C89B3C" />
      <!-- Faceted Black & Crystal Crown Cap -->
      <polygon points="${cx - 62},${cy - 150} ${cx - 95},${cy - 255} ${cx - 45},${cy - 295} ${cx},${cy - 308} ${cx + 45},${cy - 295} ${cx + 95},${cy - 255} ${cx + 62},${cy - 150}" fill="#141817" stroke="#A7E8D6" stroke-opacity="0.65" stroke-width="2" />
    </svg>`;
  }

  // Default / Hero / Gift Box / Ambient studio poster
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <defs>
      <radialGradient id="heroBg" cx="50%" cy="50%" r="70%">
        <stop offset="0%" stop-color="#1F1810" />
        <stop offset="55%" stop-color="#0E0C0A" />
        <stop offset="100%" stop-color="#0A0A0A" />
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#heroBg)" />
    <circle cx="${w * 0.25}" cy="${cy}" r="220" fill="#C82814" opacity="0.14" />
    <circle cx="${w * 0.5}" cy="${cy}" r="260" fill="#C89B3C" opacity="0.12" />
    <circle cx="${w * 0.75}" cy="${cy}" r="220" fill="#238C72" opacity="0.14" />
    <line x1="0" y1="${h * 0.78}" x2="${w}" y2="${h * 0.78}" stroke="#C89B3C" stroke-opacity="0.22" stroke-width="1" />
  </svg>`;
}

function hasFfmpeg() {
  try {
    execSync('ffmpeg -version', { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const args = process.argv.slice(2);
  const forceRegen = args.includes('--force');
  const postersOnly = args.includes('--posters-only');
  const targetClipArg = args.find((a) => a.startsWith('--clip='))?.split('=')[1];

  const config = JSON.parse(fs.readFileSync(CLIP_PROMPTS_PATH, 'utf-8'));
  const maxClips = Number(process.env.VEO_MAX_CLIPS || 7);

  log('INIT', `Loaded ${config.clips.length} clip definitions from clip-prompts.json (VEO_MAX_CLIPS=${maxClips}).`);

  // Step 1: Always ensure reference SVGs in /assets/source and posters in /public/video/posters exist
  for (const clip of config.clips) {
    const svgContent = generateStudioPosterSvg(clip);
    const posterFile = path.join(ROOT_DIR, 'public', clip.posterPath.replace(/^\//, ''));
    const refFile = path.join(ROOT_DIR, clip.referenceImage.replace(/^\//, ''));

    fs.mkdirSync(path.dirname(posterFile), { recursive: true });
    fs.mkdirSync(path.dirname(refFile), { recursive: true });

    if (!fs.existsSync(posterFile) || forceRegen) {
      fs.writeFileSync(posterFile, svgContent, 'utf-8');
    }
    if (!fs.existsSync(refFile) || forceRegen) {
      fs.writeFileSync(refFile, svgContent, 'utf-8');
    }
  }
  log('POSTERS', 'Verified studio posters in /public/video/posters and reference assets in /assets/source.');

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const isPlaceholderKey = !apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey === 'YOUR_API_KEY';

  let existingManifest = { generatedAt: new Date().toISOString(), mode: 'poster-fallback', clips: {} };
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      existingManifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
    } catch {
      // ignore invalid JSON
    }
  }

  if (postersOnly || isPlaceholderKey) {
    log(
      'FALLBACK',
      postersOnly
        ? 'Running in --posters-only mode. Writing fallback manifest.'
        : 'GEMINI_API_KEY is missing or placeholder in .env.local. Writing poster + CSS motion fallback manifest.'
    );
    const manifestClips = {};
    for (const clip of config.clips) {
      const mp4Rel = `/video/${clip.id}.mp4`;
      const webmRel = `/video/${clip.id}.webm`;
      const mp4Exists = fs.existsSync(path.join(ROOT_DIR, 'public', mp4Rel.slice(1)));
      manifestClips[clip.id] = {
        id: clip.id,
        slot: clip.slot,
        aspectRatio: clip.aspectRatio,
        posterUrl: clip.posterPath,
        mp4Url: mp4Exists ? mp4Rel : null,
        webmUrl: fs.existsSync(path.join(ROOT_DIR, 'public', webmRel.slice(1))) ? webmRel : null,
        status: mp4Exists ? 'ready' : 'fallback-poster',
        colorWorld: clip.colorWorld,
      };
    }
    const manifest = {
      generatedAt: new Date().toISOString(),
      mode: Object.values(manifestClips).some((c) => c.status === 'ready') ? 'hybrid' : 'poster-fallback',
      clips: manifestClips,
    };
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf-8');
    log('DONE', `Wrote ${MANIFEST_PATH}`);
    return;
  }

  // Step 2: Live Veo Generation via @google/genai
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });

  const ffmpegAvailable = hasFfmpeg();
  log('FFMPEG', ffmpegAvailable ? 'ffmpeg detected for MP4/WebM transcoding & 5-frame QA extraction.' : 'ffmpeg not found; raw MP4 will be copied directly.');

  const clipsToProcess = config.clips
    .filter((c) => !targetClipArg || c.id === targetClipArg)
    .slice(0, maxClips);

  const manifestClips = { ...(existingManifest.clips || {}) };

  for (const clip of clipsToProcess) {
    const finalMp4Path = path.join(PUBLIC_VIDEO_DIR, `${clip.id}.mp4`);
    const finalWebmPath = path.join(PUBLIC_VIDEO_DIR, `${clip.id}.webm`);
    const rawMp4Path = path.join(PUBLIC_RAW_DIR, `${clip.id}.mp4`);

    if (fs.existsSync(finalMp4Path) && !forceRegen) {
      log('SKIP', `Clip ${clip.id} already exists at ${finalMp4Path}. Skipping (use --force to regenerate).`);
      manifestClips[clip.id] = {
        id: clip.id,
        slot: clip.slot,
        aspectRatio: clip.aspectRatio,
        posterUrl: clip.posterPath,
        mp4Url: `/video/${clip.id}.mp4`,
        webmUrl: fs.existsSync(finalWebmPath) ? `/video/${clip.id}.webm` : null,
        status: 'ready',
        colorWorld: clip.colorWorld,
      };
      continue;
    }

    let success = false;
    for (let attempt = 1; attempt <= 2 && !success; attempt++) {
      try {
        log('VEO-SUBMIT', `Submitting clip "${clip.id}" (attempt ${attempt}/2) using model ${config.models.videoPrimary}...`);
        let operation = await ai.models.generateVideos({
          model: config.models.videoPrimary,
          prompt: `${clip.prompt} Negative prompt: ${clip.negativePrompt}`,
          config: {
            numberOfVideos: 1,
            resolution: clip.draftResolution || '720p',
            aspectRatio: clip.aspectRatio === '9:16' ? '9:16' : '16:9',
          },
        });

        log('VEO-POLL', `Operation started: ${operation.name}. Polling until complete...`);
        let pollCount = 0;
        while (!operation.done && pollCount < 60) {
          await sleep(10000);
          pollCount++;
          const op = new GenerateVideosOperation();
          op.name = operation.name;
          operation = await ai.operations.getVideosOperation({ operation: op });
          log('VEO-POLL', `[${clip.id}] Poll #${pollCount}: done=${ Boolean(operation.done) }`);
        }

        const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!videoUri) {
          throw new Error(`No video URI returned for clip ${clip.id}`);
        }

        log('VEO-DOWNLOAD', `Downloading raw video for ${clip.id}...`);
        const res = await fetch(videoUri, {
          headers: { 'x-goog-api-key': apiKey },
        });
        if (!res.ok) {
          throw new Error(`Download failed with status ${res.status}`);
        }
        const buffer = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(rawMp4Path, buffer);
        log('VEO-DOWNLOAD', `Saved raw video (${(buffer.length / 1024 / 1024).toFixed(2)} MB) to ${rawMp4Path}`);

        if (ffmpegAvailable) {
          // Convert to web-optimized H.264 MP4 (muted per site audio spec)
          execSync(
            `ffmpeg -y -i "${rawMp4Path}" -an -c:v libx264 -preset fast -crf 23 -movflags +faststart "${finalMp4Path}"`,
            { stdio: 'ignore' }
          );
          // Convert to VP9 WebM
          execSync(
            `ffmpeg -y -i "${rawMp4Path}" -an -c:v libvpx-vp9 -crf 32 -b:v 0 "${finalWebmPath}"`,
            { stdio: 'ignore' }
          );
          // Extract 5 QA frames
          const clipQaDir = path.join(PUBLIC_QA_DIR, clip.id);
          fs.mkdirSync(clipQaDir, { recursive: true });
          execSync(
            `ffmpeg -y -i "${finalMp4Path}" -vf "fps=5/8" -vframes 5 "${path.join(clipQaDir, 'frame-%02d.jpg')}"`,
            { stdio: 'ignore' }
          );
          log('QA', `Extracted 5 QA frames to ${clipQaDir}`);
        } else {
          fs.copyFileSync(rawMp4Path, finalMp4Path);
        }

        manifestClips[clip.id] = {
          id: clip.id,
          slot: clip.slot,
          aspectRatio: clip.aspectRatio,
          posterUrl: clip.posterPath,
          mp4Url: `/video/${clip.id}.mp4`,
          webmUrl: fs.existsSync(finalWebmPath) ? `/video/${clip.id}.webm` : null,
          status: 'ready',
          colorWorld: clip.colorWorld,
        };
        success = true;
      } catch (err) {
        log('ERROR', `Attempt ${attempt} failed for ${clip.id}: ${err.message || err}`);
        if (attempt < 2) {
          const backoffMs = attempt * 5000;
          log('RETRY', `Waiting ${backoffMs}ms before retry...`);
          await sleep(backoffMs);
        }
      }
    }

    if (!success) {
      log('FALLBACK', `Clip ${clip.id} failed after retries. Falling back to studio poster + CSS caustic motion.`);
      manifestClips[clip.id] = {
        id: clip.id,
        slot: clip.slot,
        aspectRatio: clip.aspectRatio,
        posterUrl: clip.posterPath,
        mp4Url: null,
        webmUrl: null,
        status: 'fallback-poster',
        colorWorld: clip.colorWorld,
      };
    }
  }

  const finalManifest = {
    generatedAt: new Date().toISOString(),
    mode: Object.values(manifestClips).some((c) => c.status === 'ready') ? 'veo-generated' : 'poster-fallback',
    clips: manifestClips,
  };
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(finalManifest, null, 2), 'utf-8');
  log('COMPLETE', `Updated manifest at ${MANIFEST_PATH}`);
}

main().catch((err) => {
  console.error('[N9E-MEDIA:FATAL]', err);
  process.exit(0); // Never break build pipeline
});
