import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'word-rush:reviewPrompt';
const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;
const MAX_DISMISS_COUNT = 3;
/** Trigger after this many solo games if no personal best yet. */
const GAMES_TRIGGER = 5;

interface ReviewPromptState {
  lastShownAt: number;
  dismissCount: number;
}

function load(): ReviewPromptState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { lastShownAt: 0, dismissCount: 0 };
    const parsed = JSON.parse(raw) as Partial<ReviewPromptState>;
    return {
      lastShownAt: parsed.lastShownAt ?? 0,
      dismissCount: parsed.dismissCount ?? 0,
    };
  } catch {
    return { lastShownAt: 0, dismissCount: 0 };
  }
}

function save(state: ReviewPromptState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

interface Options {
  /** Number of completed solo games so far (from lifetimeStats). */
  soloGamesCompleted: number;
  /** Whether the user just set a new personal best this session. */
  newPersonalBest: boolean;
  /** Whether the game just ended (transition to 'ended' triggers check). */
  matchJustEnded: boolean;
}

/**
 * Returns whether to show the review prompt and a dismiss callback.
 * Shows once after a "positive moment": new personal best or 5th solo game.
 * Frequency-capped to once per 90 days, max 3 lifetime dismissals.
 */
export function useReviewPrompt({ soloGamesCompleted, newPersonalBest, matchJustEnded }: Options) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!matchJustEnded) return;

    const state = load();
    if (state.dismissCount >= MAX_DISMISS_COUNT) return;
    if (state.lastShownAt > 0 && Date.now() - state.lastShownAt < NINETY_DAYS_MS) return;

    const isPositiveMoment = newPersonalBest || soloGamesCompleted === GAMES_TRIGGER;
    if (!isPositiveMoment) return;

    setShow(true);
  }, [matchJustEnded, newPersonalBest, soloGamesCompleted]);

  const dismiss = useCallback(() => {
    const state = load();
    save({ lastShownAt: Date.now(), dismissCount: state.dismissCount + 1 });
    setShow(false);
  }, []);

  return { showReviewPrompt: show, dismissReviewPrompt: dismiss };
}
