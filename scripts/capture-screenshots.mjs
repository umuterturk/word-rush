/**
 * Capture fresh Play Store screenshots from the live candy / full-FX UI,
 * then compose marketing overlays with Fredoka.
 *
 * Usage: npm run screenshots
 * Requires: npm run dev (http://localhost:5173)
 */
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RAW_DIR = path.join(ROOT, 'store-assets/screenshot-raw');
const OUT_DIR = path.join(ROOT, 'public/screenshots');
const BASE = 'http://localhost:5173/?fx=full&palette=candy';
const FONT_EXT = path.join(ROOT, 'node_modules/@fontsource/fredoka/files/fredoka-latin-ext-700-normal.woff2');
const FONT_LAT = path.join(ROOT, 'node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff2');

const VIEWPORT = { width: 390, height: 844 };
const DEVICE_SCALE = 3;
const OUT_W = 1080;
const OUT_H = 1920;

const OVERLAYS = {
  home: { label: 'ANA EKRAN', text: 'Türkçe kelime oyunu — hemen başla' },
  solo: { label: 'SOLO', text: 'Harflere dokun, kelimeyi yaz' },
  timer: { label: 'HIZ', text: 'Hızlı ol, bonus puan kazan' },
  versus: { label: 'KARIŞTIR', text: 'Zar at, rakibin tahtasını karıştır' },
  leaderboard: { label: 'SIRALAMA', text: 'Günlük ve haftalık sıralama' },
  badges: { label: 'ROZETLER', text: 'Rozetleri topla, rekorunu kır' },
};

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
      localStorage.setItem('word-rush:onboarding', JSON.stringify({ completed: true, skipped: true }));
      localStorage.setItem('word-rush:username', 'Umut');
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
  const cleaned = banner.replace(/BUL/i, '').replace(/[!！]/g, '').replace(/\s+/g, '');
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

async function startSolo(page, queryExtra = '') {
  const url = queryExtra ? `${BASE}&${queryExtra}` : BASE;
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-tour="play-solo"]', { timeout: 15000 });
  await hideChrome(page);
  await settle(page, 800);
  await page.locator('[data-tour="play-solo"]').click();
  await page.waitForSelector('[data-tour="letter-grid"]', { timeout: 15000 });
  await settle(page, 1200);
}

async function composeAll() {
  const fontExt = await readFile(FONT_EXT);
  const fontLat = await readFile(FONT_LAT);
  const fontUri = buf => `data:font/woff2;base64,${buf.toString('base64')}`;

  const browser = await chromium.launch({
    headless: true,
    executablePath: '/opt/homebrew/bin/chromium',
  });
  const page = await browser.newPage({ viewport: { width: OUT_W, height: OUT_H } });

  for (const [name, meta] of Object.entries(OVERLAYS)) {
    const metaImg = await sharp(path.join(RAW_DIR, `${name}.png`)).metadata();
    const scale = OUT_W / metaImg.width;
    const scaledH = Math.round(metaImg.height * scale);
    let pipeline = sharp(path.join(RAW_DIR, `${name}.png`)).resize(OUT_W, null);
    if (scaledH > OUT_H) {
      // Keep bottom HUD in frame (crop excess from the top).
      const top = Math.max(0, scaledH - OUT_H - 40);
      pipeline = pipeline.extract({ left: 0, top, width: OUT_W, height: OUT_H });
    } else {
      pipeline = pipeline.extend({
        top: 0,
        bottom: OUT_H - scaledH,
        background: { r: 11, g: 11, b: 24, alpha: 1 },
      });
    }
    const rawBuf = await pipeline.png().toBuffer();
    const imgUri = `data:image/png;base64,${rawBuf.toString('base64')}`;
    await page.setContent(
      `<!doctype html><html><head><style>
@font-face{font-family:'Fredoka';src:url('${fontUri(fontExt)}') format('woff2');font-weight:700}
@font-face{font-family:'Fredoka';src:url('${fontUri(fontLat)}') format('woff2');font-weight:700}
*{margin:0;box-sizing:border-box}
body{width:${OUT_W}px;height:${OUT_H}px;overflow:hidden;background:#0b0b18}
.bg{position:absolute;inset:0;background:url('${imgUri}') center top/cover no-repeat}
.copy{position:absolute;left:40px;right:40px;top:46%;transform:translateY(-50%);
  text-align:center;font-family:Fredoka,sans-serif;
  padding:34px 32px 38px;border-radius:32px;
  background:rgba(8,8,18,.90);
  box-shadow:0 16px 48px rgba(0,0,0,.55), inset 0 0 0 1px rgba(255,201,60,.2)}
.label,.text{font-family:Fredoka,sans-serif;font-weight:700;color:#ffc93c;
  text-shadow:0 3px 16px rgba(0,0,0,.7), 0 0 24px rgba(255,201,60,.35)}
.label{font-size:48px;letter-spacing:.16em;margin-bottom:16px}
.text{font-size:68px;line-height:1.2}
</style></head><body>
<div class="bg"></div>
<div class="copy"><div class="label">${meta.label}</div><div class="text">${meta.text}</div></div>
</body></html>`,
      { waitUntil: 'load' },
    );
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await settle(page, 80);
    await page.screenshot({ path: path.join(OUT_DIR, `${name}.png`), type: 'png' });
    console.log('out', name);
  }

  await browser.close();
}

async function main() {
  await mkdir(RAW_DIR, { recursive: true });
  await mkdir(OUT_DIR, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    executablePath: '/opt/homebrew/bin/chromium',
  });
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: DEVICE_SCALE,
    locale: 'tr-TR',
  });
  const page = await context.newPage();
  await seedStorage(page);

  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-tour="play-solo"], .home-hub', { timeout: 15000 });
  await hideChrome(page);
  await settle(page, 1200);
  await shot(page, 'home');

  await page.locator('.start-nav__item').nth(1).click();
  await settle(page, 600);
  await page.locator('.leaderboard-tab').filter({ hasText: /TÜM|ALL/i }).click();
  await settle(page, 1200);
  await shot(page, 'leaderboard');

  await page.locator('.start-nav__item').first().click();
  await settle(page, 900);
  await shot(page, 'badges');

  await startSolo(page);
  await selectTargetPrefix(page, 2);
  await settle(page, 400);
  await shot(page, 'solo');

  await startSolo(page);
  await settle(page, 3500);
  await selectTargetPrefix(page, 3);
  await settle(page, 300);
  await shot(page, 'timer');

  await startSolo(page, 'shot=vs');
  await page.addStyleTag({
    content: `
      .shuffle-btn{
        outline: 3px solid #c77dff !important;
        outline-offset: 4px !important;
        box-shadow: 0 0 0 6px rgba(199,125,255,.35), 0 0 28px rgba(199,125,255,.55) !important;
        transform: scale(1.12) !important;
        z-index: 5 !important;
      }
    `,
  });
  await selectTargetPrefix(page, 3);
  await page.evaluate(() => {
    const score = document.querySelector('.vs-card--you .vs-card-score');
    if (score) score.textContent = '81';
    const you = document.querySelector('.vs-card--you');
    you?.classList.add('vs-card--leading');
    you?.classList.remove('vs-card--behind');
    if (you && !you.querySelector('.vs-lead-badge')) {
      const badge = document.createElement('span');
      badge.className = 'vs-lead-badge';
      badge.textContent = 'KAZANIYOR';
      you.appendChild(badge);
    }
    const opp = document.querySelector('.vs-card--opp');
    opp?.classList.add('vs-card--behind');
    opp?.classList.remove('vs-card--leading');
    opp?.querySelector('.vs-lead-badge')?.remove();
  });
  await settle(page, 300);
  await shot(page, 'versus');

  await browser.close();
  await composeAll();
  console.log('Done — screenshots in public/screenshots/');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
