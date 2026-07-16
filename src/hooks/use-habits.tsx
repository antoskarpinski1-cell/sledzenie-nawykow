import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Habit = {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  completedDates: string[];
  targetPerDay?: number;
  unit?: string;
  /** Per-date tap count, used to track partial progress toward targetPerDay. */
  progress?: Record<string, number>;
  icon?: keyof typeof Ionicons.glyphMap;
  accent?: string;
  reminderTime?: { hour: number; minute: number };
  notificationId?: string;
};

export type NewHabitInput = {
  name: string;
  icon?: keyof typeof Ionicons.glyphMap;
  accent?: string;
  targetPerDay?: number;
  unit?: string;
};

export const HABITS_STORAGE_KEY = 'habits';
const STORAGE_KEY = HABITS_STORAGE_KEY;

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function todayKey() {
  return formatDate(new Date());
}

export function getStreak(completedDates: string[]) {
  const dates = new Set(completedDates);
  const cursor = new Date();
  if (!dates.has(formatDate(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (dates.has(formatDate(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

type HabitsContextValue = {
  habits: Habit[];
  loaded: boolean;
  addHabit: (input: NewHabitInput) => void;
  updateHabit: (id: string, patch: Partial<Habit>) => void;
  incrementToday: (id: string) => void;
  decrementToday: (id: string) => void;
  deleteHabit: (id: string) => void;
  clearAll: () => void;
};

// A single shared instance lives at the app root (see HabitsProvider) so every
// screen (Home, Stats, Challenges, Add Habit) reads/writes the same in-memory
// state instead of each independently loading its own stale AsyncStorage snapshot.
const HabitsContext = createContext<HabitsContextValue | null>(null);

export function HabitsProvider({ children }: { children: ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        setHabits(JSON.parse(raw));
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    }
  }, [habits, loaded]);

  const addHabit = useCallback((input: NewHabitInput) => {
    const trimmed = input.name.trim();
    if (!trimmed) {
      return;
    }
    setHabits((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: trimmed,
        createdAt: todayKey(),
        completedDates: [],
        icon: input.icon,
        accent: input.accent,
        targetPerDay: input.targetPerDay,
        unit: input.unit,
      },
    ]);
  }, []);

  const updateHabit = useCallback((id: string, patch: Partial<Habit>) => {
    setHabits((prev) => prev.map((habit) => (habit.id === id ? { ...habit, ...patch } : habit)));
  }, []);

  const incrementToday = useCallback((id: string) => {
    const today = todayKey();
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id !== id) {
          return habit;
        }
        const target = habit.targetPerDay ?? 1;
        const current = habit.progress?.[today] ?? 0;
        if (current >= target) {
          return habit;
        }
        const next = current + 1;
        const completedDates =
          next >= target && !habit.completedDates.includes(today)
            ? [...habit.completedDates, today]
            : habit.completedDates;
        return {
          ...habit,
          progress: { ...habit.progress, [today]: next },
          completedDates,
        };
      }),
    );
  }, []);

  const decrementToday = useCallback((id: string) => {
    const today = todayKey();
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id !== id) {
          return habit;
        }
        const target = habit.targetPerDay ?? 1;
        const current = habit.progress?.[today] ?? 0;
        if (current <= 0) {
          return habit;
        }
        const next = current - 1;
        const completedDates =
          next < target && habit.completedDates.includes(today)
            ? habit.completedDates.filter((date) => date !== today)
            : habit.completedDates;
        return {
          ...habit,
          progress: { ...habit.progress, [today]: next },
          completedDates,
        };
      }),
    );
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setHabits((prev) => prev.filter((habit) => habit.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setHabits([]);
  }, []);

  const value = useMemo(
    () => ({ habits, loaded, addHabit, updateHabit, incrementToday, decrementToday, deleteHabit, clearAll }),
    [habits, loaded, addHabit, updateHabit, incrementToday, decrementToday, deleteHabit, clearAll],
  );

  return <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>;
}

export function useHabits() {
  const context = useContext(HabitsContext);
  if (!context) {
    throw new Error('useHabits must be used within a HabitsProvider');
  }
  return context;
}
