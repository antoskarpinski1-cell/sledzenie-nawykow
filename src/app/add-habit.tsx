import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ColorSwatchPicker } from '@/components/color-swatch-picker';
import { HabitOption } from '@/components/habit-option';
import { IconPicker } from '@/components/icon-picker';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ACCENT_SWATCHES } from '@/constants/palette';
import { ICON_PALETTE } from '@/constants/icon-palette';
import { SUGGESTED_HABITS, type SuggestedHabit } from '@/constants/suggested-habits';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useHabits } from '@/hooks/use-habits';
import { useTheme } from '@/hooks/use-theme';

type Mode = 'suggested' | 'custom';

const MAX_HABITS = 15;

// Ranks not-yet-added suggestions by how many of the user's current habits share
// their category — so picking more habits nudges future suggestions toward the
// same themes instead of always showing the same fixed catalog order.
function rankByExistingCategories(available: SuggestedHabit[], existingNames: Set<string>) {
  const categoryCounts: Partial<Record<string, number>> = {};
  for (const suggestion of SUGGESTED_HABITS) {
    if (existingNames.has(suggestion.name.trim().toLowerCase())) {
      categoryCounts[suggestion.category] = (categoryCounts[suggestion.category] ?? 0) + 1;
    }
  }
  return [...available].sort((a, b) => (categoryCounts[b.category] ?? 0) - (categoryCounts[a.category] ?? 0));
}

export default function AddHabitScreen() {
  const { habits, addHabit } = useHabits();
  const theme = useTheme();
  const [mode, setMode] = useState<Mode>('suggested');

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [targets, setTargets] = useState<Record<string, number>>({});

  const [customName, setCustomName] = useState('');
  const [customTarget, setCustomTarget] = useState(1);
  const [customUnit, setCustomUnit] = useState('');
  const [customIcon, setCustomIcon] = useState<(typeof ICON_PALETTE)[number] | null>(null);
  const [customAccent, setCustomAccent] = useState<string>(ACCENT_SWATCHES[0]);

  const existingNames = new Set(habits.map((habit) => habit.name.trim().toLowerCase()));
  const availableSuggestions = rankByExistingCategories(
    SUGGESTED_HABITS.filter((item) => !existingNames.has(item.name.trim().toLowerCase())),
    existingNames,
  );

  function toggleSuggestion(item: SuggestedHabit) {
    const wasSelected = selected.has(item.name);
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
      setTargets((prev) => ({ ...prev, [item.name]: prev[item.name] ?? item.countable!.defaultTarget }));
    }
  }

  function adjustSuggestionTarget(item: SuggestedHabit, delta: number) {
    if (!item.countable) return;
    setTargets((prev) => {
      const current = prev[item.name] ?? item.countable!.defaultTarget;
      const next = Math.min(item.countable!.max, Math.max(item.countable!.min, current + delta));
      return { ...prev, [item.name]: next };
    });
  }

  function handleAddSuggested() {
    if (habits.length + selected.size > MAX_HABITS) {
      Alert.alert(
        'Limit nawyków',
        `Możesz śledzić maksymalnie ${MAX_HABITS} nawyków naraz. Odznacz kilka pozycji albo usuń istniejący nawyk, aby zrobić miejsce.`,
      );
      return;
    }
    for (const name of selected) {
      const suggestion = SUGGESTED_HABITS.find((item) => item.name === name);
      if (!suggestion) continue;
      addHabit({
        name: suggestion.name,
        icon: suggestion.icon,
        accent: suggestion.accent,
        targetPerDay: suggestion.countable ? targets[name] ?? suggestion.countable.defaultTarget : undefined,
        unit: suggestion.countable?.unit,
      });
    }
    router.back();
  }

  function handleAddCustom() {
    if (!customName.trim() || !customIcon) return;
    if (habits.length >= MAX_HABITS) {
      Alert.alert('Limit nawyków', `Możesz śledzić maksymalnie ${MAX_HABITS} nawyków naraz.`);
      return;
    }
    addHabit({
      name: customName,
      icon: customIcon,
      accent: customAccent,
      targetPerDay: customTarget > 1 ? customTarget : undefined,
      unit: customTarget > 1 ? customUnit.trim() || undefined : undefined,
    });
    router.back();
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="chevron-back" size={26} color={theme.text} />
          </Pressable>
          <ThemedText type="subtitle">Dodaj nawyk</ThemedText>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.segmentRow}>
          <Pressable
            onPress={() => setMode('suggested')}
            style={[styles.segment, mode === 'suggested' && { backgroundColor: theme.text }]}>
            <ThemedText type="smallBold" themeColor={mode === 'suggested' ? 'background' : 'textSecondary'}>
              Sugerowane
            </ThemedText>
          </Pressable>
          <Pressable
            onPress={() => setMode('custom')}
            style={[styles.segment, mode === 'custom' && { backgroundColor: theme.text }]}>
            <ThemedText type="smallBold" themeColor={mode === 'custom' ? 'background' : 'textSecondary'}>
              Własny
            </ThemedText>
          </Pressable>
        </View>

        {mode === 'suggested' ? (
          <>
            <FlatList
              data={availableSuggestions}
              keyExtractor={(item) => item.name}
              numColumns={2}
              columnWrapperStyle={styles.row}
              contentContainerStyle={styles.list}
              ListEmptyComponent={
                <ThemedText themeColor="textSecondary" style={styles.emptyText}>
                  Wszystkie sugerowane nawyki są już na Twojej liście.
                </ThemedText>
              }
              renderItem={({ item }) => (
                <HabitOption
                  icon={item.icon}
                  accent={item.accent}
                  name={item.name}
                  isSelected={selected.has(item.name)}
                  onToggle={() => toggleSuggestion(item)}
                  countable={item.countable}
                  target={targets[item.name] ?? item.countable?.defaultTarget}
                  onAdjustTarget={(delta) => adjustSuggestionTarget(item, delta)}
                />
              )}
            />
            <Pressable
              disabled={selected.size === 0}
              onPress={handleAddSuggested}
              style={[styles.submitButton, { backgroundColor: theme.text, opacity: selected.size === 0 ? 0.4 : 1 }]}>
              <ThemedText themeColor="background" type="smallBold">
                Dodaj wybrane{selected.size > 0 ? ` (${selected.size})` : ''}
              </ThemedText>
            </Pressable>
          </>
        ) : (
          <View style={styles.customForm}>
            <TextInput
              value={customName}
              onChangeText={setCustomName}
              placeholder="Nazwa nawyku"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]}
            />

            <View style={styles.stepperRow}>
              <ThemedText type="small" themeColor="textSecondary">
                Cel dzienny
              </ThemedText>
              <View style={styles.stepper}>
                <Pressable
                  hitSlop={8}
                  onPress={() => setCustomTarget((t) => Math.max(1, t - 1))}
                  style={[styles.stepperButton, { borderColor: theme.textSecondary }]}>
                  <ThemedText type="smallBold">−</ThemedText>
                </Pressable>
                <ThemedText style={styles.stepperValue}>{customTarget}x</ThemedText>
                <Pressable
                  hitSlop={8}
                  onPress={() => setCustomTarget((t) => Math.min(20, t + 1))}
                  style={[styles.stepperButton, { borderColor: theme.textSecondary }]}>
                  <ThemedText type="smallBold">+</ThemedText>
                </Pressable>
              </View>
            </View>

            {customTarget > 1 && (
              <TextInput
                value={customUnit}
                onChangeText={setCustomUnit}
                placeholder="Jednostka (opcjonalnie, np. szklanki)"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]}
              />
            )}

            <ThemedText type="small" themeColor="textSecondary">
              Ikona
            </ThemedText>
            <IconPicker icons={ICON_PALETTE} selected={customIcon} accent={customAccent} onSelect={setCustomIcon} />

            <ThemedText type="small" themeColor="textSecondary">
              Kolor
            </ThemedText>
            <ColorSwatchPicker colors={ACCENT_SWATCHES} selected={customAccent} onSelect={setCustomAccent} />

            <Pressable
              disabled={!customName.trim() || !customIcon}
              onPress={handleAddCustom}
              style={[
                styles.submitButton,
                { backgroundColor: theme.text, opacity: !customName.trim() || !customIcon ? 0.4 : 1 },
              ]}>
              <ThemedText themeColor="background" type="smallBold">
                Dodaj
              </ThemedText>
            </Pressable>
          </View>
        )}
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
    gap: Spacing.three,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.three,
  },
  headerSpacer: {
    width: 26,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: Spacing.one,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
  },
  list: {
    gap: Spacing.two,
    paddingVertical: Spacing.two,
  },
  row: {
    gap: Spacing.two,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: Spacing.five,
  },
  submitButton: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    marginBottom: Spacing.three,
  },
  customForm: {
    flex: 1,
    gap: Spacing.two,
  },
  input: {
    fontSize: 16,
    padding: Spacing.three,
    borderRadius: Spacing.two,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.one,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  stepperButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    minWidth: 32,
    textAlign: 'center',
  },
});
