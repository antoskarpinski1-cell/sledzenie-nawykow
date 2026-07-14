import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LoadingScene } from '@/components/loading-scene';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { ONBOARDING_COMPLETE_KEY, PENDING_HABITS_KEY, type PendingHabitSelection } from '@/constants/storage-keys';
import { HABITS_STORAGE_KEY, type Habit } from '@/hooks/use-habits';
import { useTheme } from '@/hooks/use-theme';

const QUOTES = [
  'Powtarzanie to matka nauki, a nawyk to jej najlepszy uczeń.',
  'Sukces to suma małych wysiłków powtarzanych dzień po dniu. — Robert Collier',
  'Najpierw kształtujemy nawyki, a potem to one kształtują nas. — John Dryden',
  'Nie musisz być wielki, żeby zacząć — musisz zacząć, żeby być wielki. — Zig Ziglar',
  'Motywacja sprawia, że zaczynasz. Nawyk sprawia, że kontynuujesz.',
  'Naukowcy szacują, że zbudowanie nawyku zajmuje średnio 66 dni.',
  'Małe kroki powtarzane codziennie prowadzą do wielkich zmian.',
  'Dyscyplina to most między celami a osiągnięciami. — Jim Rohn',
];

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

const MIN_LOADING_MS = 2800;

export default function OnboardingLoadingScreen() {
  const theme = useTheme();
  const quote = useMemo(() => QUOTES[Math.floor(Math.random() * QUOTES.length)], []);

  useEffect(() => {
    let cancelled = false;

    async function finishOnboarding() {
      const [rawSelection] = await Promise.all([
        AsyncStorage.getItem(PENDING_HABITS_KEY),
        new Promise<void>((resolve) => setTimeout(resolve, MIN_LOADING_MS)),
      ]);
      const selection: PendingHabitSelection = rawSelection ? JSON.parse(rawSelection) : [];
      const createdAt = todayKey();
      const habits: Habit[] = selection.map(({ name, targetPerDay, unit }) => ({
        id: `${Date.now()}-${name}`,
        name,
        createdAt,
        completedDates: [],
        targetPerDay,
        unit,
      }));

      await AsyncStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habits));
      await AsyncStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true');
      await AsyncStorage.removeItem(PENDING_HABITS_KEY);

      if (cancelled) return;
      router.replace('/home');
    }

    finishOnboarding();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <LoadingScene />
        <View style={styles.bottomCluster}>
          <ThemedText type="subtitle" style={styles.heading}>
            Wczytujemy aplikację{'\n'}pod twoje preferencje
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.quote}>
            {quote}
          </ThemedText>
          <ActivityIndicator size="large" color={theme.text} style={styles.spinner} />
        </View>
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
  },
  bottomCluster: {
    alignItems: 'center',
    gap: Spacing.three,
    paddingBottom: Spacing.six,
  },
  heading: {
    textAlign: 'center',
  },
  quote: {
    textAlign: 'center',
    paddingHorizontal: Spacing.four,
  },
  spinner: {
    marginTop: Spacing.two,
  },
});
