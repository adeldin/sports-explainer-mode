import { useEffect, useState } from 'react';
import { View, Animated, Easing } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

// The red live dot, with a soft pulsing halo. The pulse stops when the system "reduce motion"
// setting is on. Decorative by default (it sits next to a LIVE label); pass accessibilityLabel to
// make it speak on its own.
//
// The pulse runs on React Native's Animated with the NATIVE driver (opacity and transform only),
// so after it starts no JavaScript runs per frame and the UI thread can go idle between frames.
// The earlier Reanimated loop kept a uiautomator screen dump waiting forever while a live game
// was on screen (seen on the Android emulator, 2026-11-28).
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
  const [p] = useState(() => new Animated.Value(0));
  const animate = pulse && !reduceMotion;

  useEffect(() => {
    if (!animate) { p.stopAnimation(); p.setValue(0); return; }
    p.setValue(0);
    const loop = Animated.loop(
      Animated.timing(p, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [animate, p]);

  const opacity = p.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] });
  const scale = p.interpolate({ inputRange: [0, 1], outputRange: [1, 2.4] });

  return (
    <View
      style={{ width: size, height: size }}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      importantForAccessibility={accessibilityLabel ? 'yes' : 'no-hide-descendants'}>
      <Animated.View
        style={{
          position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: c,
          opacity: animate ? opacity : 0, transform: [{ scale: animate ? scale : 1 }],
        }}
      />
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c }} />
    </View>
  );
}
