import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

import { MONTHLY_CHALLENGE_CLAIMS_KEY, type MonthlyChallengeClaims } from '@/constants/storage-keys';
import { getStreak, type Habit } from '@/hooks/use-habits';

type MonthlyChallengeTemplate = {
  id: string;
  title: string;
  description: string;
  check: (habits: Habit[], monthPrefix: string) => boolean;
};

const MONTHLY_CHALLENGE_POOL: MonthlyChallengeTemplate[] = [
  {
    id: 'streak-14',
    title: 'Bez przerwy',
    description: 'Zdobądź serię co najmniej 14 dni z rzędu w dowolnym nawyku.',
    check: (habits) => habits.some((h) => getStreak(h.completedDates) >= 14),
  },
  {
    id: 'completions-25',
    title: 'Nawykowy maraton',
    description: 'Zbierz łącznie 25 zaliczeń w tym miesiącu, we wszystkich nawykach.',
    check: (habits, monthPrefix) =>
      habits.reduce((sum, h) => sum + h.completedDates.filter((d) => d.startsWith(monthPrefix)).length, 0) >= 25,
  },
];

function seedFromString(value: string) {
  let hash = 0;
  for (const char of value) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return hash;
}

function monthKey() {
  return new Date().toISOString().slice(0, 7);
}

export function useMonthlyChallenge(habits: Habit[]) {
  const [claims, setClaims] = useState<MonthlyChallengeClaims>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(MONTHLY_CHALLENGE_CLAIMS_KEY).then((raw) => {
      if (raw) setClaims(JSON.parse(raw));
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(MONTHLY_CHALLENGE_CLAIMS_KEY, JSON.stringify(claims));
    }
  }, [claims, loaded]);

  const month = monthKey();
  const challenge = MONTHLY_CHALLENGE_POOL[seedFromString(month) % MONTHLY_CHALLENGE_POOL.length];
  const isClaimed = claims[month] === challenge.id;
  const canClaim = !isClaimed && challenge.check(habits, month);

  const claim = useCallback(() => {
    setClaims((prev) => ({ ...prev, [month]: challenge.id }));
  }, [month, challenge.id]);

  // True the moment ANY month has ever been claimed — drives the permanent
  // "Mistrz miesiąca" special badge (once earned, always earned).
  const hasEverClaimed = loaded && Object.keys(claims).length > 0;

  return { challenge, isClaimed, canClaim, claim, hasEverClaimed };
}
