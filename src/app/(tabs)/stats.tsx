import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, Share, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { SPECIAL_BADGES, type SpecialBadge } from '@/constants/special-badges';
import { getStreak, useHabits } from '@/hooks/use-habits';
import { useMonthlyChallenge } from '@/hooks/use-monthly-challenge';
import { useTheme } from '@/hooks/use-theme';
import { hexToRgba } from '@/utils/color';

const GOLD = '#FFD54A';

type RangeKey = 'day' | 'week' | 'month';

const RANGES: { key: RangeKey; label: string; days: number }[] = [
  { key: 'day', label: 'Dzień', days: 1 },
  { key: 'week', label: '7 dni', days: 7 },
  { key: 'month', label: '30 dni', days: 30 },
];

function dateKeysBack(days: number): string[] {
  const keys: string[] = [];
  const cursor = new Date();
  for (let i = 0; i < days; i++) {
    keys.push(cursor.toISOString().slice(0, 10));
    cursor.setDate(cursor.getDate() - 1);
  }
  return keys.reverse();
}

export default function StatsScreen() {
  const { habits, loaded } = useHabits();
  const { hasEverClaimed: monthlyChampion } = useMonthlyChallenge(habits);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [range, setRange] = useState<RangeKey>('week');
  const [openBadge, setOpenBadge] = useState<SpecialBadge | null>(null);
  const theme = useTheme();

  const rangeConfig = RANGES.find((r) => r.key === range) ?? RANGES[1];
  const dateKeys = useMemo(() => dateKeysBack(rangeConfig.days), [rangeConfig.days]);
  const badgeContext = { monthlyChampion };
  const openBadgeUnlocked = openBadge ? openBadge.isUnlocked(habits, badgeContext) : false;
  const badgeUnlockStates = useMemo(
    () => SPECIAL_BADGES.map((badge) => ({ badge, unlocked: badge.isUnlocked(habits, badgeContext) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [habits, monthlyChampion],
  );

  async function handleShareBadge(badge: SpecialBadge) {
    try {
      await Share.share({
        message: `Zdobyłem plakietkę „${badge.title}" w aplikacji Nawyki! 🏆`,
      });
    } catch {
      // User cancelled the share sheet — nothing to do.
    }
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title" style={styles.title}>
          Statystyki
        </ThemedText>

        {loaded && habits.length === 0 && (
          <ThemedText themeColor="textSecondary" style={styles.emptyText}>
            Brak śledzonych nawyków.
          </ThemedText>
        )}

        <FlatList
          data={habits}
          keyExtractor={(habit) => habit.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const isSelected = item.id === selectedId;
            const streak = getStreak(item.completedDates);
            const completedInRange = dateKeys.filter((d) => item.completedDates.includes(d)).length;

            return (
              <View>
                <Pressable onPress={() => setSelectedId(isSelected ? null : item.id)}>
                  <ThemedView type={isSelected ? 'backgroundSelected' : 'backgroundElement'} style={styles.habitRow}>
                    <ThemedText style={styles.habitName}>{item.name}</ThemedText>
                    {streak > 0 && (
                      <ThemedText type="small" themeColor="textSecondary">
                        🔥 {streak}
                      </ThemedText>
                    )}
                  </ThemedView>
                </Pressable>

                {isSelected && (
                  <ThemedView type="backgroundElement" style={styles.detailPanel}>
                    <View style={styles.segmentRow}>
                      {RANGES.map((r) => (
                        <Pressable
                          key={r.key}
                          onPress={() => setRange(r.key)}
                          style={[styles.segment, range === r.key && { backgroundColor: theme.text }]}>
                          <ThemedText type="small" themeColor={range === r.key ? 'background' : 'textSecondary'}>
                            {r.label}
                          </ThemedText>
                        </Pressable>
                      ))}
                    </View>

                    <ThemedText type="small" themeColor="textSecondary" style={styles.summary}>
                      {completedInRange}/{dateKeys.length} dni ukończone
                    </ThemedText>

                    <View style={styles.dotsGrid}>
                      {dateKeys.map((d) => (
                        <View
                          key={d}
                          style={[
                            styles.dot,
                            {
                              backgroundColor: item.completedDates.includes(d) ? GOLD : theme.backgroundSelected,
                            },
                          ]}
                        />
                      ))}
                    </View>
                  </ThemedView>
                )}
              </View>
            );
          }}
          ListFooterComponent={
            <View style={styles.badgeSection}>
              <ThemedText type="subtitle" style={styles.badgeSectionTitle}>
                Plakietki specjalne
              </ThemedText>
              <View style={styles.badgeGrid}>
                {badgeUnlockStates.map(({ badge, unlocked }) => {
                  return (
                    <Pressable
                      key={badge.id}
                      onPress={() => setOpenBadge(badge)}
                      style={[styles.badgeCell, { borderColor: unlocked ? GOLD : theme.backgroundSelected }]}>
                      <View
                        style={[
                          styles.badgeIconWrap,
                          { backgroundColor: unlocked ? hexToRgba(GOLD, 0.16) : theme.backgroundElement },
                        ]}>
                        <Ionicons
                          name={unlocked ? badge.icon : 'lock-closed-outline'}
                          size={22}
                          color={unlocked ? GOLD : theme.textSecondary}
                        />
                      </View>
                      <ThemedText
                        type="small"
                        themeColor={unlocked ? 'text' : 'textSecondary'}
                        style={styles.badgeTitle}
                        numberOfLines={2}>
                        {badge.title}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          }
        />
      </SafeAreaView>

      <Modal visible={openBadge !== null} transparent animationType="fade" onRequestClose={() => setOpenBadge(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setOpenBadge(null)}>
          <Pressable onPress={(e) => e.stopPropagation()}>
            <ThemedView type="backgroundElement" style={styles.modalSheet}>
              {openBadge && (
                <>
                  <View
                    style={[
                      styles.modalIconWrap,
                      { backgroundColor: openBadgeUnlocked ? hexToRgba(GOLD, 0.16) : theme.backgroundSelected },
                    ]}>
                    <Ionicons
                      name={openBadgeUnlocked ? openBadge.icon : 'lock-closed-outline'}
                      size={40}
                      color={openBadgeUnlocked ? GOLD : theme.textSecondary}
                    />
                  </View>
                  <ThemedText type="subtitle" style={styles.modalTitle}>
                    {openBadge.title}
                  </ThemedText>
                  <ThemedText themeColor="textSecondary" style={styles.modalDescription}>
                    {openBadge.description}
                  </ThemedText>
                  <View
                    style={[
                      styles.modalStatusPill,
                      { backgroundColor: openBadgeUnlocked ? hexToRgba(GOLD, 0.16) : theme.backgroundSelected },
                    ]}>
                    <Ionicons
                      name={openBadgeUnlocked ? 'checkmark-circle' : 'lock-closed-outline'}
                      size={16}
                      color={openBadgeUnlocked ? GOLD : theme.textSecondary}
                    />
                    <ThemedText type="small" themeColor={openBadgeUnlocked ? 'text' : 'textSecondary'}>
                      {openBadgeUnlocked ? 'Odblokowano' : 'Jeszcze zablokowane'}
                    </ThemedText>
                  </View>
                  {openBadgeUnlocked && (
                    <Pressable
                      onPress={() => handleShareBadge(openBadge)}
                      style={[styles.modalShare, { backgroundColor: hexToRgba(GOLD, 0.16), borderColor: GOLD }]}>
                      <Ionicons name="share-social-outline" size={16} color={GOLD} />
                      <ThemedText type="smallBold" style={{ color: GOLD }}>
                        Wyślij znajomemu
                      </ThemedText>
                    </Pressable>
                  )}
                  <Pressable
                    onPress={() => setOpenBadge(null)}
                    style={[styles.modalClose, { backgroundColor: theme.text }]}>
                    <ThemedText themeColor="background" type="smallBold">
                      Zamknij
                    </ThemedText>
                  </Pressable>
                </>
              )}
            </ThemedView>
          </Pressable>
        </Pressable>
      </Modal>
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
  emptyText: {
    textAlign: 'center',
    marginTop: Spacing.five,
  },
  list: {
    gap: Spacing.two,
    paddingBottom: Spacing.five,
  },
  habitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  habitName: {
    flex: 1,
  },
  detailPanel: {
    marginTop: Spacing.one,
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.two,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: Spacing.one,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.one,
    borderRadius: Spacing.two,
  },
  summary: {
    textAlign: 'center',
  },
  dotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  badgeSection: {
    marginTop: Spacing.four,
    gap: Spacing.three,
  },
  badgeSectionTitle: {
    textAlign: 'center',
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.three,
  },
  badgeCell: {
    width: '30%',
    minWidth: 104,
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.one,
    borderRadius: Spacing.three,
    borderWidth: 2,
  },
  badgeIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeTitle: {
    textAlign: 'center',
    lineHeight: 16,
  },
  modalBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: Spacing.four,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 320,
    borderRadius: Spacing.four,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
  },
  modalIconWrap: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  modalTitle: {
    textAlign: 'center',
  },
  modalDescription: {
    textAlign: 'center',
  },
  modalStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: Spacing.two,
    borderRadius: Spacing.two,
    marginTop: Spacing.one,
  },
  modalShare: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'stretch',
    borderWidth: 1,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    marginTop: Spacing.two,
  },
  modalClose: {
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
    marginTop: Spacing.one,
  },
});
