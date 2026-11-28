// SportsWise 2.0 shared constants (docs/DESIGN-2.0.md, "Type" and "Shape and space").
// Colours live in lib/theme.tsx; this file holds only the non-colour scale so every ui2 part
// and every 2.0 screen reads the same numbers.

// Font family names as loaded in App.tsx useFonts. Use these through <T>, not by hand.
export const FONT = {
  display: 'BigShouldersDisplay_800ExtraBold',
  displayBlack: 'BigShouldersDisplay_900Black',
  text: 'Figtree_400Regular',
  textMedium: 'Figtree_500Medium',
  textSemi: 'Figtree_600SemiBold',
  textBold: 'Figtree_700Bold',
} as const;

export const SPACE = {
  gutter: 16, // screen side gutter
  block: 18,  // gap between blocks
} as const;

export const RADIUS = {
  card: 22,
  poster: 26,
  chip: 12,
  tile: 20,
  pill: 999,
} as const;

// The sport tile is white in BOTH themes: the hand-drawn icons use white fills that rely on it.
export const TILE_WHITE = '#FFFFFF';

/** '#RRGGBB' (or '#RGB') plus an alpha, as an rgba() string. Anything else is returned unchanged. */
export function withAlpha(color: string, alpha: number): string {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color);
  if (!m) return color;
  let hex = m[1];
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
  const n = parseInt(hex, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}
