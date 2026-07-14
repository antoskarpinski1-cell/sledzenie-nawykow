import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type CountableConfig = {
  unit: string;
  min: number;
  max: number;
};

type HabitOptionProps = {
  emoji: string;
  name: string;
  isSelected: boolean;
  onToggle: () => void;
  countable?: CountableConfig;
  target?: number;
  onAdjustTarget?: (delta: number) => void;
};

export function HabitOption({
  emoji,
  name,
  isSelected,
  onToggle,
  countable,
  target,
  onAdjustTarget,
}: HabitOptionProps) {
  const theme = useTheme();
  const badgeScale = useSharedValue(isSelected ? 1 : 0);

  useEffect(() => {
    badgeScale.value = withTiming(isSelected ? 1 : 0, {
      duration: 180,
      easing: Easing.out(Easing.quad),
    });
  }, [isSelected, badgeScale]);

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
    opacity: badgeScale.value,
  }));

  return (
    <Pressable style={styles.wrapper} onPress={onToggle}>
      <ThemedView
        type={isSelected ? 'backgroundSelected' : 'backgroundElement'}
        style={[styles.cell, isSelected && { borderColor: theme.text }]}>
        <Animated.View style={[styles.badge, { backgroundColor: theme.text }, badgeStyle]}>
          <Text style={[styles.badgeMark, { color: theme.background }]}>✓</Text>
        </Animated.View>

        <Text style={styles.emoji}>{emoji}</Text>
        <ThemedText type="small" style={styles.label} numberOfLines={2}>
          {name}
        </ThemedText>

        {isSelected && countable && (
          <View style={styles.stepper}>
            <Pressable
              hitSlop={8}
              onPress={() => onAdjustTarget?.(-1)}
              style={[styles.stepperButton, { borderColor: theme.textSecondary }]}>
              <ThemedText type="smallBold">−</ThemedText>
            </Pressable>
            <ThemedText type="small" style={styles.stepperValue}>
              {target} {countable.unit}
            </ThemedText>
            <Pressable
              hitSlop={8}
              onPress={() => onAdjustTarget?.(1)}
              style={[styles.stepperButton, { borderColor: theme.textSecondary }]}>
              <ThemedText type="smallBold">+</ThemedText>
            </Pressable>
          </View>
        )}
      </ThemedView>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  cell: {
    borderRadius: Spacing.two,
    borderWidth: 2,
    borderColor: 'transparent',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.one,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minHeight: 88,
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeMark: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 14,
  },
  emoji: {
    fontSize: 24,
    lineHeight: 32,
  },
  label: {
    textAlign: 'center',
    lineHeight: 16,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  stepperButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    minWidth: 46,
    textAlign: 'center',
  },
});
