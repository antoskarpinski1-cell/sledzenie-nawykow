import { Ionicons } from '@expo/vector-icons';

import { SUGGESTED_HABITS } from '@/constants/suggested-habits';

const EXTRA_ICONS: (keyof typeof Ionicons.glyphMap)[] = [
  'star-outline',
  'bulb-outline',
  'musical-notes-outline',
  'paw-outline',
  'bicycle-outline',
  'cafe-outline',
  'brush-outline',
  'game-controller-outline',
  'medkit-outline',
  'school-outline',
  'sunny-outline',
  'timer-outline',
  'leaf-outline',
  'gift-outline',
];

export const ICON_PALETTE: (keyof typeof Ionicons.glyphMap)[] = Array.from(
  new Set([...SUGGESTED_HABITS.map((habit) => habit.icon), ...EXTRA_ICONS]),
);
