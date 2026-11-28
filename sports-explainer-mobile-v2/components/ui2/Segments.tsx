import { View, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../lib/theme';
import T from './T';
import { FONT, RADIUS } from './tokens';

// A segmented switch: a quiet track with a white active pill. In dark mode the "white" is the
// theme's near-white text colour with navy text on it; in light mode it is the white surface.
export interface SegmentOption<K extends string> {
  key: K;
  label: string;
  accessibilityLabel?: string;
}

export interface SegmentsProps<K extends string> {
  options: SegmentOption<K>[];
  value: K;
  onChange: (key: K) => void;
  /** Names the whole control for screen readers ("Explanation level"). */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export default function Segments<K extends string>({ options, value, onChange, accessibilityLabel, style }: SegmentsProps<K>) {
  const { theme } = useTheme();
  const dark = theme.mode === 'dark';
  const activeBg = dark ? theme.textPrimary : theme.surface;
  const activeText = dark ? theme.background : theme.textPrimary;

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[{
        flexDirection: 'row', padding: 4, gap: 4, borderRadius: RADIUS.pill,
        backgroundColor: theme.surfaceAlt, borderWidth: 1, borderColor: theme.border,
      }, style]}>
      {options.map(o => {
        const active = o.key === value;
        return (
          <TouchableOpacity
            key={o.key}
            activeOpacity={0.8}
            onPress={() => { if (!active) { Haptics.selectionAsync(); onChange(o.key); } }}
            accessibilityRole="tab"
            accessibilityLabel={o.accessibilityLabel ?? o.label}
            accessibilityState={{ selected: active }}
            style={{
              flex: 1, minHeight: 36, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center',
              borderRadius: RADIUS.pill, backgroundColor: active ? activeBg : 'transparent',
            }}>
            <T
              variant="small"
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              style={{ fontFamily: active ? FONT.textBold : FONT.textSemi, color: active ? activeText : theme.textSecondary }}>
              {o.label}
            </T>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
