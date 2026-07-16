import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

const ACCENT = '#4ECDC4';

type LoadingGearProps = {
  size?: number;
};

export function LoadingGear({ size = 56 }: LoadingGearProps) {
  const rotation = useSharedValue(0);
  const rotationSmall = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(withTiming(360, { duration: 3200, easing: Easing.linear }), -1, false);
    rotationSmall.value = withRepeat(withTiming(-360, { duration: 2000, easing: Easing.linear }), -1, false);
  }, [rotation, rotationSmall]);

  const mainStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));
  const smallStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotationSmall.value}deg` }],
  }));

  return (
    <View style={{ width: size * 1.3, height: size * 1.1, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={mainStyle}>
        <Ionicons name="cog-outline" size={size} color="#FFFFFF" />
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', right: 0, bottom: 0 }, smallStyle]}>
        <Ionicons name="cog-outline" size={size * 0.5} color={ACCENT} />
      </Animated.View>
    </View>
  );
}
