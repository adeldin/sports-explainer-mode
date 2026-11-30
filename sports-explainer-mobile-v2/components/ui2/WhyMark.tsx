import { useState } from 'react';
import { View, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../lib/theme';
import T, { TVariant, TTone } from './T';

// An explainable label: the text with a dotted marker-yellow underline. Marker yellow means
// "the coach can explain this". The dots are drawn as small views, not textDecorationStyle,
// because Android ignores dotted underlines and underline colour. Works on a standalone label
// (a stat name, a column head), not on a word inside a running sentence.
export interface WhyMarkProps {
  children: string;
  variant?: TVariant;
  tone?: TTone;
  /** Opens the explanation. Without it the mark is only a visual cue. */
  onPress?: () => void;
  accessibilityLabel?: string;
  /** Callers pass translated copy; ui2 adds no fixed wording. */
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

const DOT = 2;
const GAP = 2.5;

export default function WhyMark({ children, variant = 'small', tone = 'primary', onPress, accessibilityLabel, accessibilityHint, style }: WhyMarkProps) {
  const { theme } = useTheme();
  const [w, setW] = useState(0);
  // Android can lay a label out one fraction of a pixel narrower than its text needs, then wrap
  // the last word onto a second line that is clipped ("Yards per play" showed as "Yards per").
  // So the text is measured once at its natural width and then pinned 2px wider than that.
  const [textW, setTextW] = useState<{ for: string; w: number } | null>(null);
  const pinned = textW && textW.for === children ? textW.w : undefined;
  const count = Math.max(0, Math.floor((w + GAP) / (DOT + GAP)));

  const body = (
    <View onLayout={e => setW(e.nativeEvent.layout.width)}>
      <T
        variant={variant}
        tone={tone}
        style={pinned ? { width: pinned } : undefined}
        onLayout={e => { if (!pinned) setTextW({ for: children, w: Math.ceil(e.nativeEvent.layout.width) + 2 }); }}>
        {children}
      </T>
      <View
        style={{ flexDirection: 'row', gap: GAP, height: DOT, marginTop: 2, overflow: 'hidden' }}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden>
        {Array.from({ length: count }, (_, i) => (
          <View key={i} style={{ width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: theme.marker }} />
        ))}
      </View>
    </View>
  );

  if (!onPress) {
    return <View style={[{ alignSelf: 'flex-start' }, style]} accessible accessibilityLabel={accessibilityLabel ?? children}>{body}</View>;
  }
  return (
    <TouchableOpacity
      style={[{ alignSelf: 'flex-start' }, style]}
      activeOpacity={0.6}
      hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
      onPress={() => { Haptics.selectionAsync(); onPress(); }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? children}
      accessibilityHint={accessibilityHint}>
      {body}
    </TouchableOpacity>
  );
}
