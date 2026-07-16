import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function FriendsScreen() {
  const theme = useTheme();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.center}>
          <View style={[styles.iconCircle, { backgroundColor: theme.backgroundElement }]}>
            <Ionicons name="people-outline" size={40} color={theme.textSecondary} />
          </View>
          <ThemedText type="subtitle" style={styles.heading}>
            Znajomi
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.description}>
            Dodawanie znajomych i wspólne wyzwania pojawią się wkrótce — ta funkcja wymaga konta.
          </ThemedText>
        </View>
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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  iconCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  heading: {
    textAlign: 'center',
  },
  description: {
    textAlign: 'center',
    paddingHorizontal: Spacing.four,
  },
});
