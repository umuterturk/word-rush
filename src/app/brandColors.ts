/**
 * Shared YazYaz / Word Rush brand colors.
 * Home hub, app icon, and in-game tiles should all pull from here.
 */

/** Deep indigo stage — home + game board. */
export const BRAND_BG = '#0b0b18';
export const BRAND_BG_MID = '#1a1a40';
export const BRAND_BG_DEEP = '#060610';

/** Primary gold accent (title, CTAs, score chip). */
export const BRAND_GOLD = '#ffd54f';
export const BRAND_GOLD_DEEP = '#ffb300';
export const BRAND_GOLD_DEEPER = '#ff8f00';

/**
 * Core letter / tile hues used on the home letter rain and app icon.
 * Order is the visual brand set, not frequency.
 */
export const BRAND_LETTER_COLORS = [
  '#ffd54f', // gold
  '#4fc3f7', // sky
  '#81c784', // green
  '#ce93d8', // lavender
  '#ff8a65', // coral
  '#fff176', // light yellow
] as const;

export const BRAND_LETTER_SHADES = [
  '#ffb300',
  '#0288d1',
  '#43a047',
  '#ab47bc',
  '#e06a45',
  '#ffd54f',
] as const;
