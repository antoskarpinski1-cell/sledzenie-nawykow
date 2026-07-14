import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { getStreak, type Habit } from '@/hooks/use-habits';
import { useTheme } from '@/hooks/use-theme';

type HabitRowProps = {
  habit: Habit;
  doneToday: boolean;
  onToggle: () => void;
  onDelete: () => void;
};

export function HabitRow({ habit, doneToday, onToggle, onDelete }: HabitRowProps) {
  const theme = useTheme();
  const streak = getStreak(habit.completedDates);

  return (
    <ThemedView type="backgroundElement" style={styles.row}>
      <Pressable
        onPress={onToggle}
        style={[
          styles.checkbox,
          { borderColor: theme.textSecondary },
          doneToday && { backgroundColor: theme.text, borderColor: theme.text },
        ]}>
        {doneToday && <ThemedText themeColor="background">✓</ThemedText>}
      </Pressable>

      <View style={styles.info}>
        <ThemedText style={doneToday && styles.doneText}>{habit.name}</ThemedText>
        {habit.targetPerDay && habit.targetPerDay > 1 && (
          <ThemedText type="small" themeColor="textSecondary">
            Cel: {habit.targetPerDay}x dziennie{habit.unit ? ` (${habit.unit})` : ''}
          </ThemedText>
        )}
        {streak > 0 && (
          <ThemedText type="small" themeColor="textSecondary">
            🔥 {streak} {streak === 1 ? 'dzień' : 'dni'} z rzędu
          </ThemedText>
        )}
      </View>

      <Pressable onPress={onDelete} hitSlop={8}>
        <ThemedText themeColor="textSecondary">✕</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: Spacing.two,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: Spacing.half,
  },
  doneText: {
    textDecorationLine: 'line-through',
  },
});
