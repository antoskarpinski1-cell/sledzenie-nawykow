import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const ACCENT = '#4ECDC4';

function RunningPersonScene() {
  const swing = useSharedValue(0);
  const blink = useSharedValue(1);

  useEffect(() => {
    swing.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 320, easing: Easing.inOut(Easing.quad) }),
        withTiming(-1, { duration: 320, easing: Easing.inOut(Easing.quad) }),
      ),
      -1,
      false,
    );
    blink.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2200 }),
        withTiming(0.08, { duration: 70 }),
        withTiming(1, { duration: 90 }),
      ),
      -1,
      false,
    );
  }, [swing, blink]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -Math.abs(swing.value) * 6 }],
  }));
  const leftLegStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${swing.value * 32}deg` }],
  }));
  const rightLegStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-swing.value * 32}deg` }],
  }));
  const leftArmStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-swing.value * 26}deg` }],
  }));
  const rightArmStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${swing.value * 26}deg` }],
  }));
  const eyeStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: blink.value }],
  }));

  return (
    <View style={styles.canvas}>
      <Animated.View style={[styles.runnerBody, bodyStyle]}>
        <View style={styles.runnerHead}>
          <View style={styles.eyeRow}>
            <Animated.View style={[styles.eye, eyeStyle]} />
            <Animated.View style={[styles.eye, eyeStyle]} />
          </View>
        </View>
        <View style={styles.torsoRow}>
          <Animated.View style={[styles.arm, leftArmStyle]} />
          <View style={styles.torso} />
          <Animated.View style={[styles.arm, rightArmStyle]} />
        </View>
        <View style={styles.legRow}>
          <Animated.View style={[styles.leg, leftLegStyle]} />
          <Animated.View style={[styles.leg, rightLegStyle]} />
        </View>
      </Animated.View>
    </View>
  );
}

const SALAD_AREA_WIDTH = 160;

const INGREDIENTS = [
  { color: '#FF6B6B', size: 14, offset: -42, radius: 7 },
  { color: '#2ECC71', size: 16, offset: -14, radius: 4 },
  { color: '#FFA502', size: 12, offset: 14, radius: 6 },
  { color: '#A29BFE', size: 13, offset: 42, radius: 6 },
];

function SaladScene() {
  return (
    <View style={styles.canvas}>
      <View style={styles.saladArea}>
        <View style={styles.bowlRim} />
        <View style={styles.bowl} />
        {INGREDIENTS.map((ingredient, index) => (
          <FallingIngredient key={index} ingredient={ingredient} index={index} />
        ))}
      </View>
    </View>
  );
}

function FallingIngredient({
  ingredient,
  index,
}: {
  ingredient: (typeof INGREDIENTS)[number];
  index: number;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      index * 420,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 520, easing: Easing.in(Easing.quad) }),
          withTiming(1, { duration: 140, easing: Easing.out(Easing.quad) }),
          withTiming(1, { duration: 900 }),
        ),
        -1,
        false,
      ),
    );
  }, [progress, index]);

  const animatedStyle = useAnimatedStyle(() => {
    const translateY = interpolate(progress.value, [0, 0.7, 0.78, 1], [-70, 4, -3, 4]);
    const scale = interpolate(progress.value, [0, 0.68, 0.76, 1], [1, 1, 1.18, 1]);
    const opacity = interpolate(progress.value, [0, 0.05, 0.95, 1], [0, 1, 1, 0]);
    return {
      transform: [{ translateY }, { scale }],
      opacity,
    };
  });

  return (
    <Animated.View
      style={[
        styles.ingredient,
        {
          left: SALAD_AREA_WIDTH / 2 + ingredient.offset - ingredient.size / 2,
          width: ingredient.size,
          height: ingredient.size,
          borderRadius: ingredient.radius,
          backgroundColor: ingredient.color,
        },
        animatedStyle,
      ]}
    />
  );
}

const SCENES = [RunningPersonScene, SaladScene];

export function LoadingScene() {
  const Scene = useMemo(() => SCENES[Math.floor(Math.random() * SCENES.length)], []);
  return <Scene />;
}

const styles = StyleSheet.create({
  canvas: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  runnerBody: {
    width: 100,
    height: 140,
    alignItems: 'center',
  },
  runnerHead: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  eye: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#0A0A12',
  },
  torsoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
  },
  torso: {
    width: 34,
    height: 52,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    marginTop: -4,
  },
  arm: {
    width: 10,
    height: 40,
    borderRadius: 5,
    backgroundColor: ACCENT,
    marginTop: 4,
    transformOrigin: 'top center',
  },
  legRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: -4,
  },
  leg: {
    width: 12,
    height: 54,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    transformOrigin: 'top center',
  },
  saladArea: {
    width: 160,
    height: 130,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  ingredient: {
    position: 'absolute',
    bottom: 34,
  },
  bowl: {
    width: 140,
    height: 56,
    borderBottomLeftRadius: 70,
    borderBottomRightRadius: 70,
    backgroundColor: '#D8B48A',
  },
  bowlRim: {
    position: 'absolute',
    bottom: 54,
    left: (SALAD_AREA_WIDTH - 148) / 2,
    width: 148,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EAC89C',
  },
});
