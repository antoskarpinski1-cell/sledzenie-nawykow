import { Ionicons } from '@expo/vector-icons';

import { SUGGESTED_HABITS } from '@/constants/suggested-habits';
import { getStreak, type Habit } from '@/hooks/use-habits';

export type BadgeContext = {
  monthlyChampion: boolean;
};

export type SpecialBadge = {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  isUnlocked: (habits: Habit[], context: BadgeContext) => boolean;
};

function countPerfectDays(habits: Habit[]) {
  if (habits.length === 0) return 0;
  const [first, ...rest] = habits;
  return first.completedDates.filter((date) => rest.every((habit) => habit.completedDates.includes(date))).length;
}

function totalCompletions(habits: Habit[]) {
  return habits.reduce((sum, habit) => sum + habit.completedDates.length, 0);
}

function distinctCategoryCount(habits: Habit[]) {
  const categories = new Set(
    habits
      .map((habit) => SUGGESTED_HABITS.find((s) => s.name.trim().toLowerCase() === habit.name.trim().toLowerCase())?.category)
      .filter((category): category is NonNullable<typeof category> => Boolean(category)),
  );
  return categories.size;
}

export const SPECIAL_BADGES: SpecialBadge[] = [
  {
    id: 'first-habit',
    title: 'Pierwszy krok',
    description: 'Dodaj swój pierwszy nawyk.',
    icon: 'flag-outline',
    isUnlocked: (habits) => habits.length >= 1,
  },
  {
    id: 'collector',
    title: 'Kolekcjoner',
    description: 'Śledź jednocześnie 8 nawyków.',
    icon: 'apps-outline',
    isUnlocked: (habits) => habits.length >= 8,
  },
  {
    id: 'week-streak',
    title: 'Tydzień mistrza',
    description: 'Zdobądź 7-dniową serię w dowolnym nawyku.',
    icon: 'ribbon-outline',
    isUnlocked: (habits) => habits.some((h) => getStreak(h.completedDates) >= 7),
  },
  {
    id: 'month-streak',
    title: 'Miesiąc konsekwencji',
    description: 'Zdobądź 30-dniową serię w dowolnym nawyku.',
    icon: 'medal-outline',
    isUnlocked: (habits) => habits.some((h) => getStreak(h.completedDates) >= 30),
  },
  {
    id: 'perfect-day',
    title: 'Perfekcyjny dzień',
    description: 'Ukończ wszystkie swoje nawyki tego samego dnia — 3 razy.',
    icon: 'trophy-outline',
    isUnlocked: (habits) => countPerfectDays(habits) >= 3,
  },
  {
    id: 'century',
    title: 'Setka z okładem',
    description: 'Zbierz 250 zaliczeń łącznie we wszystkich nawykach.',
    icon: 'infinite-outline',
    isUnlocked: (habits) => totalCompletions(habits) >= 250,
  },
  {
    id: 'well-rounded',
    title: 'Różnorodność',
    description: 'Miej nawyki z co najmniej 5 różnych obszarów życia.',
    icon: 'color-palette-outline',
    isUnlocked: (habits) => distinctCategoryCount(habits) >= 5,
  },
  {
    id: 'monthly-champion',
    title: 'Mistrz miesiąca',
    description: 'Odbierz wyzwanie miesięczne w zakładce Wyzwania.',
    icon: 'star',
    isUnlocked: (_habits, context) => context.monthlyChampion,
  },
];
