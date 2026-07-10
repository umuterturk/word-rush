/**
 * Letter → color-slot map optimized for Turkish gameplay scanning.
 *
 * Rules:
 * 1. Every letter has its own slot (always a unique color).
 * 2. The 12 most frequent letters get maximally distinct “hero” hues.
 * 3. Mid-frequency letters get their own hues (still clearly different).
 * 4. Rare letters sit in small families that share a hue, with slight
 *    shade/tint differences so they stay distinguishable without noise.
 * 5. Confusable pairs (i/ı, o/ö, u/ü, c/ç, s/ş, g/ğ) never share a family.
 *
 * Slot index order = frequency rank in our Turkish word list.
 */

/** Turkish alphabet ordered by corpus frequency (most → least). */
export const TR_LETTERS_BY_FREQ = Array.from('aeiklrmtnısuozydüşbcçphgvföğj');

export const TILE_SLOT_COUNT = TR_LETTERS_BY_FREQ.length; // 29

export const TileSlot = {
  A: 0,
  E: 1,
  I_DOTTED: 2, // i
  K: 3,
  L: 4,
  M: 5,
  R: 6,
  T: 7,
  N: 8,
  I_DOTLESS: 9, // ı
  S: 10,
  U: 11,
  // Mid
  O: 12,
  Z: 13,
  Y: 14,
  D: 15,
  U_UMLAUT: 16, // ü
  S_CEDILLA: 17, // ş
  B: 18,
  // Rare family: affricates (slight variants of one hue)
  C: 19,
  C_CEDILLA: 20, // ç
  // Rare family: labials
  P: 21,
  F: 22,
  V: 23,
  // Rare family: velars
  H: 24,
  G: 25,
  G_BREVE: 26, // ğ
  // Rare family: rarest
  O_UMLAUT: 27, // ö
  J: 28,
} as const;

export type TileSlotId = (typeof TileSlot)[keyof typeof TileSlot];

const LETTER_SLOT: Record<string, TileSlotId> = {
  a: TileSlot.A,
  e: TileSlot.E,
  i: TileSlot.I_DOTTED,
  k: TileSlot.K,
  l: TileSlot.L,
  m: TileSlot.M,
  r: TileSlot.R,
  t: TileSlot.T,
  n: TileSlot.N,
  ı: TileSlot.I_DOTLESS,
  s: TileSlot.S,
  u: TileSlot.U,
  o: TileSlot.O,
  z: TileSlot.Z,
  y: TileSlot.Y,
  d: TileSlot.D,
  ü: TileSlot.U_UMLAUT,
  ş: TileSlot.S_CEDILLA,
  b: TileSlot.B,
  c: TileSlot.C,
  ç: TileSlot.C_CEDILLA,
  p: TileSlot.P,
  f: TileSlot.F,
  v: TileSlot.V,
  h: TileSlot.H,
  g: TileSlot.G,
  ğ: TileSlot.G_BREVE,
  ö: TileSlot.O_UMLAUT,
  j: TileSlot.J,
  // English leftovers → nearest Turkish slot
  q: TileSlot.K,
  w: TileSlot.V,
  x: TileSlot.Z,
};

/** Hero / mid / rare bands for palette authors + legend grouping. */
export const LETTER_COLOR_BANDS = {
  hero: TR_LETTERS_BY_FREQ.slice(0, 12), // a…u — fully distinct hues
  mid: TR_LETTERS_BY_FREQ.slice(12, 19), // o…b
  rareAffricate: ['c', 'ç'],
  rareLabial: ['p', 'f', 'v'],
  rareVelar: ['h', 'g', 'ğ'],
  rareRarest: ['ö', 'j'],
} as const;

/** One legend row per letter (unique color). */
export const TILE_SLOT_LEGEND: { slot: TileSlotId; label: string; letters: string }[] =
  TR_LETTERS_BY_FREQ.map((ch, slot) => ({
    slot: slot as TileSlotId,
    label: ch,
    letters: ch === 'i' ? 'İ' : ch === 'ı' ? 'I' : ch.toLocaleUpperCase('tr-TR'),
  }));

export function letterColorSlot(letter: string): TileSlotId {
  const ch = Array.from(letter)[0]?.toLocaleLowerCase('tr-TR') ?? '';
  return LETTER_SLOT[ch] ?? TileSlot.J;
}
