import { Text, TextProps, TextStyle, StyleProp } from 'react-native';
import { useTheme, Theme } from '../../lib/theme';
import { FONT } from './tokens';

// One text component for 2.0 so no screen sets fontFamily by hand. Sizes follow the doc's scale:
// score 96 to 104, hero headline 44, section head 24, card title 22, body 15, secondary 13.5,
// eyebrow 11 (700, uppercase, letter spacing 1.5). Display variants are uppercase with tight leading.
export type TVariant = 'score' | 'display' | 'head' | 'title' | 'body' | 'small' | 'eyebrow';
export type TTone = 'primary' | 'secondary' | 'muted' | 'accent' | 'marker' | 'live' | 'onAccent' | 'onMarker';

const VARIANT: Record<TVariant, TextStyle> = {
  score:   { fontFamily: FONT.displayBlack, fontSize: 100, lineHeight: 92, textTransform: 'uppercase', fontVariant: ['tabular-nums'] },
  display: { fontFamily: FONT.display, fontSize: 44, lineHeight: 42, textTransform: 'uppercase' },
  head:    { fontFamily: FONT.display, fontSize: 24, lineHeight: 24, textTransform: 'uppercase' },
  title:   { fontFamily: FONT.textBold, fontSize: 22, lineHeight: 27 },
  body:    { fontFamily: FONT.text, fontSize: 15, lineHeight: 22 },
  small:   { fontFamily: FONT.textMedium, fontSize: 13.5, lineHeight: 19 },
  eyebrow: { fontFamily: FONT.textBold, fontSize: 11, lineHeight: 14, letterSpacing: 1.5, textTransform: 'uppercase' },
};

const DEFAULT_TONE: Record<TVariant, TTone> = {
  score: 'primary', display: 'primary', head: 'primary', title: 'primary',
  body: 'primary', small: 'secondary', eyebrow: 'secondary',
};

export function toneColor(theme: Theme, tone: TTone): string {
  switch (tone) {
    case 'primary': return theme.textPrimary;
    case 'secondary': return theme.textSecondary;
    case 'muted': return theme.textMuted;
    case 'accent': return theme.accentText;
    case 'marker': return theme.markerText;
    case 'live': return theme.live;
    case 'onAccent': return theme.onAccent;
    case 'onMarker': return theme.onMarker;
  }
}

export interface TProps extends TextProps {
  variant?: TVariant;
  tone?: TTone;
  /** Numbers that must line up (scores, stats, clocks). On by default for `score`. */
  tabular?: boolean;
  /** Figtree weight for the text variants (title, body, small). Display variants ignore it. */
  weight?: 'regular' | 'medium' | 'semi' | 'bold';
  style?: StyleProp<TextStyle>;
}

const WEIGHT = { regular: FONT.text, medium: FONT.textMedium, semi: FONT.textSemi, bold: FONT.textBold } as const;
const TEXT_VARIANTS: TVariant[] = ['title', 'body', 'small'];

export default function T({ variant = 'body', tone, tabular, weight, style, ...rest }: TProps) {
  const { theme } = useTheme();
  return (
    <Text
      // Android's default line breaker can measure a custom face a hair too narrow, wrap the last
      // word and then clip it (seen: "Yards per play" showing as "Yards per"). The simple
      // strategy measures and wraps consistently.
      textBreakStrategy="simple"
      {...rest}
      style={[
        VARIANT[variant],
        // includeFontPadding false: Android adds padding above custom faces that clips tight leading.
        { color: toneColor(theme, tone ?? DEFAULT_TONE[variant]), includeFontPadding: false },
        tabular && { fontVariant: ['tabular-nums'] },
        weight && TEXT_VARIANTS.includes(variant) && { fontFamily: WEIGHT[weight] },
        style,
      ]}
    />
  );
}
