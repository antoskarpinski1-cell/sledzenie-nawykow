import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LoadingGear } from '@/components/loading-gear';
import { LoadingScene } from '@/components/loading-scene';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { ONBOARDING_COMPLETE_KEY, PENDING_HABITS_KEY, type PendingHabitSelection } from '@/constants/storage-keys';
import { useHabits } from '@/hooks/use-habits';
import { useSoundEffect } from '@/hooks/use-sound-effect';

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

const MIN_LOADING_MS = 2800;

export default function OnboardingLoadingScreen() {
  const quote = useMemo(() => QUOTES[Math.floor(Math.random() * QUOTES.length)], []);
  const playWhir = useSoundEffect(require('@/assets/sounds/loading-whir.wav'));
  const { addHabit } = useHabits();

  useEffect(() => {
    playWhir();
    // Only meant to play once when the screen appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function finishOnboarding() {
      const [rawSelection] = await Promise.all([
        AsyncStorage.getItem(PENDING_HABITS_KEY),
        new Promise<void>((resolve) => setTimeout(resolve, MIN_LOADING_MS)),
      ]);
      const selection: PendingHabitSelection = rawSelection ? JSON.parse(rawSelection) : [];

      // Route through the shared habits context (not a direct AsyncStorage write) so
      // the in-memory state every screen reads from actually reflects these habits.
      for (const { name, targetPerDay, unit, icon, accent } of selection) {
        addHabit({ name, targetPerDay, unit, icon, accent });
      }

      await AsyncStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true');
      await AsyncStorage.removeItem(PENDING_HABITS_KEY);

      if (cancelled) return;
      router.replace('/home');
    }

    finishOnboarding();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.sceneArea}>
          <LoadingScene />
        </View>

        <View style={styles.textCluster}>
          <Text style={styles.heading}>Wczytujemy aplikację{'\n'}pod twoje preferencje</Text>
          <Text style={styles.quote}>{quote}</Text>
        </View>

        <View style={styles.gearArea}>
          <LoadingGear size={60} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A12',
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
  },
  sceneArea: {
    flex: 1,
  },
  textCluster: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  heading: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  quote: {
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    paddingHorizontal: Spacing.four,
  },
  gearArea: {
    alignItems: 'center',
    paddingVertical: Spacing.six,
  },
});
