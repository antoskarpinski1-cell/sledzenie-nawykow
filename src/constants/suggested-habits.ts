import { Ionicons } from '@expo/vector-icons';

export type CountableConfig = { unit: string; defaultTarget: number; min: number; max: number };

export type HabitCategory = 'zdrowie' | 'ruch' | 'wellness' | 'rozwoj' | 'finanse' | 'produktywnosc';

export type SuggestedHabit = {
  icon: keyof typeof Ionicons.glyphMap;
  accent: string;
  name: string;
  category: HabitCategory;
  countable?: CountableConfig;
};

export const SUGGESTED_HABITS: SuggestedHabit[] = [
  { icon: 'water-outline', accent: '#3B82F6', name: 'Pij wodę', category: 'zdrowie', countable: { unit: 'szklanki', defaultTarget: 8, min: 1, max: 8 } },
  { icon: 'basketball-outline', accent: '#FF9F43', name: 'Sport', category: 'ruch' },
  { icon: 'book-outline', accent: '#6C5CE7', name: 'Czytanie', category: 'rozwoj' },
  { icon: 'flower-outline', accent: '#1DD3B0', name: 'Medytacja', category: 'wellness' },
  { icon: 'moon-outline', accent: '#5352ED', name: 'Wcześniej spać', category: 'wellness' },
  { icon: 'create-outline', accent: '#FFD93D', name: 'Dziennik', category: 'rozwoj' },
  { icon: 'nutrition-outline', accent: '#2ECC71', name: 'Zdrowe jedzenie', category: 'zdrowie', countable: { unit: 'posiłki', defaultTarget: 3, min: 1, max: 5 } },
  { icon: 'barbell-outline', accent: '#FF6B6B', name: 'Siłownia', category: 'ruch' },
  { icon: 'footsteps-outline', accent: '#00B8D9', name: 'Spacer', category: 'ruch' },
  { icon: 'phone-portrait-outline', accent: '#8395A7', name: 'Mniej ekranu', category: 'wellness' },
  { icon: 'heart-outline', accent: '#FF6B9D', name: 'Wdzięczność', category: 'wellness' },
  { icon: 'wallet-outline', accent: '#16A085', name: 'Oszczędzanie', category: 'finanse' },
  { icon: 'flag-outline', accent: '#FFA502', name: 'Plan dnia', category: 'produktywnosc' },
  { icon: 'sparkles-outline', accent: '#A29BFE', name: 'Sprzątanie', category: 'produktywnosc' },
];
