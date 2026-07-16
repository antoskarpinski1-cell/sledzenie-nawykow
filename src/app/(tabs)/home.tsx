import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConfettiBurst } from '@/components/confetti-burst';
import { HabitRow } from '@/components/habit-row';
import { ProgressRing } from '@/components/progress-ring';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { GOLD, RING_GRADIENT } from '@/constants/palette';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { ONBOARDING_COMPLETE_KEY } from '@/constants/storage-keys';
import { useHabits } from '@/hooks/use-habits';
import { useHabitReminders } from '@/hooks/use-habit-reminders';
import { useSoundEffect } from '@/hooks/use-sound-effect';
import { useTheme } from '@/hooks/use-theme';

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export default function HomeScreen() {
  const { habits, loaded, incrementToday, decrementToday, deleteHabit, updateHabit, clearAll } = useHabits();
  const { requestPermission, scheduleReminder, cancelReminder } = useHabitReminders();
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [reminderEditingId, setReminderEditingId] = useState<string | null>(null);
  const theme = useTheme();
  const today = todayKey();

  const playCheckSound = useSoundEffect(require('@/assets/sounds/habit-check.wav'));
  const playUncheckSound = useSoundEffect(require('@/assets/sounds/habit-uncheck.wav'));
  const playDayComplete = useSoundEffect(require('@/assets/sounds/day-complete.wav'));

  const completedCount = habits.filter((habit) => habit.completedDates.includes(today)).length;
  const total = habits.length;
  const allDone = loaded && total > 0 && completedCount === total;

  const wasAllDoneRef = useRef(false);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!loaded) return;
    if (!initializedRef.current) {
      // Don't celebrate a habit set that was already complete when the screen mounted.
      wasAllDoneRef.current = allDone;
      initializedRef.current = true;
      return;
    }
    if (allDone && !wasAllDoneRef.current) {
      playDayComplete();
      setConfettiTrigger((n) => n + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    wasAllDoneRef.current = allDone;
  }, [allDone, loaded, playDayComplete]);

  function handleIncrement(id: string) {
    const habit = habits.find((item) => item.id === id);
    const target = habit?.targetPerDay ?? 1;
    const current = habit?.progress?.[today] ?? 0;
    if (current < target) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      playCheckSound();
    }
    incrementToday(id);
  }

  function handleDecrement(id: string) {
    const habit = habits.find((item) => item.id === id);
    const current = habit?.progress?.[today] ?? 0;
    if (current > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      playUncheckSound();
    }
    decrementToday(id);
  }

  async function handleDeleteHabit(id: string) {
    const habit = habits.find((item) => item.id === id);
    if (habit?.notificationId) {
      await cancelReminder(habit.notificationId);
    }
    deleteHabit(id);
  }

  async function openTimePicker(id: string) {
    const habit = habits.find((item) => item.id === id);
    const initial = new Date();
    initial.setHours(habit?.reminderTime?.hour ?? 20, habit?.reminderTime?.minute ?? 0, 0, 0);

    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: initial,
        mode: 'time',
        onChange: (_event, date) => {
          if (date) handleTimePicked(id, date.getHours(), date.getMinutes());
        },
      });
      return;
    }
    setReminderEditingId(id);
  }

  async function handleBellPress(id: string) {
    const habit = habits.find((item) => item.id === id);
    if (habit?.reminderTime) {
      if (habit.notificationId) {
        await cancelReminder(habit.notificationId);
      }
      updateHabit(id, { reminderTime: undefined, notificationId: undefined });
      return;
    }
    const granted = await requestPermission();
    if (!granted) return;
    await openTimePicker(id);
  }

  async function handleTimePicked(id: string, hour: number, minute: number) {
    const habit = habits.find((item) => item.id === id);
    if (!habit) return;
    const notificationId = await scheduleReminder(habit, hour, minute);
    updateHabit(id, { reminderTime: { hour, minute }, notificationId });
    setReminderEditingId(null);
  }

  async function handleRestartOnboarding() {
    clearAll();
    await AsyncStorage.removeItem(ONBOARDING_COMPLETE_KEY);
    router.replace('/');
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.headerRow}>
          <ThemedText type="title" style={styles.title}>
            Twoje Nawyki
          </ThemedText>
          {loaded && total > 0 && (
            <ProgressRing
              completed={completedCount}
              total={total}
              size={40}
              strokeWidth={4}
              gradientColors={RING_GRADIENT}
              completeColor={GOLD}
              bounceOnComplete
            />
          )}
        </ThemedView>

        <Pressable
          onPress={() => router.push('/add-habit')}
          style={[styles.addButton, { backgroundColor: theme.backgroundElement }]}>
          <Ionicons name="add-circle-outline" size={20} color={theme.text} />
          <ThemedText type="smallBold">Dodaj nawyk</ThemedText>
        </Pressable>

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
              count={item.progress?.[today] ?? 0}
              target={item.targetPerDay ?? 1}
              onIncrement={() => handleIncrement(item.id)}
              onDecrement={() => handleDecrement(item.id)}
              onDelete={() => handleDeleteHabit(item.id)}
              onBellPress={() => handleBellPress(item.id)}
              onReminderTextPress={() => openTimePicker(item.id)}
            />
          )}
        />

        <Pressable onPress={handleRestartOnboarding} style={styles.restartLink}>
          <ThemedText type="small" themeColor="textSecondary">
            Wybierz nawyki od nowa
          </ThemedText>
        </Pressable>
      </SafeAreaView>
      <ConfettiBurst trigger={confettiTrigger} />

      {reminderEditingId && Platform.OS === 'ios' && (
        <Modal transparent animationType="fade">
          <View style={styles.pickerBackdrop}>
            <ThemedView type="backgroundElement" style={styles.pickerSheet}>
              <DateTimePicker
                value={(() => {
                  const habit = habits.find((item) => item.id === reminderEditingId);
                  const date = new Date();
                  date.setHours(habit?.reminderTime?.hour ?? 20, habit?.reminderTime?.minute ?? 0, 0, 0);
                  return date;
                })()}
                mode="time"
                display="spinner"
                onChange={(_event, date) => {
                  if (date) handleTimePicked(reminderEditingId, date.getHours(), date.getMinutes());
                }}
              />
              <Pressable
                onPress={() => setReminderEditingId(null)}
                style={[styles.pickerDone, { backgroundColor: theme.text }]}>
                <ThemedText themeColor="background" type="smallBold">
                  Gotowe
                </ThemedText>
              </Pressable>
            </ThemedView>
          </View>
        </Modal>
      )}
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
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
  title: {
    flexShrink: 1,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.two,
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
  pickerBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  pickerSheet: {
    padding: Spacing.four,
    borderTopLeftRadius: Spacing.four,
    borderTopRightRadius: Spacing.four,
    alignItems: 'center',
    gap: Spacing.three,
  },
  pickerDone: {
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
  },
});
