// Team colours come from the game data (ESPN color / alternateColor), never hard-coded
// (docs/DESIGN-2.0.md, "Colour tokens"). ESPN's primary colour is often too dark to see on a
// dark background (Chicago is navy, #0b1c3a) or too light on white. This picks a colour that can
// be seen on the given background, and keeps the two teams apart.
import type { SummaryTeam } from '../../lib/gameSummary';

type Rgb = [number, number, number];

function parse(hex: string | null | undefined): Rgb | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex ?? '');
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex([r, g, b]: Rgb): string {
  return '#' + [r, g, b].map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
function luminance([r, g, b]: Rgb): number {
  const lin = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];
// On dark: at least this bright. On light: at most this bright.
const MIN_ON_DARK = 0.2;
const MAX_ON_LIGHT = 0.4;
// Below this a colour is "near black" and the alternate colour is the better pick on dark.
const NEAR_BLACK = 0.04;
// Above this a colour is "near white" and the alternate is the better pick on light.
const NEAR_WHITE = 0.6;

function fit(c: Rgb, on: 'dark' | 'light'): Rgb {
  let out = c;
  for (let i = 1; i <= 10; i++) {
    const L = luminance(out);
    if (on === 'dark' ? L >= MIN_ON_DARK : L <= MAX_ON_LIGHT) break;
    out = mix(c, on === 'dark' ? WHITE : BLACK, i * 0.08);
  }
  return out;
}

function pick(team: Pick<SummaryTeam, 'color' | 'altColor'>, on: 'dark' | 'light', preferAlt = false): Rgb | null {
  const main = parse(team.color), alt = parse(team.altColor);
  if (!main) return alt;
  if (!alt) return main;
  if (preferAlt) return alt;
  const L = luminance(main);
  if (on === 'dark' && L < NEAR_BLACK && luminance(alt) > L && luminance(alt) < 0.9) return alt;
  if (on === 'light' && L > NEAR_WHITE && luminance(alt) < L && luminance(alt) > 0.02) return alt;
  return main;
}

function distance(a: Rgb, b: Rgb): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/** Both teams' colours, fitted to a dark or light background and kept apart. */
export function teamColors(
  away: Pick<SummaryTeam, 'color' | 'altColor'>,
  home: Pick<SummaryTeam, 'color' | 'altColor'>,
  on: 'dark' | 'light',
  /** Theme colours for a team with no colour in the data (pass textSecondary and textMuted). */
  fallback: { away: string; home: string },
): { away: string; home: string } {
  const h = pick(home, on);
  let a = pick(away, on);
  // Too alike (two blues): the away team switches to its other colour.
  if (a && h && distance(fit(a, on), fit(h, on)) < 90) a = pick(away, on, true) ?? a;
  return {
    away: a ? toHex(fit(a, on)) : fallback.away,
    home: h ? toHex(fit(h, on)) : fallback.home,
  };
}
