export type OnboardingScreen = 'home' | 'game';

export interface OnboardingStep {
  id: string;
  screen: OnboardingScreen;
  /** CSS selector for the element to highlight. Null = center-screen card. */
  targetSelector: string | null;
  /** Key in Translations for the step title. */
  titleKey: string;
  /** Key in Translations for the step body text. */
  bodyKey: string;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'play-solo',
    screen: 'home',
    targetSelector: '[data-tour="play-solo"]',
    titleKey: 'onboardingStep1Title',
    bodyKey: 'onboardingStep1Body',
  },
  {
    id: 'profile-chip',
    screen: 'home',
    targetSelector: '[data-tour="profile-chip"]',
    titleKey: 'onboardingStep2Title',
    bodyKey: 'onboardingStep2Body',
  },
  {
    id: 'target-word',
    screen: 'game',
    targetSelector: '[data-tour="target-word"]',
    titleKey: 'onboardingStep3Title',
    bodyKey: 'onboardingStep3Body',
  },
  {
    id: 'letter-grid',
    screen: 'game',
    targetSelector: '[data-tour="letter-grid"]',
    titleKey: 'onboardingStep4Title',
    bodyKey: 'onboardingStep4Body',
  },
  {
    id: 'word-timer',
    screen: 'game',
    targetSelector: '[data-tour="word-timer"]',
    titleKey: 'onboardingStep5Title',
    bodyKey: 'onboardingStep5Body',
  },
  {
    id: 'skip-button',
    screen: 'game',
    targetSelector: '[data-tour="skip-button"]',
    titleKey: 'onboardingStep6Title',
    bodyKey: 'onboardingStep6Body',
  },
];

export const HOME_STEPS = ONBOARDING_STEPS.filter(s => s.screen === 'home');
export const GAME_STEPS = ONBOARDING_STEPS.filter(s => s.screen === 'game');
