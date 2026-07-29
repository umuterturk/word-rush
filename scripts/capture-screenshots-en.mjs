/**
 * English Play Store screenshots — 4 phone shots, no text overlays.
 *
 * Usage:
 *   VITE_ENABLE_ENGLISH=true npm run dev -- --port 5174
 *   npm run screenshots:en
 *
 * Output: store-assets/screenshots-en/*.png (1080×1920, Play-safe 9:16)
 */
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RAW_DIR = path.join(ROOT, 'store-assets/screenshot-raw-en');
const OUT_DIR = path.join(ROOT, 'store-assets/screenshots-en');
const BASE =
  process.env.SCREENSHOT_BASE ?? 'http://localhost:5174/?fx=full&palette=candy';

const VIEWPORT = { width: 390, height: 844 };
const DEVICE_SCALE = 3;
const OUT_W = 1080;
const OUT_H = 1920;

/** Four shots for the English store listing (no overlays). */
const SHOTS = ['home', 'solo', 'timer', 'leaderboard'];

const BADGE_SEED = {
  fast_1: 4,
  fast_2: 2,
  double: 1,
  streak_2: 5,
  streak_3: 3,
  streak_4: 2,
  streak_5: 1,
  streak_6: 1,
  streak_7: 1,
  mp_debut: 1,
  mp_sparring: 1,
  mp_arena: 1,
  mp_gladiator: 0,
  mp_legend: 0,
  mp_champion: 1,
  mp_dominator: 1,
  solo_debut: 1,
  solo_grinder: 1,
};

async function seedStorage(page) {
  await page.addInitScript(
    ({ badges }) => {
      localStorage.setItem('word-rush:language', 'en');
      localStorage.setItem('word-rush:onboarding', JSON.stringify({ completed: true, skipped: true }));
      localStorage.setItem('word-rush:username', 'Alex');
      localStorage.setItem('word-rush:bestScore', '831');
      localStorage.setItem('word-rush:badgeStats', JSON.stringify(badges));
      localStorage.setItem(
        'word-rush:playerStats',
        JSON.stringify({
          soloGamesCompleted: 42,
          multiplayerGamesCompleted: 18,
          multiplayerWins: 11,
        }),
      );
      localStorage.removeItem('word-rush:activeSession');
      localStorage.removeItem('word-rush:reviewPrompt');
    },
    { badges: BADGE_SEED },
  );
}

async function settle(page, ms = 600) {
  await page.waitForTimeout(ms);
}

async function hideChrome(page) {
  await page.addStyleTag({
    content: `
      .install-banner, .in-app-browser-banner, .pwa-update-toast { display: none !important; }
      .home-hub__title, .home-letter-rain span { animation: none !important; }
      .target-word-letter--current { animation: none !important; }
      .grid-tile--hint { animation: none !important; }
    `,
  });
}

async function shot(page, name) {
  const file = path.join(RAW_DIR, `${name}.png`);
  await page.screenshot({ path: file, type: 'png' });
  console.log('raw', name);
  return file;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function selectTargetPrefix(page, count) {
  const banner = await page.locator('[data-tour="target-word"]').innerText();
  const cleaned = banner.replace(/FIND|BUL/i, '').replace(/[!！]/g, '').replace(/\s+/g, '');
  const letters = [...cleaned].slice(0, count);
  for (const letter of letters) {
    const tile = page
      .locator('.grid-tile')
      .filter({ hasText: new RegExp(`^${escapeRegExp(letter)}$`) })
      .first();
    await tile.click({ force: true });
    await settle(page, 180);
  }
}

async function startSolo(page) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-tour="play-solo"]', { timeout: 15000 });
  await hideChrome(page);
  await settle(page, 800);
  await page.locator('[data-tour="play-solo"]').click();
  await page.waitForSelector('[data-tour="letter-grid"]', { timeout: 15000 });
  await settle(page, 1200);
}

async function resizeForPlayStore(name) {
  const src = path.join(RAW_DIR, `${name}.png`);
  const dest = path.join(OUT_DIR, `${name}.png`);
  const meta = await sharp(src).metadata();
  const scale = OUT_W / meta.width;
  const scaledH = Math.round(meta.height * scale);
  let pipeline = sharp(src).resize(OUT_W, null);
  if (scaledH > OUT_H) {
    const top = Math.max(0, scaledH - OUT_H - 40);
    pipeline = pipeline.extract({ left: 0, top, width: OUT_W, height: OUT_H });
  } else {
    pipeline = pipeline.extend({
      top: 0,
      bottom: OUT_H - scaledH,
      background: { r: 11, g: 11, b: 24, alpha: 1 },
    });
  }
  await pipeline.png().toFile(dest);
  console.log('out', name, `${OUT_W}x${OUT_H}`);
}

async function launchBrowser() {
  const opts = { headless: true };
  try {
    return await chromium.launch({ ...opts, executablePath: '/opt/homebrew/bin/chromium' });
  } catch {
    return await chromium.launch(opts);
  }
}

async function main() {
  await mkdir(RAW_DIR, { recursive: true });
  await mkdir(OUT_DIR, { recursive: true });

  const browser = await launchBrowser();
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: DEVICE_SCALE,
    locale: 'en-US',
  });
  const page = await context.newPage();
  await seedStorage(page);

  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-tour="play-solo"], .home-hub', { timeout: 15000 });
  await hideChrome(page);
  await settle(page, 1200);
  await shot(page, 'home');

  await startSolo(page);
  await selectTargetPrefix(page, 2);
  await settle(page, 400);
  await shot(page, 'solo');

  await startSolo(page);
  await settle(page, 3500);
  await selectTargetPrefix(page, 3);
  await settle(page, 300);
  await shot(page, 'timer');

  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-tour="play-solo"]', { timeout: 15000 });
  await hideChrome(page);
  await settle(page, 800);
  await page.locator('.start-nav__item').nth(1).click();
  await settle(page, 600);
  await page.locator('.leaderboard-tab').filter({ hasText: /ALL TIME|ALL|TÜM/i }).click();
  await settle(page, 1200);
  await shot(page, 'leaderboard');

  await browser.close();

  for (const name of SHOTS) {
    await resizeForPlayStore(name);
  }

  console.log(`Done — ${OUT_DIR}/ (${SHOTS.length} PNGs, 1080×1920, no overlays)`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
