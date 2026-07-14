import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { PENDING_HABITS_KEY } from '@/constants/storage-keys';
import { useTheme } from '@/hooks/use-theme';

const SUGGESTED_HABITS = [
  { emoji: '💧', name: 'Pij wodę' },
  { emoji: '🏃', name: 'Aktywność fizyczna' },
  { emoji: '📖', name: 'Czytanie' },
  { emoji: '🧘', name: 'Medytacja' },
  { emoji: '😴', name: 'Wcześniej spać' },
  { emoji: '📝', name: 'Dziennik' },
  { emoji: '🥗', name: 'Zdrowe odżywianie' },
  { emoji: '💪', name: 'Trening siłowy' },
  { emoji: '🚶', name: 'Spacer' },
  { emoji: '📵', name: 'Mniej ekranu' },
  { emoji: '🙏', name: 'Wdzięczność' },
  { emoji: '💰', name: 'Oszczędzanie' },
  { emoji: '🎯', name: 'Planowanie dnia' },
  { emoji: '🧹', name: 'Sprzątanie' },
  { emoji: '🎨', name: 'Kreatywność' },
];

export default function PickHabitsScreen() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const theme = useTheme();

  function toggle(name: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return next;
    });
  }

  async function handleContinue() {
    await AsyncStorage.setItem(PENDING_HABITS_KEY, JSON.stringify([...selected]));
    router.push('/onboarding/loading');
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title" style={styles.title}>
          Wybierz nawyki
        </ThemedText>
        <ThemedText themeColor="textSecondary">
          Wybierz 3-4 nawyki, którymi chcesz zająć się na początek. Więcej dodasz później.
        </ThemedText>

        <FlatList
          data={SUGGESTED_HABITS}
          keyExtractor={(item) => item.name}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const isSelected = selected.has(item.name);
            return (
              <Pressable style={styles.cellWrapper} onPress={() => toggle(item.name)}>
                <ThemedView
                  type={isSelected ? 'backgroundSelected' : 'backgroundElement'}
                  style={[styles.cell, isSelected && { borderColor: theme.text }]}>
                  <ThemedText style={styles.emoji}>{item.emoji}</ThemedText>
                  <ThemedText type="small" style={styles.cellText}>
                    {item.name}
                  </ThemedText>
                </ThemedView>
              </Pressable>
            );
          }}
        />

        <ThemedText type="small" themeColor="textSecondary" style={styles.counter}>
          Wybrano: {selected.size}
        </ThemedText>

        <Pressable
          disabled={selected.size === 0}
          onPress={handleContinue}
          style={[
            styles.continueButton,
            { backgroundColor: theme.text, opacity: selected.size === 0 ? 0.4 : 1 },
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
  cellWrapper: {
    flex: 1,
  },
  cell: {
    borderRadius: Spacing.three,
    borderWidth: 2,
    borderColor: 'transparent',
    padding: Spacing.three,
    alignItems: 'center',
    gap: Spacing.one,
  },
  emoji: {
    fontSize: 28,
  },
  cellText: {
    textAlign: 'center',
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
