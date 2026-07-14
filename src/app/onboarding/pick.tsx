import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HabitOption } from '@/components/habit-option';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { PENDING_HABITS_KEY, type PendingHabitSelection } from '@/constants/storage-keys';
import { useSoundEffect } from '@/hooks/use-sound-effect';
import { useTheme } from '@/hooks/use-theme';

const MIN_REQUIRED = 3;

type CountableConfig = { unit: string; defaultTarget: number; min: number; max: number };

type SuggestedHabit = {
  emoji: string;
  name: string;
  countable?: CountableConfig;
};

const SUGGESTED_HABITS: SuggestedHabit[] = [
  { emoji: '💧', name: 'Pij wodę', countable: { unit: 'szklanki', defaultTarget: 8, min: 1, max: 12 } },
  { emoji: '🏃', name: 'Sport' },
  { emoji: '📖', name: 'Czytanie' },
  { emoji: '🧘', name: 'Medytacja' },
  { emoji: '😴', name: 'Wcześniej spać' },
  { emoji: '📝', name: 'Dziennik' },
  { emoji: '🥗', name: 'Zdrowe jedzenie', countable: { unit: 'posiłki', defaultTarget: 3, min: 1, max: 6 } },
  { emoji: '💪', name: 'Siłownia' },
  { emoji: '🚶', name: 'Spacer' },
  { emoji: '📵', name: 'Mniej ekranu' },
  { emoji: '🙏', name: 'Wdzięczność' },
  { emoji: '💰', name: 'Oszczędzanie' },
  { emoji: '🎯', name: 'Plan dnia' },
  { emoji: '🧹', name: 'Sprzątanie' },
  { emoji: '🎨', name: 'Kreatywność' },
];

export default function PickHabitsScreen() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [targets, setTargets] = useState<Record<string, number>>({});
  const theme = useTheme();
  const playPop = useSoundEffect(require('@/assets/sounds/select-pop.wav'));

  function toggle(item: SuggestedHabit) {
    const wasSelected = selected.has(item.name);
    if (!wasSelected) {
      playPop();
    }
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(item.name)) {
        next.delete(item.name);
      } else {
        next.add(item.name);
      }
      return next;
    });
    if (!wasSelected && item.countable) {
      setTargets((prev) => ({
        ...prev,
        [item.name]: prev[item.name] ?? item.countable!.defaultTarget,
      }));
    }
  }

  function adjustTarget(item: SuggestedHabit, delta: number) {
    if (!item.countable) return;
    setTargets((prev) => {
      const current = prev[item.name] ?? item.countable!.defaultTarget;
      const next = Math.min(item.countable!.max, Math.max(item.countable!.min, current + delta));
      return { ...prev, [item.name]: next };
    });
  }

  async function handleContinue() {
    const payload: PendingHabitSelection = [...selected].map((name) => {
      const suggestion = SUGGESTED_HABITS.find((item) => item.name === name);
      return {
        name,
        targetPerDay: suggestion?.countable ? targets[name] ?? suggestion.countable.defaultTarget : undefined,
        unit: suggestion?.countable?.unit,
      };
    });
    await AsyncStorage.setItem(PENDING_HABITS_KEY, JSON.stringify(payload));
    router.push('/onboarding/loading');
  }

  const remaining = Math.max(0, MIN_REQUIRED - selected.size);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title" style={styles.title}>
          Wybierz nawyki
        </ThemedText>
        <ThemedText themeColor="textSecondary">
          Wybierz co najmniej {MIN_REQUIRED} nawyki, którymi chcesz zająć się na początek. Więcej dodasz później.
        </ThemedText>

        <FlatList
          data={SUGGESTED_HABITS}
          keyExtractor={(item) => item.name}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <HabitOption
              emoji={item.emoji}
              name={item.name}
              isSelected={selected.has(item.name)}
              onToggle={() => toggle(item)}
              countable={item.countable}
              target={targets[item.name] ?? item.countable?.defaultTarget}
              onAdjustTarget={(delta) => adjustTarget(item, delta)}
            />
          )}
        />

        <ThemedText type="small" themeColor="textSecondary" style={styles.counter}>
          {remaining > 0
            ? `Wybrano ${selected.size} — jeszcze ${remaining} do minimum`
            : `Wybrano ${selected.size}`}
        </ThemedText>

        <Pressable
          disabled={selected.size < MIN_REQUIRED}
          onPress={handleContinue}
          style={[
            styles.continueButton,
            { backgroundColor: theme.text, opacity: selected.size < MIN_REQUIRED ? 0.4 : 1 },
          ]}>
          <ThemedText themeColor="background" type="smallBold">
            Kontynuuj
          </ThemedText>
        </Pressable>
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
    gap: Spacing.two,
  },
  title: {
    marginTop: Spacing.three,
  },
  list: {
    gap: Spacing.two,
    paddingVertical: Spacing.two,
  },
  row: {
    gap: Spacing.two,
  },
  counter: {
    textAlign: 'center',
  },
  continueButton: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    marginBottom: Spacing.three,
  },
});
