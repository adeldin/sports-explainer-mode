import { ReactNode } from 'react';
import { View, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../lib/theme';
import { RADIUS } from './tokens';

// A block that is its own object: surface fill, 1px border, radius 22. Do not wrap everything in one.
export interface CardProps {
  children: ReactNode;
  /** Inner padding. Default 16; pass 0 for edge-to-edge content (a list, an image). */
  padding?: number;
  /** Hero and poster blocks use the larger 26 radius. */
  hero?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

export default function Card({ children, padding = 16, hero, onPress, accessibilityLabel, accessibilityHint, style }: CardProps) {
  const { theme } = useTheme();
  const base: ViewStyle = {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: hero ? RADIUS.poster : RADIUS.card,
    padding,
    overflow: 'hidden',
  };
  if (onPress) {
    return (
      <TouchableOpacity
        style={[base, style]}
        onPress={onPress}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}>
        {children}
      </TouchableOpacity>
    );
  }
  return (
    <View style={[base, style]} accessibilityLabel={accessibilityLabel}>
      {children}
    </View>
  );
}
