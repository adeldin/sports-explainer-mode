import { View, ScrollView, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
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
  /** Every label at full size: pills take their text's width (sharing any spare room) and the row
   *  scrolls sideways when they do not fit, instead of shrinking the long labels. For labels whose
   *  length differs a lot by language (the level names). */
  scrollable?: boolean;
  /** A shorter, tighter track for dense places (a landscape game's side column). Default off. */
  compact?: boolean;
  /** Side padding inside each pill in the scrollable mode. Default 14. A smaller value lets four
   *  long labels fit a phone-width card without scrolling (the level pills). */
  pillPadding?: number;
  style?: StyleProp<ViewStyle>;
}

export default function Segments<K extends string>({ options, value, onChange, accessibilityLabel, scrollable, compact, pillPadding = 14, style }: SegmentsProps<K>) {
  const { theme } = useTheme();
  const dark = theme.mode === 'dark';
  const activeBg = dark ? theme.textPrimary : theme.surface;
  const activeText = dark ? theme.background : theme.textPrimary;

  const track = (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[{
        flexDirection: 'row', padding: compact ? 3 : 4, gap: compact ? 3 : 4, borderRadius: RADIUS.pill,
        backgroundColor: theme.surfaceAlt, borderWidth: 1, borderColor: theme.border,
      }, scrollable ? { flexGrow: 1 } : style]}>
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
              ...(scrollable ? { flexGrow: 1, paddingHorizontal: compact ? Math.min(10, pillPadding) : pillPadding } : { flex: 1, paddingHorizontal: compact ? 5 : 8 }),
              minHeight: compact ? 28 : 36, alignItems: 'center', justifyContent: 'center',
              borderRadius: RADIUS.pill, backgroundColor: active ? activeBg : 'transparent',
            }}>
            <T
              variant="small"
              numberOfLines={1}
              adjustsFontSizeToFit={!scrollable}
              minimumFontScale={0.8}
              style={[
                { fontFamily: active ? FONT.textBold : FONT.textSemi, color: active ? activeText : theme.textSecondary },
                compact && { fontSize: 12, lineHeight: 16 },
              ]}>
              {o.label}
            </T>
          </TouchableOpacity>
        );
      })}
    </View>
  );
  if (!scrollable) return track;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={style}
      contentContainerStyle={{ flexGrow: 1 }}>
      {track}
    </ScrollView>
  );
}
