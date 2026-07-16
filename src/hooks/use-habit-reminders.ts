import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Habit } from '@/hooks/use-habits';

const CHANNEL_ID = 'habit-reminders';

async function ensureAndroidChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Przypomnienia o nawykach',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export function useHabitReminders() {
  async function requestPermission(): Promise<boolean> {
    if (Platform.OS === 'web') return false;
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const requested = await Notifications.requestPermissionsAsync();
    return requested.granted;
  }

  async function scheduleReminder(habit: Habit, hour: number, minute: number): Promise<string | undefined> {
    if (Platform.OS === 'web') return undefined;
    await ensureAndroidChannel();
    if (habit.notificationId) {
      await Notifications.cancelScheduledNotificationAsync(habit.notificationId).catch(() => {});
    }
    return Notifications.scheduleNotificationAsync({
      content: { title: 'Nawyk', body: habit.name },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: CHANNEL_ID,
      },
    });
  }

  async function cancelReminder(notificationId?: string): Promise<void> {
    if (Platform.OS === 'web' || !notificationId) return;
    await Notifications.cancelScheduledNotificationAsync(notificationId).catch(() => {});
  }

  return { requestPermission, scheduleReminder, cancelReminder };
}
