export const ONBOARDING_COMPLETE_KEY = 'onboardingComplete';
export const PENDING_HABITS_KEY = 'pendingHabitSelection';

export type PendingHabitSelection = {
  name: string;
  targetPerDay?: number;
  unit?: string;
}[];
