import { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

const FALL_PIECE_COUNT = 36;
const SIDE_PIECE_COUNT = 20;
const PALETTE = ['#FF6B6B', '#4ECDC4', '#FFD93D', '#6C5CE7', '#1DD3B0', '#FF9F43'];
// Total time any piece could still be animating (max delay + max duration), plus
// a small margin — the whole burst is force-unmounted after this so nothing
// lingers, but every piece gets to fully play out its slower, chunkier arc first.
const MAX_LIFETIME_MS = 4800;

type FallPiece = {
  kind: 'fall';
  id: number;
  color: string;
  left: number;
  size: number;
  rotationDeg: number;
  duration: number;
  delay: number;
  driftX: number;
  spinDirection: 1 | -1;
};

type CannonPiece = {
  kind: 'left' | 'right';
  id: number;
  color: string;
  size: number;
  rotationDeg: number;
  duration: number;
  delay: number;
  distance: number; // % of screen width to travel horizontally
  peakHeight: number; // % of screen height to rise before falling
  startBottom: number; // % offset from the bottom edge
  spinDirection: 1 | -1;
};

type ConfettiPiece = FallPiece | CannonPiece;

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function generatePieces(seed: number): ConfettiPiece[] {
  const fall: FallPiece[] = Array.from({ length: FALL_PIECE_COUNT }, (_, index) => ({
    kind: 'fall',
    id: seed * 10000 + index,
    color: PALETTE[index % PALETTE.length],
    left: randomBetween(0, 100),
    size: randomBetween(12, 20),
    rotationDeg: randomBetween(0, 360),
    duration: randomBetween(3200, 4200),
    delay: randomBetween(0, 300),
    driftX: randomBetween(-50, 50),
    spinDirection: Math.random() > 0.5 ? 1 : -1,
  }));

  const makeSide = (kind: 'left' | 'right', offset: number): CannonPiece[] =>
    Array.from({ length: SIDE_PIECE_COUNT }, (_, index) => ({
      kind,
      id: seed * 10000 + offset + index,
      color: PALETTE[index % PALETTE.length],
      size: randomBetween(12, 20),
      rotationDeg: randomBetween(0, 360),
      duration: randomBetween(2600, 3600),
      delay: randomBetween(0, 300),
      distance: randomBetween(45, 100),
      peakHeight: randomBetween(35, 75),
      startBottom: randomBetween(0, 18),
      spinDirection: Math.random() > 0.5 ? 1 : -1,
    }));

  return [...fall, ...makeSide('left', 5000), ...makeSide('right', 7500)];
}

type ConfettiBurstProps = {
  trigger: number;
};

export function ConfettiBurst({ trigger }: ConfettiBurstProps) {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (trigger === 0) return;
    setPieces(generatePieces(trigger));
    setActive(true);
    const timeout = setTimeout(() => setActive(false), MAX_LIFETIME_MS);
    return () => clearTimeout(timeout);
  }, [trigger]);

  if (!active || pieces.length === 0) {
    return null;
  }

  return (
    <View style={[StyleSheet.absoluteFillObject, { pointerEvents: 'none' }]}>
      {pieces.map((piece) =>
        piece.kind === 'fall' ? (
          <FallPieceView key={piece.id} piece={piece} />
        ) : (
          <CannonPieceView key={piece.id} piece={piece} />
        ),
      )}
    </View>
  );
}

function FallPieceView({ piece }: { piece: FallPiece }) {
  const { height: screenHeight } = useWindowDimensions();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(piece.delay, withTiming(1, { duration: piece.duration, easing: Easing.linear }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const translateY = interpolate(progress.value, [0, 1], [-40, screenHeight + 40]);
    const translateX = interpolate(progress.value, [0, 1], [0, piece.driftX]);
    const rotate = piece.rotationDeg + progress.value * 360 * piece.spinDirection;
    // Stay fully visible for almost the whole fall, then vanish quickly at the end
    // instead of a long fade — matches "momentalnie znikną" (vanish suddenly).
    const opacity = interpolate(progress.value, [0, 0.9, 1], [1, 1, 0]);
    return {
      transform: [{ translateY }, { translateX }, { rotate: `${rotate}deg` }],
      opacity,
    };
  });

  return (
    <Animated.View
      style={[
        styles.piece,
        {
          left: `${piece.left}%`,
          top: 0,
          width: piece.size,
          height: piece.size,
          backgroundColor: piece.color,
          borderRadius: piece.size * 0.2,
        },
        animatedStyle,
        { pointerEvents: 'none' },
      ]}
    />
  );
}

function CannonPieceView({ piece }: { piece: CannonPiece }) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const progress = useSharedValue(0);

  useEffect(() => {
    // Linear driving timing — the up/down arc shape comes entirely from the
    // interpolate keyframes below, not from easing warping how time is spent.
    // (Easing here previously made the "up" phase rush by in a few ms before an
    // apparently-instant drop — this is the fix for that.)
    progress.value = withDelay(piece.delay, withTiming(1, { duration: piece.duration, easing: Easing.linear }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const distancePx = (piece.distance / 100) * screenWidth;
  const peakPx = (piece.peakHeight / 100) * screenHeight;

  const animatedStyle = useAnimatedStyle(() => {
    const signedDistance = piece.kind === 'left' ? distancePx : -distancePx;
    const translateX = interpolate(progress.value, [0, 1], [0, signedDistance]);
    const translateY = interpolate(progress.value, [0, 0.35, 1], [0, -peakPx, peakPx * 1.4]);
    const rotate = piece.rotationDeg + progress.value * 360 * piece.spinDirection;
    const opacity = interpolate(progress.value, [0, 0.05, 0.92, 1], [0, 1, 1, 0]);
    return {
      transform: [{ translateX }, { translateY }, { rotate: `${rotate}deg` }],
      opacity,
    };
  });

  return (
    <Animated.View
      style={[
        styles.piece,
        piece.kind === 'left' ? { left: 0 } : { right: 0 },
        {
          bottom: `${piece.startBottom}%`,
          width: piece.size,
          height: piece.size,
          backgroundColor: piece.color,
          borderRadius: piece.size * 0.2,
        },
        animatedStyle,
        { pointerEvents: 'none' },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
  },
});
