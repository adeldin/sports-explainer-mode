import { Platform, StyleSheet, Text, TextProps, TextStyle, StyleProp } from 'react-native';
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

// The display face (Big Shoulders) is set with tight leading: a 100px score sits on a 92px line.
// Its capitals and digits are 0.8 of the size tall and 0.213 hangs below the baseline, so when the
// line is shorter than about 1.013 of the size the tops stick out above the text's own box. The
// iPhone cuts off whatever is outside that box (seen on TestFlight: the poster score lost its
// top). The cure moves nothing: padding on top gives the letters room, and the same amount of
// negative margin puts the text back where it was.
const DISPLAY_VARIANTS: TVariant[] = ['score', 'display', 'head'];
function headroom(variant: TVariant, style: StyleProp<TextStyle>): TextStyle | null {
  if (!DISPLAY_VARIANTS.includes(variant)) return null;
  const f = StyleSheet.flatten([VARIANT[variant], style]) as TextStyle;
  const fs = typeof f.fontSize === 'number' ? f.fontSize : 0;
  const lh = typeof f.lineHeight === 'number' ? f.lineHeight : 0;
  if (!fs || !lh) return null;
  const over = fs * 1.013 - lh;
  if (over < 1) return null;
  const k = Math.ceil(over) + 2;
  const n = (v: unknown) => (typeof v === 'number' ? v : undefined);
  const mt = n(f.marginTop) ?? n(f.marginVertical) ?? n(f.margin) ?? 0;
  const pt = n(f.paddingTop) ?? n(f.paddingVertical) ?? n(f.padding) ?? 0;
  return { paddingTop: pt + k, marginTop: mt - k };
}

// iPhone only: far down a long page a text could lose its whole last line (seen in the simulator: a
// follow-up answer ending "...to try somet", with the final "something different." never drawn).
// The layout engine sets a text box's top and bottom on whole screen pixels, both rounded down. A
// long way down the page its arithmetic is no longer exact, and now and then the bottom lands one
// pixel short. The iPhone then finds the box a hair too small for the last line, leaves that line
// out and cuts the line before it at the edge.
// A text box whose height is NOT a whole number of pixels gets its bottom rounded UP instead, so
// it can only come out a little too tall, never too short. A fifth of a point of bottom padding
// makes every text box like that. It costs at most one pixel of height and is not visible.
// (Android rounds the same way but draws text that overflows its box, so it never showed this.)
const SLACK = 0.2;
function lastLineRoom(style: StyleProp<TextStyle>): TextStyle | null {
  if (Platform.OS !== 'ios') return null;
  if (!style) return { paddingBottom: SLACK };
  const f = StyleSheet.flatten(style) as TextStyle;
  const pb = f.paddingBottom ?? f.paddingVertical ?? f.padding;
  return { paddingBottom: (typeof pb === 'number' ? pb : 0) + SLACK };
}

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
        headroom(variant, style),
        lastLineRoom(style),
      ]}
    />
  );
}
