import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ColorSwatchPicker } from '@/components/color-swatch-picker';
import { IconPicker } from '@/components/icon-picker';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ACCENT_SWATCHES } from '@/constants/palette';
import { ICON_PALETTE } from '@/constants/icon-palette';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useHabits } from '@/hooks/use-habits';
import { useHabitReminders } from '@/hooks/use-habit-reminders';
import { useTheme } from '@/hooks/use-theme';

export default function EditHabitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { habits, updateHabit, deleteHabit } = useHabits();
  const { cancelReminder } = useHabitReminders();
  const theme = useTheme();

  const habit = habits.find((item) => item.id === id);

  const [name, setName] = useState(habit?.name ?? '');
  const [description, setDescription] = useState(habit?.description ?? '');
  const [target, setTarget] = useState(habit?.targetPerDay ?? 1);
  const [unit, setUnit] = useState(habit?.unit ?? '');
  const [icon, setIcon] = useState<(typeof ICON_PALETTE)[number] | null>(habit?.icon ?? null);
  const [accent, setAccent] = useState<string>(habit?.accent ?? ACCENT_SWATCHES[0]);

  if (!habit) {
    return (
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <ThemedText themeColor="textSecondary" style={styles.notFound}>
            Nie znaleziono nawyku.
          </ThemedText>
        </SafeAreaView>
      </ThemedView>
    );
  }

  function handleSave() {
    if (!name.trim() || !icon) return;
    updateHabit(habit!.id, {
      name: name.trim(),
      description: description.trim() || undefined,
      icon,
      accent,
      targetPerDay: target > 1 ? target : undefined,
      unit: target > 1 ? unit.trim() || undefined : undefined,
    });
    router.back();
  }

  function handleDelete() {
    Alert.alert('Usuń nawyk', `Czy na pewno chcesz usunąć „${habit!.name}"?`, [
      { text: 'Anuluj', style: 'cancel' },
      {
        text: 'Usuń',
        style: 'destructive',
        onPress: async () => {
          if (habit!.notificationId) {
            await cancelReminder(habit!.notificationId);
          }
          deleteHabit(habit!.id);
          router.back();
        },
      },
    ]);
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Ionicons name="chevron-back" size={26} color={theme.text} />
          </Pressable>
          <ThemedText type="subtitle">Edytuj nawyk</ThemedText>
          <Pressable onPress={handleDelete} hitSlop={8}>
            <Ionicons name="trash-outline" size={22} color="#FF6B6B" />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>
          <ThemedText type="small" themeColor="textSecondary">
            Nazwa
          </ThemedText>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Nazwa nawyku"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]}
          />

          <ThemedText type="small" themeColor="textSecondary">
            Opis (opcjonalnie)
          </ThemedText>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Np. dlaczego ten nawyk jest dla Ciebie ważny"
            placeholderTextColor={theme.textSecondary}
            multiline
            numberOfLines={3}
            style={[styles.input, styles.textArea, { color: theme.text, backgroundColor: theme.backgroundElement }]}
          />

          <View style={styles.stepperRow}>
            <ThemedText type="small" themeColor="textSecondary">
              Cel dzienny
            </ThemedText>
            <View style={styles.stepper}>
              <Pressable
                hitSlop={8}
                onPress={() => setTarget((t) => Math.max(1, t - 1))}
                style={[styles.stepperButton, { borderColor: theme.textSecondary }]}>
                <ThemedText type="smallBold">−</ThemedText>
              </Pressable>
              <ThemedText style={styles.stepperValue}>{target}x</ThemedText>
              <Pressable
                hitSlop={8}
                onPress={() => setTarget((t) => Math.min(20, t + 1))}
                style={[styles.stepperButton, { borderColor: theme.textSecondary }]}>
                <ThemedText type="smallBold">+</ThemedText>
              </Pressable>
            </View>
          </View>

          {target > 1 && (
            <TextInput
              value={unit}
              onChangeText={setUnit}
              placeholder="Jednostka (opcjonalnie, np. szklanki)"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]}
            />
          )}

          <ThemedText type="small" themeColor="textSecondary">
            Ikona
          </ThemedText>
          <IconPicker icons={ICON_PALETTE} selected={icon} accent={accent} onSelect={setIcon} />

          <ThemedText type="small" themeColor="textSecondary">
            Kolor
          </ThemedText>
          <ColorSwatchPicker colors={ACCENT_SWATCHES} selected={accent} onSelect={setAccent} />

          <Pressable
            disabled={!name.trim() || !icon}
            onPress={handleSave}
            style={[styles.saveButton, { backgroundColor: theme.text, opacity: !name.trim() || !icon ? 0.4 : 1 }]}>
            <ThemedText themeColor="background" type="smallBold">
              Zapisz zmiany
            </ThemedText>
          </Pressable>
        </ScrollView>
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
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.three,
    marginBottom: Spacing.two,
  },
  notFound: {
    textAlign: 'center',
    marginTop: Spacing.five,
  },
  form: {
    gap: Spacing.two,
    paddingBottom: Spacing.six,
  },
  input: {
    fontSize: 16,
    padding: Spacing.three,
    borderRadius: Spacing.two,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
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
  saveButton: {
    alignItems: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
    marginTop: Spacing.three,
  },
});
