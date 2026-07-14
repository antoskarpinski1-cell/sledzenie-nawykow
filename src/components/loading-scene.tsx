import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

type Scene = {
  emoji: string;
  kind: 'bounce' | 'pulse' | 'sway';
};

const SCENES: Scene[] = [
  { emoji: '🏃', kind: 'bounce' },
  { emoji: '🥗', kind: 'pulse' },
  { emoji: '💧', kind: 'bounce' },
  { emoji: '🧘', kind: 'sway' },
  { emoji: '🍎', kind: 'pulse' },
];

export function LoadingScene() {
  const scene = useMemo(() => SCENES[Math.floor(Math.random() * SCENES.length)], []);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 650, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 650, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => {
    if (scene.kind === 'bounce') {
      return { transform: [{ translateY: -progress.value * 18 }] };
    }
    if (scene.kind === 'pulse') {
      return { transform: [{ scale: 1 + progress.value * 0.15 }] };
    }
    return { transform: [{ rotate: `${(progress.value - 0.5) * 16}deg` }] };
  });

  return (
    <View style={styles.container}>
      <Animated.Text style={[styles.emoji, animatedStyle]}>{scene.emoji}</Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 128,
  },
});
