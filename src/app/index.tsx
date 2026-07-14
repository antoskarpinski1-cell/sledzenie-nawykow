import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { ONBOARDING_COMPLETE_KEY } from '@/constants/storage-keys';

const SPLASH_COLOR = '#208AEF';
const MIN_VISIBLE_MS = 1100;

export default function SplashGate() {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.85);
  const hasRevealed = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const [onboarded] = await Promise.all([
        AsyncStorage.getItem(ONBOARDING_COMPLETE_KEY),
        new Promise<void>((resolve) => setTimeout(resolve, MIN_VISIBLE_MS)),
      ]);
      if (cancelled) return;
      router.replace(onboarded === 'true' ? '/home' : '/onboarding/pick');
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleLayout() {
    if (hasRevealed.current) return;
    hasRevealed.current = true;
    SplashScreen.hideAsync();
    opacity.value = withTiming(1, { duration: 380, easing: Easing.out(Easing.quad) });
    scale.value = withTiming(1, { duration: 480, easing: Easing.out(Easing.quad) });
  }

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={styles.container} onLayout={handleLayout}>
      <Animated.View style={[styles.content, animatedStyle]}>
        <View style={styles.badge}>
          <Text style={styles.badgeMark}>✓</Text>
        </View>
        <Text style={styles.wordmark}>Nawyki</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SPLASH_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    gap: 16,
  },
  badge: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeMark: {
    fontSize: 48,
    fontWeight: '700',
    color: SPLASH_COLOR,
  },
  wordmark: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});
