/**
 * Detects low-power / old phones so we can strip cosmetic FX without
 * changing gameplay (taps, timers, scoring, board logic stay intact).
 *
 * Cached for the page lifetime — hardware doesn't change mid-match.
 *
 * Manual override: `?fx=minimal` or `?fx=full` (reload after changing).
 */

export type FxTier = 'full' | 'minimal';

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

/** URL override for manual QA — takes precedence over hardware heuristics. */
function readFxUrlOverride(): FxTier | null {
  if (typeof window === 'undefined') return null;
  const fx = new URLSearchParams(window.location.search).get('fx')?.trim().toLowerCase();
  if (fx === 'minimal') return 'minimal';
  if (fx === 'full') return 'full';
  return null;
}

function detectFxTier(): FxTier {
  const urlOverride = readFxUrlOverride();
  if (urlOverride) return urlOverride;

  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'full';
  }

  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return 'minimal';
    }
  } catch {
    // matchMedia can throw in odd WebViews — ignore.
  }

  const nav = navigator as NavigatorWithMemory;
  if (nav.connection?.saveData) return 'minimal';

  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory; // Chrome/Android only; undefined elsewhere
  // Old phones: few cores and/or ≤2 GB RAM. Missing deviceMemory is treated
  // as unknown (not low-end) so desktop Safari isn't forced into minimal.
  if (cores <= 4 && memory !== undefined && memory <= 2) return 'minimal';
  if (memory !== undefined && memory <= 1) return 'minimal';
  if (cores <= 2) return 'minimal';

  return 'full';
}

let cachedTier: FxTier | null = null;

export function getFxTier(): FxTier {
  if (cachedTier === null) cachedTier = detectFxTier();
  return cachedTier;
}

export function isMinimalFx(): boolean {
  return getFxTier() === 'minimal';
}

/**
 * Confetti / firework budgets by tier.
 * Kept deliberately small — each piece is a DOM node with CSS animation,
 * and WebViews choke on the old 80+18 counts even on flagship phones.
 */
export function victoryFxBudget(epic: boolean): { confetti: number; fireworks: number } {
  if (isMinimalFx()) {
    return { confetti: epic ? 8 : 5, fireworks: 0 };
  }
  return { confetti: epic ? 22 : 14, fireworks: epic ? 4 : 0 };
}
