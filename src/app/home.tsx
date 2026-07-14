import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HabitRow } from '@/components/habit-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { ONBOARDING_COMPLETE_KEY } from '@/constants/storage-keys';
import { HABITS_STORAGE_KEY, useHabits } from '@/hooks/use-habits';
import { useTheme } from '@/hooks/use-theme';

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export default function HomeScreen() {
  const { habits, loaded, addHabit, toggleToday, deleteHabit } = useHabits();
  const [newHabitName, setNewHabitName] = useState('');
  const theme = useTheme();
  const today = todayKey();

  function handleAdd() {
    addHabit(newHabitName);
    setNewHabitName('');
  }

  async function handleRestartOnboarding() {
    await AsyncStorage.multiRemove([ONBOARDING_COMPLETE_KEY, HABITS_STORAGE_KEY]);
    router.replace('/');
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title" style={styles.title}>
          Nawyki
        </ThemedText>

        <ThemedView type="backgroundElement" style={styles.addRow}>
          <TextInput
            value={newHabitName}
            onChangeText={setNewHabitName}
            onSubmitEditing={handleAdd}
            placeholder="Nowy nawyk, np. Medytacja"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text }]}
            returnKeyType="done"
          />
          <Pressable
            onPress={handleAdd}
            style={[styles.addButton, { backgroundColor: theme.text }]}>
            <ThemedText themeColor="background" type="smallBold">
              Dodaj
            </ThemedText>
          </Pressable>
        </ThemedView>

        {loaded && habits.length === 0 && (
          <ThemedText themeColor="textSecondary" style={styles.emptyText}>
            Brak nawyków. Dodaj pierwszy powyżej.
          </ThemedText>
        )}

        <FlatList
          data={habits}
          keyExtractor={(habit) => habit.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <HabitRow
              habit={item}
              doneToday={item.completedDates.includes(today)}
              onToggle={() => toggleToday(item.id)}
              onDelete={() => deleteHabit(item.id)}
            />
          )}
        />

        <Pressable onPress={handleRestartOnboarding} style={styles.restartLink}>
          <ThemedText type="small" themeColor="textSecondary">
            Wybierz nawyki od nowa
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
    gap: Spacing.three,
  },
  title: {
    marginTop: Spacing.three,
  },
  addRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    padding: Spacing.two,
    borderRadius: Spacing.three,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
  },
  addButton: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: Spacing.five,
  },
  list: {
    gap: Spacing.two,
    paddingBottom: Spacing.five,
  },
  restartLink: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
  },
});
