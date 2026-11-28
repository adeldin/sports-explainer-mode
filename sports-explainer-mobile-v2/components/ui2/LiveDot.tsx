import { useEffect } from 'react';
import { View } from 'react-native';
import Reanimated, {
  useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing, cancelAnimation, useReducedMotion,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

// The red live dot, with a soft pulsing halo. The pulse stops when the system "reduce motion"
// setting is on. Decorative by default (it sits next to a LIVE label); pass accessibilityLabel to
// make it speak on its own.
export interface LiveDotProps {
  size?: number;
  /** Default theme.live. */
  color?: string;
  /** Default true. */
  pulse?: boolean;
  accessibilityLabel?: string;
}

export default function LiveDot({ size = 8, color, pulse = true, accessibilityLabel }: LiveDotProps) {
  const { theme } = useTheme();
  const reduceMotion = useReducedMotion();
  const c = color ?? theme.live;
  const p = useSharedValue(0);
  const animate = pulse && !reduceMotion;

  useEffect(() => {
    if (!animate) { cancelAnimation(p); p.value = 0; return; }
    p.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.out(Easing.quad) }), -1, false);
    return () => cancelAnimation(p);
  }, [animate, p]);

  const halo = useAnimatedStyle(() => ({
    opacity: 0.55 * (1 - p.value),
    transform: [{ scale: 1 + 1.4 * p.value }],
  }));

  return (
    <View
      style={{ width: size, height: size }}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      importantForAccessibility={accessibilityLabel ? 'yes' : 'no-hide-descendants'}>
      <Reanimated.View
        style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: c }, halo]}
      />
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c }} />
    </View>
  );
}
