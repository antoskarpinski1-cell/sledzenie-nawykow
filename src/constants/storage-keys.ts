import type { Ionicons } from '@expo/vector-icons';

export const ONBOARDING_COMPLETE_KEY = 'onboardingComplete';
export const PENDING_HABITS_KEY = 'pendingHabitSelection';
export const DAILY_CHALLENGE_CLAIMS_KEY = 'dailyChallengeClaims';
export const MONTHLY_CHALLENGE_CLAIMS_KEY = 'monthlyChallengeClaims';

export type PendingHabitSelection = {
  name: string;
  targetPerDay?: number;
  unit?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  accent?: string;
}[];

/** Date (YYYY-MM-DD) -> id of the daily challenge claimed that day. */
export type DailyChallengeClaims = Record<string, string>;

/** Month (YYYY-MM) -> id of the monthly challenge claimed that month. */
export type MonthlyChallengeClaims = Record<string, string>;
