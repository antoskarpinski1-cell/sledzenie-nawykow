import { Ionicons } from '@expo/vector-icons';
import { useEffect, useId, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type ProgressRingProps = {
  completed: number;
  total: number;
  size?: number;
  strokeWidth?: number;
  /** While incomplete, draw the progress stroke with this 2-stop gradient instead of theme.text. */
  gradientColors?: readonly [string, string];
  /** Once completed >= total, switch the stroke to this solid color instead of the gradient/theme color. */
  completeColor?: string;
  /** Play a small scale bounce the moment the ring becomes complete. */
  bounceOnComplete?: boolean;
  /** Once complete, show this icon in the center instead of the "X/Y" label. */
  completeIcon?: keyof typeof Ionicons.glyphMap;
  /** Color of completeIcon. Defaults to theme.background (for contrast against completeColor). */
  completeIconColor?: string;
};

export function ProgressRing({
  completed,
  total,
  size = 56,
  strokeWidth = 5,
  gradientColors,
  completeColor,
  bounceOnComplete = false,
  completeIcon,
  completeIconColor,
}: ProgressRingProps) {
  const theme = useTheme();
  const gradientId = useId();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.min(1, Math.max(0, completed / total)) : 0;
  const isComplete = total > 0 && completed >= total;

  const progress = useSharedValue(0);
  const bounce = useSharedValue(1);
  const wasCompleteRef = useRef(isComplete);

  useEffect(() => {
    progress.value = withTiming(ratio, { duration: 400, easing: Easing.out(Easing.cubic) });
  }, [ratio, progress]);

  useEffect(() => {
    if (bounceOnComplete && isComplete && !wasCompleteRef.current) {
      bounce.value = withSequence(
        withTiming(1.18, { duration: 150, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 200, easing: Easing.out(Easing.quad) }),
      );
    }
    wasCompleteRef.current = isComplete;
  }, [isComplete, bounceOnComplete, bounce]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  const bounceStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bounce.value }],
  }));

  const strokeColor = isComplete ? (completeColor ?? theme.text) : gradientColors ? `url(#${gradientId})` : theme.text;

  return (
    <Animated.View style={[{ width: size, height: size }, bounceStyle]}>
      <Svg width={size} height={size}>
        {gradientColors && (
          <Defs>
            <LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor={gradientColors[0]} />
              <Stop offset="100%" stopColor={gradientColors[1]} />
            </LinearGradient>
          </Defs>
        )}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.backgroundElement}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          animatedProps={animatedProps}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={StyleSheet.absoluteFillObject}>
        <View style={styles.center}>
          {isComplete && completeIcon ? (
            <Ionicons name={completeIcon} size={size * 0.5} color={completeIconColor ?? theme.background} />
          ) : total > 1 ? (
            <ThemedText type="small" style={styles.label}>
              {completed}/{total}
            </ThemedText>
          ) : null}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12,
    lineHeight: 14,
  },
});
