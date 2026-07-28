# YazYaz Play Store Screenshot Spec

This document defines the target screenshot set for the Play Store listing and provides a repeatable capture process for future updates.

---

## Required screenshot set (6 mandatory + 2 optional)

| # | Filename | Screen to capture | Text overlay (TR) | Text overlay (EN) |
|---|---|---|---|---|
| 1 | `home.png` | Home hub (play buttons visible, best score shown) | **Türkçe kelime oyunu — hemen başla** | *Turkish word game — start now* |
| 2 | `solo.png` | Solo gameplay mid-round (letters on grid, target word visible) | **Harflere dokun, kelimeyi yaz** | *Tap letters, spell the word* |
| 3 | `timer.png` | In-game with 2× bonus active or speed badge popping | **Hızlı ol, bonus puan kazan** | *Go fast, earn bonus points* |
| 4 | `versus.png` | 1v1 game screen with shuffle button highlighted | **Zar at, rakibin tahtasını karıştır** | *Roll the die, shuffle their board* |
| 5 | `leaderboard.png` | Leaderboard page (today's top scores) | **Günlük ve haftalık sıralama** | *Daily and weekly rankings* |
| 6 | `badges.png` | Profile / badge collection (several badges earned) | **Rozetleri topla, rekorunu kır** | *Collect badges, break records* |
| 7 *(optional)* | `friends.png` | Friends page with challenge buttons | **Arkadaşlarına meydan oku** | *Challenge your friends* |
| 8 *(optional)* | `victory.png` | Solo victory popup with score and confetti | **Rekor kır, kutlamayı yaşa** | *Set records, celebrate the win* |

---

## Technical specifications

| Property | Value |
|---|---|
| Format | PNG |
| Resolution | 1080 × 1920 px (9:16) or 945 × 2048 px (current ratio) |
| Colour depth | 24-bit RGB |
| Safe zone | Keep text overlays inside top 15% + bottom 15% margins |
| Max file size | 8 MB per screenshot (Play Store limit) |
| Minimum count | 2 phone screenshots required; 4–8 recommended |

---

## Brand colours (from `public/landing.html`)

| Token | Hex | Use |
|---|---|---|
| `--yellow` | `#ffc93c` | Primary accent, CTA text |
| `--orange` | `#ff9f43` | Gradient end, warm accent |
| `--teal` | `#4fd1c5` | Speed / fast badges |
| `--purple` | `#a06bff` | Title / prestige elements |
| `--bg` | `#0b0b18` | Background fill |
| `--text` | `#f5f5fa` | Body text on dark |

---

## Text overlay design guidelines

1. **Position**: Bottom-aligned overlays (bottom ~18% of canvas) — game UI lives in the centre.
2. **Font**: **Fredoka Bold** for both label and headline. Label ~48 px, headline ~68 px at 1080 width.
3. **Contrast**: Both lines `#ffc93c` on a dark rounded text card (`rgba(8,8,18,.90)`). No full-width bottom shade.
4. **Clearance**: Center the card around mid-screen (`top: 46%`) so the action HUD stays fully visible underneath.
5. **Crop**: Prefer keeping the bottom HUD in frame when scaling to 1080×1920 (crop excess from the top).
6. **No clutter**: Maximum 1 headline line per screenshot (+ small label above).
7. **Consistency**: Same card style across all shots.

Capture with **full FX** (`?fx=full`) and **candy palette** (`?palette=candy`). Never use `?fx=minimal`.

---

## Capture process

### Preferred — automated (`npm run screenshots`)

1. Run `npm run dev`.
2. In another terminal: `npm run screenshots`.
3. Script opens Playwright at 390×844 @3x with `?fx=full&palette=candy`, skips onboarding, stages home / solo / timer / versus / leaderboard / badges, and writes:
   - Raw captures → `store-assets/screenshot-raw/`
   - Final PNGs with Fredoka overlays → `public/screenshots/`

Versus staging uses `?shot=vs` (solo board + VS chrome) for a reliable marketing frame.

---

## Repo storage

Place final PNGs in `public/screenshots/` using the filenames from the table above.

After replacing files, update these two references:
- `public/landing.html` — `<img src="/screenshots/...">` tags in the screenshots gallery section
- `src/app/pwaManifest.ts` — `screenshots` array (PWA install UI in Chrome)

---

## Play Console upload

1. Go to Play Console → App → Store presence → Store listing → Phone screenshots
2. Delete existing 3 screenshots
3. Drag-and-drop all new PNGs (Play Console accepts up to 8 phone screenshots)
4. Verify preview in landscape and portrait
5. Save draft → Submit for review

---

## Current screenshot status

| File | Status | Notes |
|---|---|---|
| `public/screenshots/home.png` | Refreshed — candy UI + Fredoka | Current HomeHub |
| `public/screenshots/solo.png` | Refreshed — full FX tiles | Mid-word selection |
| `public/screenshots/timer.png` | Refreshed — full FX | Word timer mid-fill |
| `public/screenshots/versus.png` | Refreshed — `?shot=vs` | VS chrome + candy board |
| `public/screenshots/leaderboard.png` | Refreshed | Leaderboard tab |
| `public/screenshots/badges.png` | Refreshed | Home trophy strip |

Raw pre-overlay captures live in `store-assets/screenshot-raw/`. Re-run with `npm run screenshots`.
