export type ChallengeTier = 'common' | 'rare' | 'legendary';

export const TIER_STYLE: Record<ChallengeTier, { label: string; borderColor: string; glow: boolean }> = {
  common: { label: 'Zwykłe', borderColor: '#8395A7', glow: false },
  rare: { label: 'Rzadkie', borderColor: '#3B82F6', glow: true },
  legendary: { label: 'Legendarne', borderColor: '#FFD54A', glow: true },
};

export const HABIT_CHALLENGE_MILESTONES: { days: number; tier: ChallengeTier }[] = [
  { days: 3, tier: 'common' },
  { days: 7, tier: 'rare' },
  { days: 30, tier: 'legendary' },
];
