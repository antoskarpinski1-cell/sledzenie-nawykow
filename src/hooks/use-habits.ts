import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

export type Habit = {
  id: string;
  name: string;
  createdAt: string;
  completedDates: string[];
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

export function useHabits() {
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

  const addHabit = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }
    setHabits((prev) => [
      ...prev,
      { id: Date.now().toString(), name: trimmed, createdAt: todayKey(), completedDates: [] },
    ]);
  }, []);

  const toggleToday = useCallback((id: string) => {
    const today = todayKey();
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id !== id) {
          return habit;
        }
        const isDoneToday = habit.completedDates.includes(today);
        return {
          ...habit,
          completedDates: isDoneToday
            ? habit.completedDates.filter((date) => date !== today)
            : [...habit.completedDates, today],
        };
      }),
    );
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setHabits((prev) => prev.filter((habit) => habit.id !== id));
  }, []);

  return { habits, loaded, addHabit, toggleToday, deleteHabit };
}
