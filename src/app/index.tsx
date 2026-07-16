import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { AmbientFallingIcons } from '@/components/ambient-falling-icons';
import { ONBOARDING_COMPLETE_KEY } from '@/constants/storage-keys';
import { useSoundEffect } from '@/hooks/use-sound-effect';

const MIN_VISIBLE_MS = 2400;
const FADE_DURATION = 900;

export default function SplashGate() {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.7);
  const hasRevealed = useRef(false);
  const playChime = useSoundEffect(require('@/assets/sounds/splash-chime.wav'));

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
    playChime();
    opacity.value = withTiming(1, { duration: FADE_DURATION, easing: Easing.out(Easing.quad) });
    scale.value = withSpring(1, { damping: 14, stiffness: 90, mass: 0.9 });
  }

  const contentStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={styles.container} onLayout={handleLayout}>
      <AmbientFallingIcons count={16} color="#FFFFFF" opacity={0.18} />
      <Animated.View style={[styles.content, contentStyle]}>
        <Image source={require('@/assets/images/logo.png')} style={styles.logo} contentFit="contain" />
        <Text style={styles.wordmark}>Nawyki</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A12',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    gap: 36,
  },
  logo: {
    width: 340,
    height: 340,
  },
  wordmark: {
    fontSize: 42,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
});
