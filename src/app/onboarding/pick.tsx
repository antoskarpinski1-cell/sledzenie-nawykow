import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientFallingIcons } from '@/components/ambient-falling-icons';
import { HabitOption } from '@/components/habit-option';
import { ProgressRing } from '@/components/progress-ring';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { GOLD, RING_GRADIENT } from '@/constants/palette';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { PENDING_HABITS_KEY, type PendingHabitSelection } from '@/constants/storage-keys';
import { SUGGESTED_HABITS, type SuggestedHabit } from '@/constants/suggested-habits';
import { useSoundEffect } from '@/hooks/use-sound-effect';
import { useTheme } from '@/hooks/use-theme';

const MIN_REQUIRED = 3;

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
        icon: suggestion?.icon,
        accent: suggestion?.accent,
      };
    });
    await AsyncStorage.setItem(PENDING_HABITS_KEY, JSON.stringify(payload));
    router.push('/onboarding/loading');
  }

  return (
    <ThemedView style={styles.container}>
      <AmbientFallingIcons count={10} color={theme.textSecondary} opacity={0.1} />
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.headerRow}>
          <ThemedText style={styles.heading}>Wybierz nawyki</ThemedText>
          <ProgressRing
            completed={Math.min(selected.size, MIN_REQUIRED)}
            total={MIN_REQUIRED}
            size={40}
            strokeWidth={4}
            gradientColors={RING_GRADIENT}
            completeColor={GOLD}
            bounceOnComplete
          />
        </ThemedView>

        <FlatList
          data={SUGGESTED_HABITS}
          keyExtractor={(item) => item.name}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <HabitOption
              icon={item.icon}
              accent={item.accent}
              name={item.name}
              isSelected={selected.has(item.name)}
              onToggle={() => toggle(item)}
              countable={item.countable}
              target={targets[item.name] ?? item.countable?.defaultTarget}
              onAdjustTarget={(delta) => adjustTarget(item, delta)}
            />
          )}
        />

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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
  heading: {
    flexShrink: 1,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  list: {
    gap: Spacing.two,
    paddingVertical: Spacing.two,
  },
  row: {
    gap: Spacing.two,
  },
  continueButton: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    marginBottom: Spacing.three,
  },
});
