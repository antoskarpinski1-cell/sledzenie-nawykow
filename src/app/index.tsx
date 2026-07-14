import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { ONBOARDING_COMPLETE_KEY } from '@/constants/storage-keys';
import { useSoundEffect } from '@/hooks/use-sound-effect';

const MIN_VISIBLE_MS = 2400;
const ZOOM_DURATION = 1700;
const FADE_DURATION = 900;

export default function SplashGate() {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.55);
  const glow = useSharedValue(0.3);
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
    scale.value = withTiming(1, { duration: ZOOM_DURATION, easing: Easing.out(Easing.cubic) });
    glow.value = withTiming(1, { duration: ZOOM_DURATION, easing: Easing.out(Easing.quad) });
  }

  const contentStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + glow.value * 0.45,
    transform: [{ scale: 0.85 + glow.value * 0.3 }],
  }));

  return (
    <View style={styles.container} onLayout={handleLayout}>
      <Animated.View style={[styles.content, contentStyle]}>
        <View style={styles.frameWrap}>
          <Animated.View style={[styles.haloOuter, glowStyle]} />
          <View style={styles.haloInner} />
          <View style={styles.frame}>
            <Text style={styles.mark}>🔥</Text>
          </View>
        </View>
        <Text style={styles.wordmark}>Nawyki</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    gap: 22,
  },
  frameWrap: {
    width: 128,
    height: 128,
    alignItems: 'center',
    justifyContent: 'center',
  },
  haloOuter: {
    position: 'absolute',
    width: 176,
    height: 176,
    borderRadius: 88,
    backgroundColor: '#FFFFFF',
    opacity: 0.35,
  },
  haloInner: {
    position: 'absolute',
    width: 148,
    height: 148,
    borderRadius: 74,
    backgroundColor: '#FFFFFF',
    opacity: 0.18,
  },
  frame: {
    width: 112,
    height: 112,
    borderRadius: 28,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.95,
    shadowRadius: 18,
    elevation: 18,
  },
  mark: {
    fontSize: 52,
  },
  wordmark: {
    fontSize: 30,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 1,
    textShadowColor: '#FFFFFF',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
  },
});
