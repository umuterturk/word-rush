import { useCallback, useEffect, useRef, useState } from 'react';
import type { OnboardingScreen } from './onboardingSteps';
import { ONBOARDING_STEPS, HOME_STEPS, GAME_STEPS } from './onboardingSteps';
import {
  loadOnboardingState,
  resetOnboardingState,
  saveOnboardingState,
} from './onboardingStorage';

export interface OnboardingAPI {
  /** Whether onboarding is currently active (not completed or skipped). */
  active: boolean;
  /** Index into the currently-visible step list for this screen. */
  stepIndex: number;
  /** Total steps visible on the current screen. */
  totalSteps: number;
  /** The current step id (for data-tour targeting & analytics). */
  currentStepId: string | null;
  /** Advance to the next step; completes onboarding when all steps done. */
  next: (trackEvent: (event: string, params?: Record<string, string>) => void) => void;
  /** Skip (and complete) the onboarding immediately. */
  skip: (trackEvent: (event: string, params?: Record<string, string>) => void) => void;
  /** Called by App.tsx when the screen changes (home ↔ game). */
  setScreen: (screen: OnboardingScreen) => void;
  /** Restart the walkthrough (called from Settings → Replay tutorial). */
  replay: () => void;
}

/**
 * Manages the onboarding walkthrough state machine.
 * The walkthrough is split into home steps and game steps.
 * Game steps become available only once the player enters a game.
 */
export function useOnboarding(): OnboardingAPI {
  const [active, setActive] = useState(false);
  const [screen, setScreenState] = useState<OnboardingScreen>('home');
  const [homeStepIdx, setHomeStepIdx] = useState(0);
  const [gameStepIdx, setGameStepIdx] = useState(0);
  const [gameStepsSeen, setGameStepsSeen] = useState(false);
  const initialisedRef = useRef(false);

  useEffect(() => {
    if (initialisedRef.current) return;
    initialisedRef.current = true;
    const state = loadOnboardingState();
    if (!state.completed && !state.skipped) {
      setActive(true);
    }
  }, []);

  const currentSteps = screen === 'home' ? HOME_STEPS : GAME_STEPS;
  const stepIndex = screen === 'home' ? homeStepIdx : gameStepIdx;
  const currentStep = currentSteps[stepIndex] ?? null;

  const complete = useCallback(
    (reason: 'completed' | 'skipped', trackEvent: (event: string, params?: Record<string, string>) => void) => {
      saveOnboardingState({ completed: true, skipped: reason === 'skipped' });
      setActive(false);
      trackEvent(reason === 'skipped' ? 'tutorial_skipped' : 'tutorial_completed');
    },
    [],
  );

  const next = useCallback(
    (trackEvent: (event: string, params?: Record<string, string>) => void) => {
      if (!active) return;

      const currentStepId = currentStep?.id ?? null;
      trackEvent('tutorial_step_viewed', currentStepId ? { step: currentStepId } : {});

      if (screen === 'home') {
        const nextIdx = homeStepIdx + 1;
        if (nextIdx >= HOME_STEPS.length) {
          // Home steps done; wait for game screen to continue
          setHomeStepIdx(HOME_STEPS.length);
          if (!gameStepsSeen) {
            // Keep active so game steps show when game starts
          } else {
            complete('completed', trackEvent);
          }
        } else {
          setHomeStepIdx(nextIdx);
        }
      } else {
        const nextIdx = gameStepIdx + 1;
        if (nextIdx >= GAME_STEPS.length) {
          complete('completed', trackEvent);
        } else {
          setGameStepIdx(nextIdx);
        }
      }
    },
    [active, currentStep, screen, homeStepIdx, gameStepIdx, gameStepsSeen, complete],
  );

  const skip = useCallback(
    (trackEvent: (event: string, params?: Record<string, string>) => void) => {
      if (!active) return;
      complete('skipped', trackEvent);
    },
    [active, complete],
  );

  const setScreen = useCallback(
    (newScreen: OnboardingScreen) => {
      if (!active) return;
      setScreenState(newScreen);
      if (newScreen === 'game' && !gameStepsSeen) {
        setGameStepsSeen(true);
        setGameStepIdx(0);
      }
    },
    [active, gameStepsSeen],
  );

  const replay = useCallback(() => {
    resetOnboardingState();
    setHomeStepIdx(0);
    setGameStepIdx(0);
    setGameStepsSeen(false);
    setScreenState('home');
    setActive(true);
  }, []);

  // Determine whether the current screen has a pending step to show
  const homeStepsDone = homeStepIdx >= HOME_STEPS.length;
  const isShowingGameSteps = screen === 'game' && gameStepsSeen;
  const hasVisibleStep = active && (
    (screen === 'home' && !homeStepsDone) ||
    (isShowingGameSteps && gameStepIdx < GAME_STEPS.length)
  );

  // Total steps shown per phase (for progress indicator)
  const totalSteps = screen === 'home' ? HOME_STEPS.length : GAME_STEPS.length;

  return {
    active: hasVisibleStep,
    stepIndex,
    totalSteps,
    currentStepId: hasVisibleStep ? (currentStep?.id ?? null) : null,
    next,
    skip,
    setScreen,
    replay,
  };
}

export { ONBOARDING_STEPS };
