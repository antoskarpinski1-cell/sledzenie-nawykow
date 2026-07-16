// Same accent colors already used across SUGGESTED_HABITS, so custom habits
// created in the Add Habit screen stay visually consistent with the suggested set.
export const ACCENT_SWATCHES = [
  '#3B82F6',
  '#FF9F43',
  '#6C5CE7',
  '#1DD3B0',
  '#5352ED',
  '#FFD93D',
  '#2ECC71',
  '#FF6B6B',
  '#00B8D9',
  '#8395A7',
  '#FF6B9D',
  '#16A085',
  '#FFA502',
  '#A29BFE',
] as const;

// Shared "in progress" gradient for every ProgressRing in the app (onboarding
// selection ring, home day-ring, per-habit ring) — GOLD is reserved separately
// for the "fully complete" state everywhere these rings appear.
export const RING_GRADIENT = ['#6C5CE7', '#4ECDC4'] as const;
export const GOLD = '#FFD54A';
