import { ReactNode } from 'react';
import { View, StyleProp, ViewStyle } from 'react-native';
import Svg, { Path, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../../lib/theme';
import T from './T';
import { FONT } from './tokens';

// The coach's explanation block: a hand-drawn marker circle with a question mark, a bold lead line,
// then the explanation. The circle is a slightly uneven stroke (a marker, not a perfect ring); the
// question mark is set in the display face, not a script or handwriting font.
export interface CoachNoteProps {
  lead: string;
  /** The explanation. A string, or richer content (glossary text) when a caller needs it. */
  children: ReactNode;
  /** Optional footer (follow-up buttons, a share action). */
  footer?: ReactNode;
  /** Spoken in place of lead + text when children is not a plain string. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** The drawn marker circle on its own, for an explanation block that needs its own layout. */
export function MarkerCircle({ size = 34 }: { size?: number }) {
  const { theme } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" accessible={false}>
      {/* An open loop that overlaps itself at the top, like a quick marker circle. */}
      <Path
        d="M22 4.5C12 3.5 4.5 10.5 4.8 20.2c.3 9.2 7.6 15.6 16.2 15.3 9-.3 14.8-7.4 14.4-15.8C35 11.6 29.6 5.6 21.2 5.2c-3-.1-5.6.6-7.6 1.8"
        fill="none"
        stroke={theme.marker}
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      <SvgText
        x="20" y="28.5" textAnchor="middle" fontSize="23"
        fontFamily={FONT.displayBlack} fill={theme.markerText}>
        ?
      </SvgText>
    </Svg>
  );
}

export default function CoachNote({ lead, children, footer, accessibilityLabel, style }: CoachNoteProps) {
  const label = accessibilityLabel ?? (typeof children === 'string' ? `${lead}. ${children}` : lead);
  return (
    <View style={[{ flexDirection: 'row', gap: 12 }, style]}>
      <MarkerCircle />
      <View style={{ flex: 1, gap: 4 }}>
        <View accessible accessibilityLabel={label}>
          <T variant="body" style={{ fontFamily: FONT.textBold }}>{lead}</T>
          {typeof children === 'string'
            ? <T variant="body" tone="secondary" style={{ marginTop: 2 }}>{children}</T>
            : children}
        </View>
        {footer}
      </View>
    </View>
  );
}
