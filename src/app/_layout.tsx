import { Ionicons } from '@expo/vector-icons';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';

import { HabitsProvider } from '@/hooks/use-habits';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ ...Ionicons.font });

  // Icon glyphs are a font on native and must finish loading before first
  // paint, or icons silently render blank — hold the native splash screen
  // (already prevented from auto-hiding above) until that's done.
  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <ThemeProvider value={DarkTheme}>
      <HabitsProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </HabitsProvider>
    </ThemeProvider>
  );
}
