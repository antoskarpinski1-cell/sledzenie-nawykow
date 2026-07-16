import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const ICONS: (keyof typeof Ionicons.glyphMap)[] = [
  'water-outline',
  'walk-outline',
  'book-outline',
  'flower-outline',
  'moon-outline',
  'create-outline',
  'nutrition-outline',
  'barbell-outline',
  'heart-outline',
  'sparkles-outline',
];

type FallingPiece = {
  id: number;
  icon: (typeof ICONS)[number];
  left: number;
  size: number;
  duration: number;
  delay: number;
  rotationDeg: number;
};

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

type AmbientFallingIconsProps = {
  count?: number;
  color?: string;
  opacity?: number;
};

export function AmbientFallingIcons({ count = 16, color = '#FFFFFF', opacity = 0.16 }: AmbientFallingIconsProps) {
  const pieces = useMemo<FallingPiece[]>(
    () =>
      Array.from({ length: count }, (_, index) => ({
        id: index,
        icon: ICONS[index % ICONS.length],
        left: randomBetween(2, 92),
        size: randomBetween(22, 34),
        duration: randomBetween(5000, 9000),
        delay: randomBetween(0, 350),
        rotationDeg: randomBetween(-20, 20),
      })),
    [count],
  );

  return (
    <View style={[StyleSheet.absoluteFillObject, { pointerEvents: 'none' }]}>
      {pieces.map((piece) => (
        <FallingIconPiece key={piece.id} piece={piece} color={color} opacity={opacity} />
      ))}
    </View>
  );
}

function FallingIconPiece({ piece, color, opacity }: { piece: FallingPiece; color: string; opacity: number }) {
  const { height: screenHeight } = useWindowDimensions();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      piece.delay,
      withRepeat(withTiming(1, { duration: piece.duration, easing: Easing.linear }), -1, false),
    );
    // Piece params are fixed for the lifetime of this instance — only run once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const translateY = interpolate(progress.value, [0, 1], [-60, screenHeight + 60]);
    const pieceOpacity = interpolate(progress.value, [0, 0.12, 0.88, 1], [0, opacity, opacity, 0]);
    return {
      transform: [{ translateY }, { rotate: `${piece.rotationDeg}deg` }],
      opacity: pieceOpacity,
    };
  });

  return (
    <Animated.View style={[styles.piece, { left: `${piece.left}%` }, animatedStyle, { pointerEvents: 'none' }]}>
      <Ionicons name={piece.icon} size={piece.size} color={color} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
    top: 0,
  },
});
