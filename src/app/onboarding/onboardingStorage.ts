const STORAGE_KEY = 'word-rush:onboarding';

export interface OnboardingState {
  completed: boolean;
  skipped: boolean;
  lastStepId?: string;
}

const DEFAULT_STATE: OnboardingState = {
  completed: false,
  skipped: false,
};

export function loadOnboardingState(): OnboardingState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<OnboardingState>;
    return {
      completed: parsed.completed ?? false,
      skipped: parsed.skipped ?? false,
      lastStepId: parsed.lastStepId,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveOnboardingState(state: OnboardingState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function resetOnboardingState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
