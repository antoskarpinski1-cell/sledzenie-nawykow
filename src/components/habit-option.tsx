import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { hexToRgba } from '@/utils/color';

type CountableConfig = {
  unit: string;
  min: number;
  max: number;
};

type HabitOptionProps = {
  icon: keyof typeof Ionicons.glyphMap;
  accent: string;
  name: string;
  isSelected: boolean;
  onToggle: () => void;
  countable?: CountableConfig;
  target?: number;
  onAdjustTarget?: (delta: number) => void;
};

export function HabitOption({
  icon,
  accent,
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
          <Ionicons name="checkmark" size={14} color={theme.background} />
        </Animated.View>

        <View style={[styles.iconBadge, { backgroundColor: hexToRgba(accent, 0.16) }]}>
          <Ionicons name={icon} size={22} color={accent} />
        </View>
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
    gap: 4,
    minHeight: 96,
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
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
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
