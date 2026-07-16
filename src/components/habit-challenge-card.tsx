import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { memo, useEffect, useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { HABIT_CHALLENGE_MILESTONES, TIER_STYLE } from '@/constants/challenge-tiers';
import { pickPhrasing } from '@/constants/challenge-phrasing';
import { Spacing } from '@/constants/theme';
import { getStreak, type Habit } from '@/hooks/use-habits';
import { useTheme } from '@/hooks/use-theme';
import { hexToRgba } from '@/utils/color';

type HabitChallengeCardProps = {
  habit: Habit;
};

export const HabitChallengeCard = memo(function HabitChallengeCard({ habit }: HabitChallengeCardProps) {
  const theme = useTheme();
  const streak = getStreak(habit.completedDates);
  const [expanded, setExpanded] = useState(false);
  const [contentHeight, setContentHeight] = useState(0);

  const nextMilestone = HABIT_CHALLENGE_MILESTONES.find((m) => streak < m.days);
  const allEarned = !nextMilestone;
  const activeTier = nextMilestone?.tier ?? HABIT_CHALLENGE_MILESTONES[HABIT_CHALLENGE_MILESTONES.length - 1].tier;
  const tierStyle = TIER_STYLE[activeTier];
  const ratio = nextMilestone ? Math.min(1, streak / nextMilestone.days) : 1;
  const remainingDays = nextMilestone ? Math.max(0, nextMilestone.days - streak) : 0;
  const title = pickPhrasing(habit.id, habit.name, nextMilestone?.days ?? HABIT_CHALLENGE_MILESTONES[HABIT_CHALLENGE_MILESTONES.length - 1].days);

  const expandProgress = useSharedValue(0);
  const barProgress = useSharedValue(0);

  useEffect(() => {
    expandProgress.value = withTiming(expanded ? 1 : 0, { duration: 220, easing: Easing.out(Easing.quad) });
  }, [expanded, expandProgress]);

  useEffect(() => {
    barProgress.value = withTiming(ratio, { duration: 500, easing: Easing.out(Easing.cubic) });
  }, [ratio, barProgress]);

  const expandStyle = useAnimatedStyle(() => ({
    height: contentHeight * expandProgress.value,
    opacity: expandProgress.value,
  }));

  const barStyle = useAnimatedStyle(() => ({
    width: `${barProgress.value * 100}%`,
  }));

  async function handleShare() {
    try {
      await Share.share({
        message: `Utrzymuję nawyk „${habit.name}" ${streak} ${streak === 1 ? 'dzień' : 'dni'} z rzędu w aplikacji Nawyki! 🔥`,
      });
    } catch {
      // User cancelled the share sheet — nothing to do.
    }
  }

  const expandedContent = (
    <View style={styles.expandedContent}>
      <View style={styles.barTrack}>
        <Animated.View style={[styles.barFill, { backgroundColor: tierStyle.borderColor }, barStyle]} />
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        {allEarned ? 'Wszystkie poziomy zdobyte' : `Jeszcze ${remainingDays} ${remainingDays === 1 ? 'dzień' : 'dni'}`}
      </ThemedText>

      <View style={styles.badgeRow}>
        {HABIT_CHALLENGE_MILESTONES.map((milestone) => {
          const earned = streak >= milestone.days;
          const style = TIER_STYLE[milestone.tier];
          return (
            <View
              key={milestone.days}
              style={[styles.badge, { backgroundColor: earned ? style.borderColor : theme.backgroundSelected }]}>
              <Ionicons
                name={earned ? 'trophy' : 'trophy-outline'}
                size={14}
                color={earned ? theme.background : theme.textSecondary}
              />
              <ThemedText type="small" themeColor={earned ? 'background' : 'textSecondary'}>
                {milestone.days} dni
              </ThemedText>
            </View>
          );
        })}
      </View>

      {allEarned && (
        <View style={styles.collectionRow}>
          <ThemedText type="small" themeColor="textSecondary">
            🏆 Zapisano w kolekcji
          </ThemedText>
          <Pressable onPress={handleShare} style={[styles.shareButton, { borderColor: tierStyle.borderColor }]}>
            <Ionicons name="share-social-outline" size={14} color={tierStyle.borderColor} />
            <ThemedText type="small" style={{ color: tierStyle.borderColor }}>
              Udostępnij znajomym
            </ThemedText>
          </Pressable>
        </View>
      )}

      <Pressable
        onPress={() => router.push('/friends')}
        style={[styles.challengeFriendButton, { backgroundColor: theme.backgroundSelected }]}>
        <Ionicons name="megaphone-outline" size={16} color={theme.text} />
        <ThemedText type="smallBold">Wyzwij znajomego</ThemedText>
      </Pressable>
    </View>
  );

  return (
    <ThemedView
      type="backgroundElement"
      style={[styles.card, { borderColor: tierStyle.borderColor }, tierStyle.glow && styles.glow]}>
      <Pressable onPress={() => setExpanded((prev) => !prev)} style={styles.headerRow}>
        <View style={styles.headerText}>
          <ThemedText style={styles.title}>{title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {tierStyle.label} · 🔥 {streak} {streak === 1 ? 'dzień' : 'dni'}
          </ThemedText>
        </View>
        <View style={[styles.trophyBadge, { backgroundColor: hexToRgba(tierStyle.borderColor, 0.2) }]}>
          <Ionicons name={allEarned ? 'trophy' : 'trophy-outline'} size={18} color={tierStyle.borderColor} />
        </View>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={theme.textSecondary} />
      </Pressable>

      {/* Hidden measuring copy — determines the animated container's target height. */}
      <View
        style={[styles.measure, { pointerEvents: 'none' }]}
        onLayout={(e) => setContentHeight(e.nativeEvent.layout.height)}>
        {expandedContent}
      </View>
      <Animated.View style={[styles.clip, expandStyle]}>{expandedContent}</Animated.View>
    </ThemedView>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Spacing.three,
    borderWidth: 2,
    padding: Spacing.three,
  },
  glow: {
    shadowColor: '#FFD54A',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontWeight: '600',
  },
  trophyBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  measure: {
    position: 'absolute',
    opacity: 0,
    zIndex: -1,
    left: 0,
    right: 0,
  },
  clip: {
    overflow: 'hidden',
  },
  expandedContent: {
    gap: Spacing.two,
    paddingTop: Spacing.three,
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: Spacing.two,
    borderRadius: Spacing.two,
  },
  collectionRow: {
    gap: Spacing.one,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingVertical: 6,
    paddingHorizontal: Spacing.two,
  },
  challengeFriendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
  },
});
