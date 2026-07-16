import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { ProgressRing } from '@/components/progress-ring';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { GOLD, RING_GRADIENT } from '@/constants/palette';
import { Spacing } from '@/constants/theme';
import { getStreak, type Habit } from '@/hooks/use-habits';
import { useTheme } from '@/hooks/use-theme';
import { hexToRgba } from '@/utils/color';

type HabitRowProps = {
  habit: Habit;
  count: number;
  target: number;
  onIncrement: () => void;
  onDecrement: () => void;
  onDelete: () => void;
  onBellPress: () => void;
  onReminderTextPress: () => void;
};

export function HabitRow({
  habit,
  count,
  target,
  onIncrement,
  onDecrement,
  onDelete,
  onBellPress,
  onReminderTextPress,
}: HabitRowProps) {
  const theme = useTheme();
  const streak = getStreak(habit.completedDates);
  const isComplete = count >= target;
  const icon = habit.icon ?? 'ellipse-outline';
  const accent = habit.accent ?? theme.textSecondary;

  const streakScale = useSharedValue(1);
  const prevStreakRef = useRef(streak);

  useEffect(() => {
    if (streak > prevStreakRef.current) {
      streakScale.value = withSequence(
        withTiming(1.35, { duration: 140, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) }),
      );
    }
    prevStreakRef.current = streak;
  }, [streak, streakScale]);

  const streakAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: streakScale.value }],
  }));

  const borderOpacity = useSharedValue(isComplete ? 1 : 0);
  const borderScale = useSharedValue(1);
  const rowScale = useSharedValue(1);
  const wasCompleteRef = useRef(isComplete);

  useEffect(() => {
    if (isComplete && !wasCompleteRef.current) {
      borderOpacity.value = withTiming(1, { duration: 220 });
      borderScale.value = withSequence(
        withTiming(1.015, { duration: 180, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 220, easing: Easing.out(Easing.quad) }),
      );
      rowScale.value = withSequence(
        withTiming(1.015, { duration: 180, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 220, easing: Easing.out(Easing.quad) }),
      );
    } else if (!isComplete && wasCompleteRef.current) {
      borderOpacity.value = withTiming(0, { duration: 200 });
    }
    wasCompleteRef.current = isComplete;
  }, [isComplete, borderOpacity, borderScale, rowScale]);

  const borderAnimatedStyle = useAnimatedStyle(() => ({
    opacity: borderOpacity.value,
    transform: [{ scale: borderScale.value }],
  }));

  const rowAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: rowScale.value }],
  }));

  function handleDelete(event: { stopPropagation: () => void }) {
    event.stopPropagation();
    onDelete();
  }

  function handleBell(event: { stopPropagation: () => void }) {
    event.stopPropagation();
    onBellPress();
  }

  function handleReminderText(event: { stopPropagation: () => void }) {
    event.stopPropagation();
    onReminderTextPress();
  }

  function handleEdit(event: { stopPropagation: () => void }) {
    event.stopPropagation();
    router.push(`/edit-habit/${habit.id}`);
  }

  return (
    <Pressable onPress={onIncrement} onLongPress={onDecrement}>
      <Animated.View style={rowAnimatedStyle}>
        <ThemedView type="backgroundElement" style={styles.row}>
          <Animated.View style={[styles.goldBorder, borderAnimatedStyle, { pointerEvents: 'none' }]} />

          <ProgressRing
            completed={count}
            total={target}
            size={32}
            strokeWidth={3}
            gradientColors={RING_GRADIENT}
            completeColor={GOLD}
            completeIcon="sparkles"
            completeIconColor={GOLD}
            bounceOnComplete
          />

          <View style={[styles.iconBadge, { backgroundColor: hexToRgba(accent, 0.16) }]}>
            <Ionicons name={icon} size={16} color={accent} />
          </View>

          <View style={styles.info}>
            <ThemedText style={isComplete ? styles.doneText : undefined}>{habit.name}</ThemedText>
            {habit.targetPerDay && habit.targetPerDay > 1 && (
              <ThemedText type="small" themeColor="textSecondary">
                Cel: {habit.targetPerDay}x dziennie{habit.unit ? ` (${habit.unit})` : ''}
              </ThemedText>
            )}
            {streak > 0 && (
              <Animated.View style={[styles.streakWrap, streakAnimatedStyle]}>
                <ThemedText type="small" themeColor="textSecondary">
                  🔥 {streak} {streak === 1 ? 'dzień' : 'dni'} z rzędu
                </ThemedText>
              </Animated.View>
            )}
            {habit.reminderTime && (
              <Pressable onPress={handleReminderText} hitSlop={8} style={styles.reminderWrap}>
                <ThemedText type="small" themeColor="textSecondary">
                  🔔 {String(habit.reminderTime.hour).padStart(2, '0')}:
                  {String(habit.reminderTime.minute).padStart(2, '0')}
                </ThemedText>
              </Pressable>
            )}
          </View>

          <Pressable onPress={handleEdit} hitSlop={8}>
            <Ionicons name="create-outline" size={18} color={theme.textSecondary} />
          </Pressable>

          <Pressable onPress={handleBell} hitSlop={8}>
            <Ionicons
              name={habit.reminderTime ? 'notifications' : 'notifications-outline'}
              size={18}
              color={habit.reminderTime ? GOLD : theme.textSecondary}
            />
          </Pressable>

          <Pressable onPress={handleDelete} hitSlop={8}>
            <ThemedText themeColor="textSecondary">✕</ThemedText>
          </Pressable>
        </ThemedView>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  goldBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: Spacing.three,
    borderWidth: 2,
    borderColor: GOLD,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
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
  streakWrap: {
    alignSelf: 'flex-start',
  },
  reminderWrap: {
    alignSelf: 'flex-start',
  },
});
