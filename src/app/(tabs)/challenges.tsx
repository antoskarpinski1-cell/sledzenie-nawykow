import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HabitChallengeCard } from '@/components/habit-challenge-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useDailyChallenge } from '@/hooks/use-daily-challenge';
import { useHabits } from '@/hooks/use-habits';
import { useMonthlyChallenge } from '@/hooks/use-monthly-challenge';
import { useSoundEffect } from '@/hooks/use-sound-effect';
import { useTheme } from '@/hooks/use-theme';
import { hexToRgba } from '@/utils/color';

const DAILY_COLOR = '#6C5CE7';
const MONTHLY_COLOR = '#00B8D9';

function msUntilMidnight() {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return midnight.getTime() - now.getTime();
}

function msUntilNextMonth() {
  const now = new Date();
  const firstOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0, 0);
  return firstOfNextMonth.getTime() - now.getTime();
}

function formatCountdown(ms: number, includeDays: boolean) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (includeDays && days > 0) {
    return `${days} dni ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function useCountdown(getRemaining: () => number, tickMs: number) {
  const [remaining, setRemaining] = useState(getRemaining);
  useEffect(() => {
    const interval = setInterval(() => setRemaining(getRemaining()), tickMs);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tickMs]);
  return remaining;
}

export default function ChallengesScreen() {
  const { habits, loaded } = useHabits();
  const { challenge: dailyChallenge, isClaimed: dailyClaimed, canClaim: dailyCanClaim, claim: claimDaily } =
    useDailyChallenge(habits);
  const {
    challenge: monthlyChallenge,
    isClaimed: monthlyClaimed,
    canClaim: monthlyCanClaim,
    claim: claimMonthly,
  } = useMonthlyChallenge(habits);
  const theme = useTheme();
  const playClaimSound = useSoundEffect(require('@/assets/sounds/challenge-claim.wav'));
  const dailyFlash = useSharedValue(0);
  const monthlyFlash = useSharedValue(0);

  const dailyRemaining = useCountdown(msUntilMidnight, 1000);
  const monthlyRemaining = useCountdown(msUntilNextMonth, 60000);

  function handleClaim(kind: 'daily' | 'monthly') {
    playClaimSound();
    const flash = kind === 'daily' ? dailyFlash : monthlyFlash;
    if (kind === 'daily') claimDaily();
    else claimMonthly();
    flash.value = withSequence(
      withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: 650, easing: Easing.out(Easing.quad) }),
    );
  }

  const dailyFlashStyle = useAnimatedStyle(() => ({ opacity: dailyFlash.value }));
  const monthlyFlashStyle = useAnimatedStyle(() => ({ opacity: monthlyFlash.value }));

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title" style={styles.title}>
          Wyzwania
        </ThemedText>

        <ThemedView
          type="backgroundElement"
          style={[styles.challengeCard, { borderColor: DAILY_COLOR, backgroundColor: hexToRgba(DAILY_COLOR, 0.12) }]}>
          <View style={styles.challengeHeaderRow}>
            <View style={[styles.challengePill, { backgroundColor: DAILY_COLOR }]}>
              <ThemedText type="small" themeColor="background">
                DZIŚ
              </ThemedText>
            </View>
            <View style={styles.timerRow}>
              <Ionicons name="time-outline" size={14} color={theme.textSecondary} />
              <ThemedText type="small" themeColor="textSecondary">
                {formatCountdown(dailyRemaining, false)}
              </ThemedText>
            </View>
          </View>
          <ThemedText style={styles.challengeTitle}>{dailyChallenge.title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {dailyChallenge.description}
          </ThemedText>
          <Pressable
            disabled={!dailyCanClaim}
            onPress={() => handleClaim('daily')}
            style={[
              styles.claimButton,
              { backgroundColor: DAILY_COLOR, opacity: dailyClaimed || !dailyCanClaim ? 0.4 : 1 },
            ]}>
            <Animated.View style={[styles.claimFlash, dailyFlashStyle, { pointerEvents: 'none' }]} />
            <ThemedText themeColor="background" type="smallBold">
              {dailyClaimed ? 'Odebrano' : 'Odbierz'}
            </ThemedText>
          </Pressable>
        </ThemedView>

        <ThemedView
          type="backgroundElement"
          style={[styles.challengeCard, { borderColor: MONTHLY_COLOR, backgroundColor: hexToRgba(MONTHLY_COLOR, 0.12) }]}>
          <View style={styles.challengeHeaderRow}>
            <View style={[styles.challengePill, { backgroundColor: MONTHLY_COLOR }]}>
              <ThemedText type="small" themeColor="background">
                TEN MIESIĄC
              </ThemedText>
            </View>
            <View style={styles.timerRow}>
              <Ionicons name="time-outline" size={14} color={theme.textSecondary} />
              <ThemedText type="small" themeColor="textSecondary">
                {formatCountdown(monthlyRemaining, true)}
              </ThemedText>
            </View>
          </View>
          <ThemedText style={styles.challengeTitle}>{monthlyChallenge.title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {monthlyChallenge.description}
          </ThemedText>
          <View style={styles.rewardRow}>
            <Ionicons name="star" size={14} color={MONTHLY_COLOR} />
            <ThemedText type="small" themeColor="textSecondary">
              Nagroda: unikalna plakietka „Mistrz miesiąca”
            </ThemedText>
          </View>
          <Pressable
            disabled={!monthlyCanClaim}
            onPress={() => handleClaim('monthly')}
            style={[
              styles.claimButton,
              { backgroundColor: MONTHLY_COLOR, opacity: monthlyClaimed || !monthlyCanClaim ? 0.4 : 1 },
            ]}>
            <Animated.View style={[styles.claimFlash, monthlyFlashStyle, { pointerEvents: 'none' }]} />
            <ThemedText themeColor="background" type="smallBold">
              {monthlyClaimed ? 'Odebrano' : 'Odbierz'}
            </ThemedText>
          </Pressable>
        </ThemedView>

        {loaded && habits.length === 0 && (
          <ThemedText themeColor="textSecondary" style={styles.emptyText}>
            Brak śledzonych nawyków.
          </ThemedText>
        )}

        <FlatList
          data={habits}
          keyExtractor={(habit) => habit.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <HabitChallengeCard habit={item} />}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  title: {
    marginTop: Spacing.three,
  },
  challengeCard: {
    borderRadius: Spacing.three,
    borderWidth: 2,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  challengeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  challengePill: {
    paddingVertical: 2,
    paddingHorizontal: Spacing.two,
    borderRadius: Spacing.two,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  challengeTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  claimButton: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    marginTop: Spacing.one,
    overflow: 'hidden',
  },
  claimFlash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFD54A',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: Spacing.five,
  },
  list: {
    gap: Spacing.two,
    paddingBottom: Spacing.five,
  },
});
