import { ReactNode } from 'react';
import { View, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../lib/theme';
import T from './T';
import { FONT } from './tokens';

// The one page header for every tab (docs/DESIGN-2.0.md, rule 8: one look everywhere).
// Line 1: the SPORTSWISE wordmark ("WISE" in orange) and, on tabs other than Live, the tab's
// name after it. Line 2: the tab's short tagline. `right` holds a tab's own button (the camera
// on Live, for example). Never draw a tab header by hand; use this.
export interface ScreenHeaderProps {
  /** Tab name shown after the wordmark, for example "Academy". Leave out on the Live tab. */
  section?: string;
  tagline?: string;
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export default function ScreenHeader({ section, tagline, right, style }: ScreenHeaderProps) {
  const { theme } = useTheme();
  const label = section ? `Sportswise ${section}` : 'Sportswise';
  return (
    <View
      style={[
        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 12 },
        style,
      ]}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <T
          variant="head"
          accessibilityRole="header"
          accessibilityLabel={label}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          style={{ fontFamily: FONT.displayBlack, fontSize: 28, lineHeight: 30, letterSpacing: 0.4 }}>
          Sports<T variant="head" style={{ fontFamily: FONT.displayBlack, fontSize: 28, lineHeight: 30, letterSpacing: 0.4, color: theme.accent }}>wise</T>
          {section ? ` ${section}` : ''}
        </T>
        {tagline ? (
          <T variant="small" tone="muted" style={{ marginTop: 2 }} numberOfLines={1}>{tagline}</T>
        ) : null}
      </View>
      {right ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>{right}</View> : null}
    </View>
  );
}
