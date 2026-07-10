/**
 * Distinct full-theme palettes (tiles + board chrome), dark and light.
 *
 * Default `arcade` matches the home hub / app icon brand
 * (indigo stage + gold / sky / green / lavender / coral tiles).
 *
 * Tile colors: 29 unique slots (one per Turkish letter), ordered by frequency.
 * Try via URL: `?palette=arcade|felt|ocean|ember|ink|candy|paper|meadow|sky|sand`
 */

import {
  BRAND_BG,
  BRAND_GOLD,
  BRAND_LETTER_COLORS,
  BRAND_LETTER_SHADES,
} from './brandColors';
import { TILE_SLOT_COUNT } from './letterColorMap';

export type PaletteId =
  | 'arcade'
  | 'felt'
  | 'ocean'
  | 'ember'
  | 'ink'
  | 'candy'
  | 'paper'
  | 'meadow'
  | 'sky'
  | 'sand';

export interface TileSlotColors {
  c1: string;
  c2: string;
}

export interface TilePalette {
  id: PaletteId;
  label: string;
  light: boolean;
  bg: string;
  bgGlow: string;
  bgGlow2: string;
  arena: string;
  arenaBorder: string;
  letter: string;
  panel: string;
  panelBorder: string;
  text: string;
  textMuted: string;
  accent: string;
  banner: string;
  bannerBorder: string;
  btn: string;
  btnText: string;
  btnDanger: string;
  timerTrack: string;
  timerFill: string;
  /** Exactly 29 slots — see letterColorMap.ts (frequency order). */
  tileSlots: TileSlotColors[];
  swatches: string[];
}

type Pair = [string, string];

interface FreqSlotInput {
  /** a e i k l m r t n ı s u */
  heroes: Pair[];
  /** o z y d ü ş b */
  mids: Pair[];
  /** c, ç — same family, slight variants */
  affricate: Pair[];
  /** p, f, v */
  labial: Pair[];
  /** h, g, ğ */
  velar: Pair[];
  /** ö, j */
  rarest: Pair[];
}

function buildFreqSlots(input: FreqSlotInput): TileSlotColors[] {
  const pairs = [
    ...input.heroes,
    ...input.mids,
    ...input.affricate,
    ...input.labial,
    ...input.velar,
    ...input.rarest,
  ];
  if (pairs.length !== TILE_SLOT_COUNT) {
    throw new Error(`Expected ${TILE_SLOT_COUNT} tile slots, got ${pairs.length}`);
  }
  if (input.heroes.length !== 12 || input.mids.length !== 7) {
    throw new Error('heroes must be 12 and mids must be 7');
  }
  if (
    input.affricate.length !== 2
    || input.labial.length !== 3
    || input.velar.length !== 3
    || input.rarest.length !== 2
  ) {
    throw new Error('rare families must be 2 + 3 + 3 + 2');
  }
  return pairs.map(([c1, c2]) => ({ c1, c2 }));
}

export const TILE_PALETTES: Record<PaletteId, TilePalette> = {
  arcade: {
    id: 'arcade',
    label: 'Arcade',
    light: false,
    bg: BRAND_BG,
    bgGlow: 'rgba(79, 195, 247, 0.12)',
    bgGlow2: 'rgba(255, 213, 79, 0.08)',
    arena: 'rgba(12, 12, 32, 0.55)',
    arenaBorder: 'rgba(255, 255, 255, 0.06)',
    letter: '#1a1030',
    panel: 'rgba(16, 16, 40, 0.92)',
    panelBorder: 'rgba(255, 255, 255, 0.10)',
    text: '#ffffff',
    textMuted: 'rgba(180, 180, 210, 0.55)',
    accent: BRAND_GOLD,
    banner: 'rgba(18, 18, 44, 0.95)',
    bannerBorder: 'rgba(255, 213, 79, 0.18)',
    btn: 'rgba(36, 36, 72, 0.95)',
    btnText: '#ffffff',
    btnDanger: '#ef5350',
    timerTrack: 'rgba(255, 255, 255, 0.08)',
    timerFill: BRAND_GOLD,
    tileSlots: buildFreqSlots({
      heroes: [
        [BRAND_LETTER_COLORS[4], BRAND_LETTER_SHADES[4]],
        [BRAND_LETTER_COLORS[2], BRAND_LETTER_SHADES[2]],
        [BRAND_LETTER_COLORS[1], BRAND_LETTER_SHADES[1]],
        [BRAND_LETTER_COLORS[0], BRAND_LETTER_SHADES[0]],
        ['#66bb6a', '#43a047'],
        [BRAND_LETTER_COLORS[5], BRAND_LETTER_SHADES[5]],
        ['#ff7043', '#e64a19'],
        ['#29b6f6', '#0288d1'],
        [BRAND_LETTER_COLORS[3], BRAND_LETTER_SHADES[3]],
        ['#ffb300', '#ff8f00'],
        ['#ffa726', '#fb8c00'],
        ['#26c6da', '#00acc1'],
      ],
      mids: [
        ['#ff9800', '#f57c00'],
        ['#aed581', '#7cb342'],
        ['#f48fb1', '#ec407a'],
        ['#4db6ac', '#00897b'],
        ['#80deea', '#26c6da'],
        ['#e040fb', '#aa00ff'],
        ['#ffab91', '#ff8a65'],
      ],
      affricate: [
        ['#ef9a9a', '#e57373'],
        ['#f48fb1', '#f06292'],
      ],
      labial: [
        ['#bcaaa4', '#a1887f'],
        ['#d7ccc8', '#bcaaa4'],
        ['#a1887f', '#8d6e63'],
      ],
      velar: [
        ['#90a4ae', '#78909c'],
        ['#80cbc4', '#4db6ac'],
        ['#b2dfdb', '#80cbc4'],
      ],
      rarest: [
        ['#ba68c8', '#9c27b0'],
        ['#ce93d8', '#ab47bc'],
      ],
    }),
    swatches: [BRAND_BG, BRAND_GOLD, BRAND_LETTER_COLORS[1], BRAND_LETTER_COLORS[2], BRAND_LETTER_COLORS[4]],
  },

  felt: {
    id: 'felt',
    label: 'Felt',
    light: false,
    bg: '#0c1a12',
    bgGlow: 'rgba(46, 125, 70, 0.22)',
    bgGlow2: 'rgba(120, 72, 24, 0.12)',
    arena: 'rgba(8, 28, 16, 0.72)',
    arenaBorder: 'rgba(180, 140, 70, 0.18)',
    letter: '#2a1c10',
    panel: 'rgba(18, 40, 26, 0.92)',
    panelBorder: 'rgba(200, 160, 80, 0.22)',
    text: '#f2ead8',
    textMuted: 'rgba(210, 190, 150, 0.55)',
    accent: '#d4a84b',
    banner: 'rgba(22, 48, 30, 0.95)',
    bannerBorder: 'rgba(200, 160, 80, 0.28)',
    btn: 'rgba(40, 70, 48, 0.95)',
    btnText: '#f2ead8',
    btnDanger: '#a04840',
    timerTrack: 'rgba(255, 255, 255, 0.08)',
    timerFill: '#d4a84b',
    tileSlots: buildFreqSlots({
      // a e i k l m r t n ı s u — spread around the wheel
      heroes: [
        ['#c45c48', '#a04434'], // a coral
        ['#5ab890', '#3a9870'], // e mint
        ['#4a9ec8', '#2a7ea8'], // i sky (far from ı)
        ['#d4a84b', '#b08830'], // k gold
        ['#6a9e6a', '#4a7e4a'], // l green
        ['#c4a878', '#a88858'], // m wood
        ['#a06848', '#804828'], // r brown
        ['#4a7a9e', '#2a5a7e'], // t steel
        ['#8a78c0', '#6a58a0'], // n violet
        ['#e0c878', '#c0a858'], // ı cream (far from i)
        ['#d4923c', '#b07428'], // s orange
        ['#3a88b8', '#1a68a0'], // u blue
      ],
      // o z y d ü ş b
      mids: [
        ['#e09050', '#c07030'], // o amber
        ['#7a9e8a', '#5a7e6a'], // z sage
        ['#c888a0', '#a86880'], // y mauve
        ['#6890b0', '#487090'], // d slate-blue
        ['#70a8c8', '#5088a8'], // ü light blue
        ['#d078a0', '#b05880'], // ş rose
        ['#b08060', '#906040'], // b tan
      ],
      // c / ç — rose-magenta family, ç pinker
      affricate: [
        ['#c07088', '#a05068'], // c
        ['#d888a0', '#b86880'], // ç
      ],
      // p / f / v — taupe family
      labial: [
        ['#a88870', '#886850'], // p
        ['#b89880', '#987860'], // f lighter
        ['#987860', '#785840'], // v darker
      ],
      // h / g / ğ — teal-gray family, ğ softest
      velar: [
        ['#6a8890', '#4a6870'], // h
        ['#5a9e8a', '#3a7e6a'], // g
        ['#88b8a8', '#689888'], // ğ
      ],
      // ö / j — plum family
      rarest: [
        ['#9a70a8', '#7a5088'], // ö
        ['#b090b8', '#907098'], // j lighter
      ],
    }),
    swatches: ['#0c1a12', '#d4a84b', '#c45c48', '#4a9ec8', '#5ab890'],
  },

  ocean: {
    id: 'ocean',
    label: 'Ocean',
    light: false,
    bg: '#071820',
    bgGlow: 'rgba(40, 160, 180, 0.16)',
    bgGlow2: 'rgba(20, 80, 140, 0.14)',
    arena: 'rgba(6, 28, 36, 0.7)',
    arenaBorder: 'rgba(100, 200, 210, 0.14)',
    letter: '#0e2430',
    panel: 'rgba(10, 36, 46, 0.92)',
    panelBorder: 'rgba(80, 180, 190, 0.22)',
    text: '#e6f6f8',
    textMuted: 'rgba(160, 200, 210, 0.55)',
    accent: '#3ec4d4',
    banner: 'rgba(12, 40, 50, 0.95)',
    bannerBorder: 'rgba(80, 180, 190, 0.28)',
    btn: 'rgba(20, 56, 68, 0.95)',
    btnText: '#e6f6f8',
    btnDanger: '#c05060',
    timerTrack: 'rgba(255, 255, 255, 0.08)',
    timerFill: '#3ec4d4',
    tileSlots: buildFreqSlots({
      heroes: [
        ['#e89070', '#c87050'], // a
        ['#58c4a0', '#38a480'], // e
        ['#4eb8c8', '#2e98a8'], // i
        ['#e8c070', '#c8a050'], // k
        ['#70d0c0', '#50b0a0'], // l
        ['#f0e0c0', '#d0c0a0'], // m
        ['#d08060', '#b06040'], // r
        ['#3a88b8', '#1a68a0'], // t
        ['#7a88d0', '#5a68b0'], // n
        ['#f0d090', '#d0b070'], // ı
        ['#e8a060', '#c88040'], // s
        ['#5a9eb8', '#3a7e98'], // u
      ],
      mids: [
        ['#f0a060', '#d08040'], // o
        ['#88d0c0', '#68b0a0'], // z
        ['#d090b0', '#b07090'], // y
        ['#70a8c8', '#5088a8'], // d
        ['#90c0d0', '#70a0b0'], // ü
        ['#e070a0', '#c05080'], // ş
        ['#c89870', '#a87850'], // b
      ],
      affricate: [
        ['#d08098', '#b06078'], // c
        ['#e098b0', '#c07890'], // ç
      ],
      labial: [
        ['#b09078', '#907058'], // p
        ['#c0a088', '#a08068'], // f
        ['#a08068', '#806048'], // v
      ],
      velar: [
        ['#6898a8', '#487888'], // h
        ['#58b0a0', '#389080'], // g
        ['#88d0c0', '#68b0a0'], // ğ
      ],
      rarest: [
        ['#8a78c0', '#6a58a0'], // ö
        ['#a898d0', '#8878b0'], // j
      ],
    }),
    swatches: ['#071820', '#3ec4d4', '#e89070', '#4eb8c8', '#58c4a0'],
  },

  ember: {
    id: 'ember',
    label: 'Ember',
    light: false,
    bg: '#1a100e',
    bgGlow: 'rgba(220, 100, 40, 0.14)',
    bgGlow2: 'rgba(120, 40, 20, 0.16)',
    arena: 'rgba(36, 18, 14, 0.72)',
    arenaBorder: 'rgba(220, 120, 60, 0.16)',
    letter: '#2a1410',
    panel: 'rgba(42, 22, 18, 0.94)',
    panelBorder: 'rgba(220, 120, 60, 0.24)',
    text: '#f8ebe0',
    textMuted: 'rgba(210, 170, 140, 0.55)',
    accent: '#e87840',
    banner: 'rgba(48, 24, 18, 0.96)',
    bannerBorder: 'rgba(220, 120, 60, 0.3)',
    btn: 'rgba(64, 32, 24, 0.95)',
    btnText: '#f8ebe0',
    btnDanger: '#c03830',
    timerTrack: 'rgba(255, 255, 255, 0.08)',
    timerFill: '#e87840',
    tileSlots: buildFreqSlots({
      heroes: [
        ['#e85848', '#c83828'], // a
        ['#e8c060', '#c8a040'], // e (warm yellow — still distinct)
        ['#d06090', '#b04070'], // i magenta (far from ı)
        ['#e8a040', '#c88028'], // k
        ['#e09060', '#c07040'], // l
        ['#e0a878', '#c08858'], // m
        ['#c07050', '#a05030'], // r
        ['#b06048', '#904030'], // t
        ['#c070c0', '#a050a0'], // n plum
        ['#e8c878', '#c8a858'], // ı cream
        ['#e88840', '#c86828'], // s
        ['#b070a8', '#905088'], // u
      ],
      mids: [
        ['#e87840', '#c85820'], // o
        ['#d09870', '#b07850'], // z
        ['#e090a0', '#c07080'], // y
        ['#a85840', '#883820'], // d
        ['#d080b0', '#b06090'], // ü
        ['#e06888', '#c04868'], // ş
        ['#d08060', '#b06040'], // b
      ],
      affricate: [
        ['#c86878', '#a84858'], // c
        ['#e08898', '#c06878'], // ç
      ],
      labial: [
        ['#b88870', '#986850'], // p
        ['#c89880', '#a87860'], // f
        ['#a87860', '#885840'], // v
      ],
      velar: [
        ['#987060', '#785040'], // h
        ['#a88068', '#886048'], // g
        ['#c0a088', '#a08068'], // ğ
      ],
      rarest: [
        ['#a060a0', '#804080'], // ö
        ['#c080c0', '#a060a0'], // j
      ],
    }),
    swatches: ['#1a100e', '#e87840', '#e85848', '#e8c060', '#d06090'],
  },

  ink: {
    id: 'ink',
    label: 'Ink',
    light: false,
    bg: '#0e0f12',
    bgGlow: 'rgba(140, 150, 170, 0.08)',
    bgGlow2: 'rgba(60, 70, 90, 0.12)',
    arena: 'rgba(18, 20, 26, 0.75)',
    arenaBorder: 'rgba(255, 255, 255, 0.06)',
    letter: '#1a1c22',
    panel: 'rgba(22, 24, 30, 0.94)',
    panelBorder: 'rgba(255, 255, 255, 0.1)',
    text: '#eef0f4',
    textMuted: 'rgba(170, 176, 190, 0.55)',
    accent: '#c8a45a',
    banner: 'rgba(26, 28, 34, 0.96)',
    bannerBorder: 'rgba(255, 255, 255, 0.12)',
    btn: 'rgba(36, 38, 46, 0.95)',
    btnText: '#eef0f4',
    btnDanger: '#a05050',
    timerTrack: 'rgba(255, 255, 255, 0.08)',
    timerFill: '#c8a45a',
    tileSlots: buildFreqSlots({
      heroes: [
        ['#d0a070', '#b08050'], // a
        ['#90a0b0', '#708090'], // e
        ['#88b0c8', '#6890a8'], // i
        ['#c8a45a', '#a8843a'], // k
        ['#a8b0bc', '#8890a0'], // l
        ['#e0d8c8', '#c0b8a8'], // m
        ['#b09070', '#907050'], // r
        ['#6a7280', '#4a5260'], // t
        ['#a090c0', '#8070a0'], // n
        ['#d0b070', '#b09050'], // ı
        ['#c89860', '#a87840'], // s
        ['#7090b8', '#507098'], // u
      ],
      mids: [
        ['#c8a070', '#a88050'], // o
        ['#8a929e', '#6a727e'], // z
        ['#c090a8', '#a07088'], // y
        ['#5a6270', '#3a4250'], // d
        ['#98b0c0', '#7890a0'], // ü
        ['#b898a8', '#987888'], // ş
        ['#a88870', '#886850'], // b
      ],
      affricate: [
        ['#a87888', '#885868'], // c
        ['#c098a8', '#a07888'], // ç
      ],
      labial: [
        ['#908070', '#706050'], // p
        ['#a09080', '#807060'], // f
        ['#807060', '#605040'], // v
      ],
      velar: [
        ['#708088', '#506068'], // h
        ['#789890', '#587870'], // g
        ['#98b0a8', '#789088'], // ğ
      ],
      rarest: [
        ['#8878a0', '#685880'], // ö
        ['#a898b8', '#887898'], // j
      ],
    }),
    swatches: ['#0e0f12', '#c8a45a', '#d0b070', '#88b0c8', '#8a929e'],
  },

  candy: {
    id: 'candy',
    label: 'Candy',
    light: false,
    bg: '#0b0b18',
    bgGlow: 'rgba(79, 195, 247, 0.10)',
    bgGlow2: 'rgba(186, 104, 200, 0.08)',
    arena: 'rgba(6, 6, 16, 0.5)',
    arenaBorder: 'rgba(255, 255, 255, 0.05)',
    letter: '#1a1030',
    panel: 'rgba(16, 16, 36, 0.92)',
    panelBorder: 'rgba(255, 255, 255, 0.1)',
    text: '#ffffff',
    textMuted: 'rgba(180, 180, 210, 0.5)',
    accent: '#ffd54f',
    banner: 'rgba(18, 18, 40, 0.95)',
    bannerBorder: 'rgba(255, 255, 255, 0.12)',
    btn: 'rgba(40, 40, 70, 0.95)',
    btnText: '#ffffff',
    btnDanger: '#ef5350',
    timerTrack: 'rgba(255, 255, 255, 0.08)',
    timerFill: '#ff6b6b',
    tileSlots: buildFreqSlots({
      heroes: [
        ['#ff6b6b', '#ff3b3b'], // a
        ['#7cff6b', '#3de050'], // e
        ['#5ad1ff', '#1eb8f5'], // i
        ['#ffd54f', '#ffb300'], // k
        ['#81c784', '#4caf50'], // l
        ['#ffe566', '#ffd000'], // m
        ['#ff8a65', '#e06a45'], // r
        ['#64b5f6', '#1e88e5'], // t
        ['#c77dff', '#a855f7'], // n
        ['#ffb347', '#ff8f1f'], // ı
        ['#ff8f40', '#e07020'], // s
        ['#4fc3f7', '#0288d1'], // u
      ],
      mids: [
        ['#ff9800', '#f57c00'], // o
        ['#aed581', '#7cb342'], // z
        ['#f48fb1', '#ec407a'], // y
        ['#4db6ac', '#00897b'], // d
        ['#80deea', '#26c6da'], // ü
        ['#ff6ec7', '#ff3db0'], // ş
        ['#ffab91', '#ff8a65'], // b
      ],
      affricate: [
        ['#e57373', '#ef5350'], // c
        ['#f06292', '#ec407a'], // ç
      ],
      labial: [
        ['#bcaaa4', '#a1887f'], // p
        ['#d7ccc8', '#bcaaa4'], // f
        ['#a1887f', '#8d6e63'], // v
      ],
      velar: [
        ['#90a4ae', '#78909c'], // h
        ['#80cbc4', '#4db6ac'], // g
        ['#b2dfdb', '#80cbc4'], // ğ
      ],
      rarest: [
        ['#ba68c8', '#9c27b0'], // ö
        ['#ce93d8', '#ab47bc'], // j
      ],
    }),
    swatches: ['#0b0b18', '#ff6b6b', '#5ad1ff', '#3dffa8', '#c77dff'],
  },

  paper: {
    id: 'paper',
    label: 'Paper',
    light: true,
    bg: '#f4f6f8',
    bgGlow: 'rgba(100, 140, 180, 0.10)',
    bgGlow2: 'rgba(180, 160, 120, 0.08)',
    arena: 'rgba(255, 255, 255, 0.92)',
    arenaBorder: 'rgba(30, 40, 60, 0.10)',
    letter: '#1a2433',
    panel: 'rgba(255, 255, 255, 0.92)',
    panelBorder: 'rgba(30, 40, 60, 0.12)',
    text: '#1a2433',
    textMuted: 'rgba(40, 50, 70, 0.45)',
    accent: '#2f6fed',
    banner: 'rgba(255, 255, 255, 0.96)',
    bannerBorder: 'rgba(30, 40, 60, 0.12)',
    btn: 'rgba(240, 243, 247, 0.98)',
    btnText: '#1a2433',
    btnDanger: '#c04444',
    timerTrack: 'rgba(30, 40, 60, 0.08)',
    timerFill: '#2f6fed',
    tileSlots: buildFreqSlots({
      heroes: [
        ['#e07070', '#c85858'], // a
        ['#5ab890', '#3a9870'], // e
        ['#5a9ec8', '#3a7ea8'], // i
        ['#e0a050', '#c88838'], // k
        ['#68a868', '#488848'], // l
        ['#e0c860', '#c8a848'], // m
        ['#c08060', '#a06040'], // r
        ['#6a8ab0', '#4a6a90'], // t
        ['#8a78c0', '#6a58a0'], // n
        ['#e0c890', '#c8a870'], // ı
        ['#e08840', '#c87030'], // s
        ['#4a88c8', '#2a68a8'], // u
      ],
      mids: [
        ['#e09850', '#c07830'], // o
        ['#7aaa8a', '#5a8a6a'], // z
        ['#c888a0', '#a86880'], // y
        ['#6a9ab8', '#4a7a98'], // d
        ['#70b0d0', '#5090b0'], // ü
        ['#d078a0', '#b05880'], // ş
        ['#d0a888', '#b08868'], // b
      ],
      affricate: [
        ['#c87890', '#a85870'], // c
        ['#e098b0', '#c07890'], // ç
      ],
      labial: [
        ['#b09880', '#907860'], // p
        ['#c0a890', '#a08870'], // f
        ['#a08870', '#806850'], // v
      ],
      velar: [
        ['#7a98a0', '#5a7880'], // h
        ['#68b098', '#489078'], // g
        ['#90c8b8', '#70a898'], // ğ
      ],
      rarest: [
        ['#9878b8', '#785898'], // ö
        ['#b098d0', '#9078b0'], // j
      ],
    }),
    swatches: ['#f4f6f8', '#2f6fed', '#e07070', '#5a9ec8', '#5ab890'],
  },

  meadow: {
    id: 'meadow',
    label: 'Meadow',
    light: true,
    bg: '#e8f0e4',
    bgGlow: 'rgba(80, 140, 90, 0.14)',
    bgGlow2: 'rgba(180, 140, 60, 0.10)',
    arena: 'rgba(255, 255, 255, 0.72)',
    arenaBorder: 'rgba(60, 100, 60, 0.14)',
    letter: '#1e2a18',
    panel: 'rgba(250, 252, 246, 0.94)',
    panelBorder: 'rgba(60, 100, 60, 0.16)',
    text: '#1e2a18',
    textMuted: 'rgba(40, 70, 40, 0.48)',
    accent: '#3d8b4f',
    banner: 'rgba(250, 252, 246, 0.96)',
    bannerBorder: 'rgba(60, 100, 60, 0.18)',
    btn: 'rgba(232, 240, 228, 0.98)',
    btnText: '#1e2a18',
    btnDanger: '#b04840',
    timerTrack: 'rgba(40, 70, 40, 0.10)',
    timerFill: '#3d8b4f',
    tileSlots: buildFreqSlots({
      heroes: [
        ['#d06050', '#b04838'], // a
        ['#5a9e68', '#3a7e48'], // e
        ['#4a8ab0', '#2a6a90'], // i
        ['#d0a040', '#b08028'], // k
        ['#7a9e6a', '#5a7e4a'], // l
        ['#d0b858', '#b09840'], // m
        ['#a06848', '#804828'], // r
        ['#4a7a9e', '#2a5a7e'], // t
        ['#8870b0', '#685090'], // n
        ['#d0c070', '#b0a050'], // ı
        ['#d09040', '#b07828'], // s
        ['#3a88a8', '#1a6888'], // u
      ],
      mids: [
        ['#d09838', '#b07820'], // o
        ['#8a9e6a', '#6a7e4a'], // z
        ['#b08098', '#906078'], // y
        ['#5a8aa0', '#3a6a80'], // d
        ['#68a8c0', '#4888a0'], // ü
        ['#c07090', '#a05070'], // ş
        ['#c4a878', '#a88858'], // b
      ],
      affricate: [
        ['#c07088', '#a05068'], // c
        ['#d890a8', '#b87088'], // ç
      ],
      labial: [
        ['#b09070', '#907050'], // p
        ['#c0a080', '#a08060'], // f
        ['#a08060', '#806040'], // v
      ],
      velar: [
        ['#6a9080', '#4a7060'], // h
        ['#70b090', '#509070'], // g
        ['#98c8b0', '#78a890'], // ğ
      ],
      rarest: [
        ['#9070a8', '#705088'], // ö
        ['#b098c0', '#9078a0'], // j
      ],
    }),
    swatches: ['#e8f0e4', '#3d8b4f', '#d06050', '#5a9e68', '#c4a878'],
  },

  sky: {
    id: 'sky',
    label: 'Sky',
    light: true,
    bg: '#e6f3f8',
    bgGlow: 'rgba(60, 160, 200, 0.14)',
    bgGlow2: 'rgba(255, 180, 120, 0.10)',
    arena: 'rgba(255, 255, 255, 0.78)',
    arenaBorder: 'rgba(40, 100, 130, 0.12)',
    letter: '#0e2430',
    panel: 'rgba(250, 253, 255, 0.94)',
    panelBorder: 'rgba(40, 100, 130, 0.14)',
    text: '#0e2430',
    textMuted: 'rgba(30, 70, 90, 0.48)',
    accent: '#1a8fb0',
    banner: 'rgba(250, 253, 255, 0.96)',
    bannerBorder: 'rgba(40, 100, 130, 0.16)',
    btn: 'rgba(230, 243, 248, 0.98)',
    btnText: '#0e2430',
    btnDanger: '#c05060',
    timerTrack: 'rgba(30, 70, 90, 0.10)',
    timerFill: '#1a8fb0',
    tileSlots: buildFreqSlots({
      heroes: [
        ['#e87858', '#c85838'], // a
        ['#4cbc98', '#309c78'], // e
        ['#4eb0c4', '#2e90a4'], // i
        ['#e8b050', '#c89038'], // k
        ['#68c8b8', '#48a898'], // l
        ['#f0d890', '#d0b870'], // m
        ['#d08860', '#b06840'], // r
        ['#3a88b8', '#1a68a0'], // t
        ['#8080d0', '#6060b0'], // n
        ['#e8c870', '#c8a850'], // ı
        ['#e89840', '#c87828'], // s
        ['#5a9eb0', '#3a7e90'], // u
      ],
      mids: [
        ['#e8a048', '#c88028'], // o
        ['#88c8b8', '#68a898'], // z
        ['#d090b8', '#b07098'], // y
        ['#4a88b0', '#2a6890'], // d
        ['#70a8c8', '#5088a8'], // ü
        ['#e070a8', '#c05088'], // ş
        ['#c89870', '#a87850'], // b
      ],
      affricate: [
        ['#d08098', '#b06078'], // c
        ['#e8a0b8', '#c88098'], // ç
      ],
      labial: [
        ['#b09880', '#907860'], // p
        ['#c0a890', '#a08870'], // f
        ['#a08870', '#806850'], // v
      ],
      velar: [
        ['#7898a8', '#587888'], // h
        ['#58b0a0', '#389080'], // g
        ['#90d0c0', '#70b0a0'], // ğ
      ],
      rarest: [
        ['#8878c0', '#6858a0'], // ö
        ['#a898d8', '#8878b8'], // j
      ],
    }),
    swatches: ['#e6f3f8', '#1a8fb0', '#e87858', '#4eb0c4', '#4cbc98'],
  },

  sand: {
    id: 'sand',
    label: 'Sand',
    light: true,
    bg: '#f3ebe2',
    bgGlow: 'rgba(220, 140, 80, 0.12)',
    bgGlow2: 'rgba(180, 100, 60, 0.08)',
    arena: 'rgba(255, 252, 248, 0.85)',
    arenaBorder: 'rgba(120, 80, 50, 0.12)',
    letter: '#2a1810',
    panel: 'rgba(255, 250, 245, 0.94)',
    panelBorder: 'rgba(120, 80, 50, 0.14)',
    text: '#2a1810',
    textMuted: 'rgba(90, 60, 40, 0.48)',
    accent: '#c86830',
    banner: 'rgba(255, 250, 245, 0.96)',
    bannerBorder: 'rgba(120, 80, 50, 0.16)',
    btn: 'rgba(243, 235, 226, 0.98)',
    btnText: '#2a1810',
    btnDanger: '#b03830',
    timerTrack: 'rgba(90, 60, 40, 0.10)',
    timerFill: '#c86830',
    tileSlots: buildFreqSlots({
      heroes: [
        ['#e05040', '#c03828'], // a
        ['#d07068', '#b05048'], // e
        ['#c06090', '#a04070'], // i
        ['#e0a040', '#c08028'], // k
        ['#e0b050', '#c09038'], // l
        ['#e0c878', '#c0a858'], // m
        ['#c07050', '#a05030'], // r
        ['#a85840', '#883820'], // t
        ['#b070b0', '#905090'], // n
        ['#e0c060', '#c0a040'], // ı
        ['#e08038', '#c06828'], // s
        ['#a070a0', '#805080'], // u
      ],
      mids: [
        ['#e87840', '#c85820'], // o
        ['#d09870', '#b07850'], // z
        ['#e090a0', '#c07080'], // y
        ['#b06850', '#904838'], // d
        ['#d080b0', '#b06090'], // ü
        ['#e06888', '#c04868'], // ş
        ['#d08860', '#b06840'], // b
      ],
      affricate: [
        ['#c87080', '#a85060'], // c
        ['#e090a0', '#c07080'], // ç
      ],
      labial: [
        ['#b09070', '#907050'], // p
        ['#c0a080', '#a08060'], // f
        ['#a08060', '#806040'], // v
      ],
      velar: [
        ['#987868', '#785848'], // h
        ['#a88870', '#886850'], // g
        ['#c0a890', '#a08870'], // ğ
      ],
      rarest: [
        ['#a060a0', '#804080'], // ö
        ['#c080c0', '#a060a0'], // j
      ],
    }),
    swatches: ['#f3ebe2', '#c86830', '#e05040', '#e0b050', '#d08860'],
  },
};

export const DEFAULT_PALETTE_ID: PaletteId = 'arcade';

export const PALETTE_IDS = Object.keys(TILE_PALETTES) as PaletteId[];

export function isPaletteId(value: string | null | undefined): value is PaletteId {
  return !!value && value in TILE_PALETTES;
}

export function readPaletteFromUrl(): PaletteId | null {
  if (typeof window === 'undefined') return null;
  const raw = new URLSearchParams(window.location.search).get('palette')?.trim().toLowerCase();
  return isPaletteId(raw) ? raw : null;
}

export function getPalette(id: PaletteId = DEFAULT_PALETTE_ID): TilePalette {
  return TILE_PALETTES[id] ?? TILE_PALETTES[DEFAULT_PALETTE_ID];
}

export function writePaletteToUrl(id: PaletteId): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (id === DEFAULT_PALETTE_ID) {
    url.searchParams.delete('palette');
  } else {
    url.searchParams.set('palette', id);
  }
  window.history.replaceState(null, '', url.toString());
}

export function paletteCssVars(palette: TilePalette): Record<string, string> {
  return {
    '--game-bg': palette.bg,
    '--game-bg-glow': palette.bgGlow,
    '--game-bg-glow-2': palette.bgGlow2,
    '--game-arena': palette.arena,
    '--game-arena-border': palette.arenaBorder,
    '--tile-letter': palette.letter,
    '--ui-panel': palette.panel,
    '--ui-panel-border': palette.panelBorder,
    '--ui-text': palette.text,
    '--ui-text-muted': palette.textMuted,
    '--ui-accent': palette.accent,
    '--ui-banner': palette.banner,
    '--ui-banner-border': palette.bannerBorder,
    '--ui-btn': palette.btn,
    '--ui-btn-text': palette.btnText,
    '--ui-btn-danger': palette.btnDanger,
    '--ui-timer-track': palette.timerTrack,
    '--ui-timer-fill': palette.timerFill,
  };
}
