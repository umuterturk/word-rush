import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BASE = 'http://localhost:5173/?fx=full&palette=candy';

const VIEWPORT = { width: 412, height: 915 }; // Pixel 8 CSS size
const RAW_DIR = path.join(ROOT, 'store-assets/screenshot-body/raw-412x915');
const HIGHLIGHT_DIR = path.join(ROOT, 'store-assets/screenshot-body/highlighted-412x915');
const OVERLAY_DIR = path.join(ROOT, 'store-assets/screenshot-body/overlays-alpha');
const FONT_EXT = path.join(ROOT, 'node_modules/@fontsource/fredoka/files/fredoka-latin-ext-700-normal.woff2');
const FONT_LAT = path.join(ROOT, 'node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff2');

const SHOTS = {
  home: {
    label: 'ANA EKRAN',
    text: 'Türkçe kelime oyunu - hemen başla',
    highlights: [
      { x: 40, y: 515, w: 332, h: 58, title: 'Solo Başlat' },
      { x: 40, y: 586, w: 332, h: 58, title: 'Düello Başlat' },
    ],
  },
  solo: {
    label: 'SOLO',
    text: 'Harflere dokun, kelimeyi yaz',
    highlights: [
      { x: 63, y: 135, w: 286, h: 48, title: 'Hedef Kelime' },
      { x: 42, y: 192, w: 330, h: 476, title: 'Tahta' },
      { x: 42, y: 702, w: 330, h: 82, title: 'Aksiyonlar' },
    ],
  },
  timer: {
    label: 'HIZ',
    text: 'Hızlı ol, bonus puan kazan',
    highlights: [
      { x: 18, y: 214, w: 16, h: 430, title: 'Kelime Timeri' },
      { x: 63, y: 135, w: 286, h: 48, title: 'Hedef Kelime' },
      { x: 42, y: 702, w: 330, h: 82, title: 'Aksiyonlar' },
    ],
  },
  versus: {
    label: 'KARIŞTIR',
    text: 'Zar at, rakibin tahtasını karıştır',
    highlights: [
      { x: 35, y: 66, w: 342, h: 72, title: 'VS HUD' },
      { x: 42, y: 192, w: 330, h: 476, title: 'Tahta' },
      { x: 328, y: 708, w: 56, h: 56, title: 'Karıştır' },
    ],
  },
  leaderboard: {
    label: 'SIRALAMA',
    text: 'Günlük ve haftalık sıralama',
    highlights: [
      { x: 28, y: 200, w: 356, h: 58, title: 'Sekmeler' },
      { x: 28, y: 275, w: 356, h: 280, title: 'Skor Listesi' },
    ],
  },
  badges: {
    label: 'ROZETLER',
    text: 'Rozetleri topla, rekorunu kır',
    highlights: [
      { x: 28, y: 456, w: 356, h: 102, title: 'Rozet Şeridi' },
      { x: 40, y: 515, w: 332, h: 58, title: 'Solo Başlat' },
    ],
  },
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

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function settle(page, ms = 500) {
  await page.waitForTimeout(ms);
}

async function seedStorage(page) {
  await page.addInitScript(
    ({ badges }) => {
      localStorage.setItem('word-rush:onboarding', JSON.stringify({ completed: true, skipped: true }));
      localStorage.setItem('word-rush:username', 'Umut');
      localStorage.setItem('word-rush:bestScore', '1409');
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

async function hideChrome(page) {
  await page.addStyleTag({
    content: `
      .install-banner, .in-app-browser-banner, .pwa-update-toast { display: none !important; }
      .home-hub__title, .home-letter-rain span, .target-word-letter--current, .grid-tile--hint { animation: none !important; }
    `,
  });
}

async function screenshotBody(page, outPath) {
  await page.screenshot({ path: outPath, type: 'png' });
}

async function startSolo(page, queryExtra = '') {
  const url = queryExtra ? `${BASE}&${queryExtra}` : BASE;
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-tour="play-solo"]', { timeout: 15000 });
  await hideChrome(page);
  await settle(page, 700);
  await page.locator('[data-tour="play-solo"]').click();
  await page.waitForSelector('[data-tour="letter-grid"]', { timeout: 15000 });
  await settle(page, 1000);
}

async function selectTargetPrefix(page, count) {
  const banner = await page.locator('[data-tour="target-word"]').innerText();
  const cleaned = banner.replace(/BUL/i, '').replace(/[!！]/g, '').replace(/\s+/g, '');
  const letters = [...cleaned].slice(0, count);
  for (const letter of letters) {
    const tile = page.locator('.grid-tile').filter({ hasText: new RegExp(`^${escapeRegExp(letter)}$`) }).first();
    await tile.click({ force: true });
    await settle(page, 140);
  }
}

function highlightSvg(name, shot, fontFacesCss) {
  const lines = shot.highlights.map(
    h => `
      <rect x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}" rx="14" ry="14"
            fill="rgba(255, 201, 60, 0.14)" stroke="#ffc93c" stroke-width="3"/>
      <rect x="${h.x}" y="${Math.max(0, h.y - 26)}" width="${Math.min(180, h.w)}" height="22" rx="7" ry="7"
            fill="rgba(11, 11, 24, 0.82)" />
      <text x="${h.x + 8}" y="${Math.max(14, h.y - 11)}" fill="#ffd76c" font-size="12"
            font-family="Fredoka, Arial, sans-serif" font-weight="700">${h.title}</text>
    `,
  ).join('\n');

  return `<svg width="${VIEWPORT.width}" height="${VIEWPORT.height}" xmlns="http://www.w3.org/2000/svg">
    <style>${fontFacesCss}</style>
    <text x="16" y="28" fill="#b9d6ff" font-size="14" font-family="Fredoka, Arial, sans-serif" font-weight="700">${name.toUpperCase()} vurgulu</text>
    ${lines}
  </svg>`;
}

function overlaySvg(shot, fontFacesCss) {
  return `<svg width="980" height="280" xmlns="http://www.w3.org/2000/svg">
    <style>${fontFacesCss}</style>
    <rect x="0" y="0" width="980" height="280" fill="transparent"/>
    <rect x="24" y="24" width="932" height="232" rx="30" ry="30" fill="rgba(8, 8, 18, 0.84)" stroke="rgba(255, 201, 60, 0.32)" stroke-width="2"/>
    <text x="490" y="102" text-anchor="middle" fill="#ffc93c" font-size="56" font-family="Fredoka, Arial, sans-serif" font-weight="800">${shot.label}</text>
    <text x="490" y="176" text-anchor="middle" fill="#ffd86f" font-size="44" font-family="Fredoka, Arial, sans-serif" font-weight="700">${shot.text}</text>
  </svg>`;
}

async function buildOutputs() {
  const browser = await chromium.launch({ headless: true, executablePath: '/opt/homebrew/bin/chromium' });
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    locale: 'tr-TR',
  });
  const page = await context.newPage();
  await seedStorage(page);

  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.start-nav__item', { timeout: 15000 });
  await hideChrome(page);
  await settle(page, 900);
  await screenshotBody(page, path.join(RAW_DIR, 'body-home-412x915.png'));

  await page.locator('.start-nav__item').nth(1).click();
  await settle(page, 600);
  await page.locator('.leaderboard-tab').filter({ hasText: /TÜM|ALL/i }).click();
  await settle(page, 1200);
  await screenshotBody(page, path.join(RAW_DIR, 'body-leaderboard-412x915.png'));

  await page.locator('.start-nav__item').first().click();
  await settle(page, 700);
  await screenshotBody(page, path.join(RAW_DIR, 'body-badges-412x915.png'));

  await startSolo(page);
  await selectTargetPrefix(page, 2);
  await settle(page, 300);
  await screenshotBody(page, path.join(RAW_DIR, 'body-solo-412x915.png'));

  await startSolo(page);
  await settle(page, 3200);
  await selectTargetPrefix(page, 3);
  await settle(page, 220);
  await screenshotBody(page, path.join(RAW_DIR, 'body-timer-412x915.png'));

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
  await settle(page, 300);
  await screenshotBody(page, path.join(RAW_DIR, 'body-versus-412x915.png'));

  await browser.close();
}

async function buildHighlightedAndOverlays() {
  const fontExt = await readFile(FONT_EXT);
  const fontLat = await readFile(FONT_LAT);
  const extUri = `data:font/woff2;base64,${fontExt.toString('base64')}`;
  const latUri = `data:font/woff2;base64,${fontLat.toString('base64')}`;
  const fontFacesCss = [
    `@font-face{font-family:'Fredoka';src:url('${extUri}') format('woff2');font-weight:700;font-style:normal;}`,
    `@font-face{font-family:'Fredoka';src:url('${latUri}') format('woff2');font-weight:700;font-style:normal;}`,
  ].join('');

  const mapping = [
    ['home', 'body-home-412x915.png'],
    ['solo', 'body-solo-412x915.png'],
    ['timer', 'body-timer-412x915.png'],
    ['versus', 'body-versus-412x915.png'],
    ['leaderboard', 'body-leaderboard-412x915.png'],
    ['badges', 'body-badges-412x915.png'],
  ];

  for (const [key, file] of mapping) {
    const shot = SHOTS[key];
    const rawPath = path.join(RAW_DIR, file);
    const hiPath = path.join(HIGHLIGHT_DIR, `highlight-${key}-412x915.png`);
    const overlayPath = path.join(OVERLAY_DIR, `overlay-${key}-alpha.png`);

    await sharp(rawPath)
      .composite([{ input: Buffer.from(highlightSvg(key, shot, fontFacesCss)) }])
      .png()
      .toFile(hiPath);

    await sharp(Buffer.from(overlaySvg(shot, fontFacesCss))).png().toFile(overlayPath);
  }
}

async function main() {
  await mkdir(RAW_DIR, { recursive: true });
  await mkdir(HIGHLIGHT_DIR, { recursive: true });
  await mkdir(OVERLAY_DIR, { recursive: true });

  await buildOutputs();
  await buildHighlightedAndOverlays();

  const readme = [
    '# Screenshot Body Set (Pixel 8)',
    '',
    '- Raw body captures: store-assets/screenshot-body/raw-412x915',
    '- Highlighted captures: store-assets/screenshot-body/highlighted-412x915',
    '- Overlay stickers (alpha PNG): store-assets/screenshot-body/overlays-alpha',
    '',
    'All files are generated from scripts/capture-screenshots-body.mjs.',
  ].join('\n');
  await writeFile(path.join(ROOT, 'store-assets/screenshot-body/README.md'), readme, 'utf8');

  console.log('Generated body screenshots + highlight + alpha overlays');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
