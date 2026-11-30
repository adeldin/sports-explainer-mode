import { ReactNode } from 'react';
import { View, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme, Theme } from '../../lib/theme';
import T from './T';
import { FONT, RADIUS, withAlpha } from './tokens';

// A small fully-round label or filter. `tone` picks the colour family:
// neutral (surface), accent (orange, an action), marker (yellow, "explainable"), live (red).
export type PillTone = 'neutral' | 'accent' | 'marker' | 'live';

export interface PillProps {
  label: string;
  tone?: PillTone;
  /** Filled (strong) instead of the soft tinted look. A selected filter is filled. */
  active?: boolean;
  /** Drawn before the label (a LiveDot, an icon). */
  leading?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

function colours(t: Theme, tone: PillTone, active: boolean) {
  switch (tone) {
    case 'accent': return active
      ? { bg: t.accent, border: t.accent, text: 'onAccent' as const }
      : { bg: withAlpha(t.accent, 0.14), border: withAlpha(t.accent, 0.35), text: 'accent' as const };
    case 'marker': return active
      ? { bg: t.marker, border: t.marker, text: 'onMarker' as const }
      : { bg: withAlpha(t.marker, 0.16), border: withAlpha(t.marker, 0.4), text: 'marker' as const };
    case 'live': return active
      ? { bg: t.live, border: t.live, text: 'onAccent' as const }
      : { bg: withAlpha(t.live, 0.14), border: withAlpha(t.live, 0.35), text: 'live' as const };
    default: return active
      ? { bg: t.surfaceActive, border: t.accent, text: 'primary' as const }
      : { bg: t.surface, border: t.border, text: 'secondary' as const };
  }
}

export default function Pill({ label, tone = 'neutral', active = false, leading, onPress, accessibilityLabel, style }: PillProps) {
  const { theme } = useTheme();
  const c = colours(theme, tone, active);
  const box: ViewStyle = {
    flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.pill,
    backgroundColor: c.bg, borderWidth: 1, borderColor: c.border,
  };
  const content = (
    <>
      {leading}
      <T variant="small" tone={c.text} style={{ fontFamily: FONT.textSemi }} numberOfLines={1}>{label}</T>
    </>
  );
  if (onPress) {
    return (
      <TouchableOpacity
        style={[box, style]}
        activeOpacity={0.75}
        onPress={() => { Haptics.selectionAsync(); onPress(); }}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ selected: active }}>
        {content}
      </TouchableOpacity>
    );
  }
  return <View style={[box, style]} accessible accessibilityLabel={accessibilityLabel ?? label}>{content}</View>;
}
