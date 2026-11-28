import { View, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../lib/theme';
import { UI_STRINGS } from '../../lib/strings';
import type { Language } from '../../lib/api';
import { T, RADIUS } from '../ui2';

// A small "WIN CHANCE" label over "DET +3%": how much one play moved the chance to win for the
// team named. A big swing is drawn on marker yellow, the one moment the eye should go to.
export interface WinChanceTagProps {
  teamAbbr: string;
  /** Change in percentage points for that team. Rounded for display; the sign is kept. */
  change: number;
  language: Language;
  /** Draw on marker yellow. Default: a change of 13 points or more. */
  big?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function formatChange(change: number): string {
  const r = Math.round(change);
  return `${r >= 0 ? '+' : '-'}${Math.abs(r)}%`;
}

export default function WinChanceTag({ teamAbbr, change, language, big, style }: WinChanceTagProps) {
  const { theme } = useTheme();
  const S = UI_STRINGS[language];
  const isBig = big ?? Math.abs(change) >= 13;
  const tone = isBig ? 'onMarker' : 'primary';
  const value = `${teamAbbr} ${formatChange(change)}`;
  return (
    <View
      accessible
      accessibilityLabel={S.wcTagA11y.replace('{team}', teamAbbr).replace('{change}', formatChange(change).replace('%', ''))}
      style={[{
        alignSelf: 'flex-start', alignItems: 'flex-end', paddingHorizontal: 8, paddingVertical: 4,
        borderRadius: RADIUS.chip - 4, backgroundColor: isBig ? theme.marker : theme.surfaceAlt,
      }, style]}>
      <T variant="eyebrow" tone={isBig ? 'onMarker' : 'secondary'} style={{ fontSize: 9.5, lineHeight: 12, letterSpacing: 0.8 }}>
        {S.winChance}
      </T>
      <T variant="head" tone={tone} tabular style={{ fontSize: 17, lineHeight: 19 }}>{value}</T>
    </View>
  );
}
