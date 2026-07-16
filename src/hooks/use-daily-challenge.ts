import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

import { DAILY_CHALLENGE_CLAIMS_KEY, type DailyChallengeClaims } from '@/constants/storage-keys';
import { getStreak, type Habit } from '@/hooks/use-habits';

type DailyChallengeTemplate = {
  id: string;
  title: string;
  description: string;
  check: (habits: Habit[], today: string) => boolean;
};

const DAILY_CHALLENGE_POOL: DailyChallengeTemplate[] = [
  {
    id: 'all-done',
    title: 'Czysta karta',
    description: 'Odhacz wszystkie swoje nawyki dzisiaj.',
    check: (habits, today) => habits.length > 0 && habits.every((h) => h.completedDates.includes(today)),
  },
  {
    id: 'streak-3',
    title: 'Rozpęd',
    description: 'Zdobądź serię co najmniej 3 dni w dowolnym nawyku.',
    check: (habits) => habits.some((h) => getStreak(h.completedDates) >= 3),
  },
  {
    id: 'new-habit',
    title: 'Świeży start',
    description: 'Dodaj nowy nawyk do swojej listy.',
    check: (habits, today) => habits.some((h) => h.createdAt === today),
  },
  {
    id: 'double-up',
    title: 'Podwójna dawka',
    description: 'Wykonaj dowolny nawyk co najmniej 2 razy dzisiaj.',
    check: (habits, today) => habits.some((h) => (h.progress?.[today] ?? 0) >= 2),
  },
  {
    id: 'keep-them-all',
    title: 'Wszystko gra',
    description: 'Zachowaj serię we wszystkich nawykach, które już zacząłeś.',
    check: (habits, today) => {
      const started = habits.filter((h) => h.completedDates.length > 0);
      return started.length > 0 && started.every((h) => h.completedDates.includes(today));
    },
  },
];

function seedFromString(value: string) {
  let hash = 0;
  for (const char of value) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return hash;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function useDailyChallenge(habits: Habit[]) {
  const [claims, setClaims] = useState<DailyChallengeClaims>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(DAILY_CHALLENGE_CLAIMS_KEY).then((raw) => {
      if (raw) setClaims(JSON.parse(raw));
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(DAILY_CHALLENGE_CLAIMS_KEY, JSON.stringify(claims));
    }
  }, [claims, loaded]);

  const today = todayKey();
  const challenge = DAILY_CHALLENGE_POOL[seedFromString(today) % DAILY_CHALLENGE_POOL.length];
  const isClaimed = claims[today] === challenge.id;
  const canClaim = !isClaimed && challenge.check(habits, today);

  const claim = useCallback(() => {
    setClaims((prev) => ({ ...prev, [today]: challenge.id }));
  }, [today, challenge.id]);

  return { challenge, isClaimed, canClaim, claim };
}
