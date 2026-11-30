import { useEffect, useId, useMemo, useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleProp, ViewStyle, AccessibilityActionEvent } from 'react-native';
import Svg, { Defs, ClipPath, Rect, Path, Line, Circle, Text as SvgText } from 'react-native-svg';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedProps, withTiming, useReducedMotion, Easing } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../lib/theme';
import { UI_STRINGS } from '../../lib/strings';
import type { Language } from '../../lib/api';
import {
  biggestSwings, clockLabel,
  type SummaryTeam, type WinChancePoint, type WinChanceSeries, type WinChanceSwing,
} from '../../lib/gameSummary';
import { Card, T, FONT, RADIUS, withAlpha } from '../ui2';
import { teamColors } from './teamColor';

// Game flow: each team's chance to win, play by play, as a line you drag across. Home team's
// chance goes up, away team's goes down; the area is split at 50 percent in the two team colours.
// A dot marks every score (not in basketball, where every basket scores: series.scoreDots).
// Baseball has no clock: lib/gameSummary lays it out by half-inning (equal widths) and the
// axis is labelled by inning (periodPrefix ''). Up to
// three turning points (swings of at least 8 points) are chips that jump the cursor there and draw
// the marker circle round the moment; with none, there is no chip row. Nothing renders with fewer
// than 2 points.
// Reference: the approved demo's #chart, .moment and .turns (~/Desktop/sportswise-next).

export interface GameFlowProps {
  series: WinChanceSeries;
  away: SummaryTeam;
  home: SummaryTeam;
  language: Language;
  /** A live game: only points up to here are drawn and reachable. */
  maxSeconds?: number;
  /** Where the cursor starts. Default: the biggest swing on a finished game, the latest play live.
   *  The cursor is kept across re-renders; give the part a new `key` to start over (a new game, or
   *  a switch between live and final). */
  initialSeconds?: number;
  /** Optional words for a moment (the caller's, for example a scoring play's headline). */
  momentText?: (p: WinChancePoint) => { title?: string; text?: string } | null | undefined;
  /** Optional short name for a turning point chip ("The interception"). Default: its clock. */
  turnLabel?: (s: WinChanceSwing) => string | null | undefined;
  /** Regulation periods, their length in seconds, their label prefix ("Q", or "H" for halves)
   *  and whether overtime has a clock (NFL yes, college football no). lib/gameSummary flowConfig. */
  regulationPeriods?: number;
  periodSeconds?: number;
  periodPrefix?: string;
  timedOvertime?: boolean;
  /** The words on the moment chip and the turning point chips. Default: period and clock
   *  ("Q4 7:20"). Baseball passes its half-inning label ("Top 7th"). */
  momentLabel?: (period: number, clock: string, half?: 'top' | 'bottom') => string;
  /** Called whenever the user moves the cursor (drag, tap, turning point chip, screen reader step). */
  onScrub?: () => void;
  style?: StyleProp<ViewStyle>;
}

// Chart geometry, in viewBox units (the demo's 360 by 176).
const W = 360, H = 176, X0 = 8, X1 = 352, Y0 = 16, Y1 = 150, MID = (Y0 + Y1) / 2;
const TELE_LEN = 120; // a little more than the marker loop's length, so it draws from nothing

const AnimatedPath = Animated.createAnimatedComponent(Path);

export default function GameFlow({
  series, away, home, language, maxSeconds, initialSeconds, momentText, turnLabel,
  regulationPeriods = 4, periodSeconds = 900, periodPrefix = 'Q', timedOvertime = true, momentLabel, onScrub, style,
}: GameFlowProps) {
  const labelFor = (period: number, clock: string, half?: 'top' | 'bottom') =>
    (momentLabel ? momentLabel(period, clock, half) : clockLabel(period, clock, regulationPeriods, timedOvertime, periodPrefix));
  const { theme } = useTheme();
  const S = UI_STRINGS[language];
  const reduceMotion = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const colors = teamColors(away, home, theme.mode, { away: theme.textSecondary, home: theme.textMuted });

  const points = useMemo(
    () => (maxSeconds === undefined ? series.points : series.points.filter(p => p.seconds <= maxSeconds)),
    [series.points, maxSeconds],
  );
  const swings = useMemo(
    () => (maxSeconds === undefined ? series.swings : biggestSwings(points)),
    [series.swings, points, maxSeconds],
  );
  const end = series.endSeconds || regulationPeriods * periodSeconds;
  const xs = (t: number) => X0 + (t / end) * (X1 - X0);
  const ys = (p: number) => Y1 - (p / 100) * (Y1 - Y0);

  const nearest = (t: number) => {
    let best = 0, d = Infinity;
    points.forEach((p, i) => { const k = Math.abs(p.seconds - t); if (k < d) { d = k; best = i; } });
    return best;
  };
  const startIndex = () => {
    if (!points.length) return 0;
    if (initialSeconds !== undefined) return nearest(initialSeconds);
    if (maxSeconds === undefined && swings[0]) return Math.min(swings[0].index, points.length - 1);
    return points.length - 1;
  };
  const [cur, setCur] = useState(startIndex);
  const [turn, setTurn] = useState<string | null>(() => (maxSeconds === undefined && initialSeconds === undefined && swings[0] ? swings[0].playId : null));
  const [width, setWidth] = useState(0);

  // The marker circle draws itself round a turning point (instantly with reduce motion on).
  const draw = useSharedValue(1);
  useEffect(() => {
    if (!turn) return;
    if (reduceMotion) { draw.set(1); return; }
    draw.set(0);
    draw.set(withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }));
  }, [turn, reduceMotion, draw]);
  const teleProps = useAnimatedProps(() => ({ strokeDashoffset: TELE_LEN * (1 - draw.value) }));

  if (points.length < 2) return null;
  const idx = Math.min(cur, points.length - 1);
  const p = points[idx];

  const scrub = (x: number) => {
    if (!width) return;
    const fx = (x / width) * W;
    const t = ((fx - X0) / (X1 - X0)) * end;
    const i = nearest(Math.max(0, Math.min(maxSeconds ?? end, t)));
    if (i !== idx) setCur(i);
    if (turn) setTurn(null);
    onScrub?.();
  };
  const pan = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetX([-8, 8])
    .failOffsetY([-12, 12])
    .onStart(e => scrub(e.x))
    .onUpdate(e => scrub(e.x));
  const tap = Gesture.Tap().runOnJS(true).onEnd(e => scrub(e.x));
  const gesture = Gesture.Race(pan, tap);

  // Paths.
  const line = points.map((q, i) => `${i ? 'L' : 'M'}${xs(q.seconds).toFixed(1)} ${ys(q.homePct).toFixed(1)}`).join(' ');
  const area = `${line} L${xs(points[points.length - 1].seconds).toFixed(1)} ${MID} L${xs(points[0].seconds).toFixed(1)} ${MID} Z`;
  const dots = points
    .map((q, i) => ({ q, i }))
    .filter(({ q }) => series.scoreDots !== false && q.scoring)
    .map(({ q, i }) => {
      const b = points[i - 1];
      const side = b && q.homeScore > b.homeScore ? 'home' : b && q.awayScore > b.awayScore ? 'away' : q.homePct >= 50 ? 'home' : 'away';
      return { q, side: side as 'home' | 'away' };
    });

  // Grid: a line at each period break, and a label in the middle of each period.
  const P = periodSeconds;
  const breaks = [
    ...Array.from({ length: regulationPeriods - 1 }, (_, i) => (i + 1) * P),
    ...series.overtime.map(o => o.startSeconds),
  ].filter(t => t > 0 && t < end);
  const otEnds = series.overtime.map((o, i) => series.overtime[i + 1]?.startSeconds ?? end);
  const labels = [
    ...Array.from({ length: regulationPeriods }, (_, i) => ({ t: i * P + P / 2, label: `${periodPrefix}${i + 1}` })),
    ...series.overtime.map((o, i) => ({ t: (o.startSeconds + otEnds[i]) / 2, label: o.label })),
  ].filter(l => l.t < end);

  // Readout.
  const homeLeads = p.homePct >= 50;
  const pct = Math.round(homeLeads ? p.homePct : 100 - p.homePct);
  const leader = homeLeads ? home : away;
  const leaderColor = homeLeads ? colors.home : colors.away;
  const momentClock = labelFor(p.period, p.clock, p.half);
  const toWin = S.gfToWin.replace('{team}', leader.shortName || leader.abbr);
  const cursorA11y = S.gfCursorA11y.replace('{clock}', momentClock).replace('{team}', leader.shortName || leader.abbr).replace('{pct}', String(pct));

  const sw = turn ? swings.find(s => s.playId === turn) : undefined;
  const extra = sw ? { title: turnLabel?.(sw) ?? undefined, text: momentText?.(p)?.text } : momentText?.(p);
  const scoreThen = S.gfScoreThen
    .replace('{away}', away.shortName || away.abbr).replace('{as}', String(p.awayScore))
    .replace('{home}', home.shortName || home.abbr).replace('{hs}', String(p.homeScore));

  // Screen reader: step between the moments worth hearing (scores, turning points, the latest play).
  const stops = [...new Set([0, ...dots.map(d => points.indexOf(d.q)), ...swings.map(s => s.index), points.length - 1])]
    .filter(i => i >= 0 && i < points.length).sort((a, b) => a - b);
  const onA11y = (e: AccessibilityActionEvent) => {
    const name = e.nativeEvent.actionName;
    const next = name === 'increment' ? stops.find(i => i > idx) : name === 'decrement' ? [...stops].reverse().find(i => i < idx) : undefined;
    if (next !== undefined) { setCur(next); setTurn(null); onScrub?.(); }
  };

  const tx = xs(p.seconds), ty = ys(p.homePct);
  const rx = 17, ry = 12;
  const tele = `M ${tx - rx} ${ty + 1} C ${tx - rx} ${ty - ry - 3}, ${tx + rx + 2} ${ty - ry - 1}, ${tx + rx} ${ty + 1} C ${tx + rx - 1} ${ty + ry + 3}, ${tx - rx + 3} ${ty + ry + 2}, ${tx - rx - 3} ${ty - 3}`;
  const chartH = width ? (width * H) / W : 0;
  const axisText = { fontSize: 9, fontFamily: FONT.textSemi, fill: theme.textSecondary } as const;

  return (
    <Card style={style}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <T variant="head">{S.gfTitle}</T>
          <T variant="small" style={{ marginTop: 2, fontSize: 12.5, lineHeight: 17 }}>{S.gfSub}</T>
        </View>
        <View style={{ alignItems: 'flex-end', minWidth: 104 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <T variant="score" tabular style={{ fontSize: 34, lineHeight: 34, color: leaderColor }}>{`${pct}%`}</T>
          <T variant="small" weight="semi" style={{ fontSize: 11.5, lineHeight: 15 }}>{toWin}</T>
        </View>
      </View>

      <GestureDetector gesture={gesture}>
        <View
          onLayout={e => setWidth(e.nativeEvent.layout.width)}
          style={{ marginTop: 8, height: chartH || undefined, aspectRatio: chartH ? undefined : W / H }}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={S.gfChartA11y}
          accessibilityValue={{ text: cursorA11y }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={onA11y}>
          {width > 0 && (
            <Svg width={width} height={chartH} viewBox={`0 0 ${W} ${H}`}>
              <Defs>
                <ClipPath id={`up${uid}`}><Rect x={0} y={0} width={W} height={MID} /></ClipPath>
                <ClipPath id={`dn${uid}`}><Rect x={0} y={MID} width={W} height={H - MID} /></ClipPath>
              </Defs>
              {breaks.map(t => (
                <Line key={`b${t}`} x1={xs(t)} x2={xs(t)} y1={Y0} y2={Y1} stroke={theme.border} strokeWidth={1} />
              ))}
              <Line x1={X0} x2={X1} y1={MID} y2={MID} stroke={theme.textMuted} strokeWidth={1} strokeDasharray="2 4" />
              <Path d={area} fill={colors.home} opacity={0.28} clipPath={`url(#up${uid})`} />
              <Path d={area} fill={colors.away} opacity={0.3} clipPath={`url(#dn${uid})`} />
              <Path d={line} fill="none" stroke={theme.textPrimary} strokeWidth={1.8} strokeLinejoin="round" />
              {dots.map(({ q, side }) => (
                <Circle key={q.playId} cx={xs(q.seconds)} cy={ys(q.homePct)} r={3.2}
                  fill={side === 'home' ? colors.home : colors.away} stroke={theme.surface} strokeWidth={1.5} />
              ))}
              <SvgText x={X0} y={10} {...axisText}>{`${S.gfWins.replace('{team}', home.abbr).toUpperCase()} ↑`}</SvgText>
              <SvgText x={X0} y={Y1 + 11} {...axisText}>{`${S.gfWins.replace('{team}', away.abbr).toUpperCase()} ↓`}</SvgText>
              {labels.map(l => (
                <SvgText key={l.label} x={xs(l.t)} y={Y1 + 22} textAnchor="middle" {...axisText}>{l.label}</SvgText>
              ))}
              <Line x1={tx} x2={tx} y1={Y0} y2={Y1} stroke={theme.marker} strokeWidth={1.5} />
              <Circle cx={tx} cy={ty} r={5} fill={theme.marker} stroke={theme.surface} strokeWidth={2} />
              {sw && (
                <AnimatedPath d={tele} fill="none" stroke={theme.marker} strokeWidth={2.4} strokeLinecap="round"
                  strokeDasharray={`${TELE_LEN} ${TELE_LEN}`} animatedProps={teleProps} />
              )}
            </Svg>
          )}
        </View>
      </GestureDetector>

      <View style={{ marginTop: 10, flexDirection: 'row', gap: 10, alignItems: 'flex-start', minHeight: 66 }} accessible accessibilityLiveRegion="polite"
        accessibilityLabel={[momentClock, extra?.title, extra?.text, scoreThen].filter(Boolean).join('. ')}>
        <View style={{ paddingHorizontal: 9, paddingVertical: 5, borderRadius: RADIUS.chip - 3, backgroundColor: theme.surfaceAlt }}>
          <T variant="head" tabular style={{ fontSize: 15, lineHeight: 17, letterSpacing: 0.6 }}>{momentClock}</T>
        </View>
        <View style={{ flex: 1 }}>
          {extra?.title ? <T variant="small" weight="bold" tone="primary">{extra.title}</T> : null}
          {extra?.text ? <T variant="small" tone="primary">{extra.text}</T> : null}
          {!extra?.title && !extra?.text ? <T variant="small" tone="primary">{series.scoreDots !== false ? S.gfHint : S.gfHintPlain}</T> : null}
          <T variant="small" tabular style={{ fontSize: 12, lineHeight: 16, marginTop: 2 }}>{scoreThen}</T>
        </View>
      </View>

      {swings.length > 0 && (
        <>
          {/* What the chips are, in words: without this the two numbers read as a puzzle. */}
          <T variant="eyebrow" style={{ marginTop: 14 }}>{S.gfTurns}</T>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            style={{ marginTop: 8, marginHorizontal: -16 }} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
            {swings.map(s => {
              const on = s.playId === turn;
              const sClock = labelFor(s.period, s.clock, s.half);
              const label = turnLabel?.(s);
              const name = label || sClock;
              // Always told from the side the play helped, so the number only ever goes up:
              // "WASH win chance 47% to 82%" reads at once, "ORE 53% to 18%" needed working out.
              const homeGained = s.after >= s.before;
              const gainer = homeGained ? home : away;
              const from = Math.round(homeGained ? s.before : 100 - s.before);
              const to = Math.round(homeGained ? s.after : 100 - s.after);
              return (
                <TouchableOpacity
                  key={s.playId}
                  activeOpacity={0.8}
                  onPress={() => {
                    Haptics.selectionAsync();
                    const i = points.findIndex(q => q.playId === s.playId);
                    if (i >= 0) setCur(i);
                    setTurn(s.playId);
                    onScrub?.();
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${name}. ${S.gfTurnA11y.replace('{clock}', sClock).replace('{team}', gainer.shortName || gainer.abbr).replace('{from}', String(from)).replace('{to}', String(to))}`}
                  style={{
                    borderWidth: on ? 2 : 1, borderColor: on ? theme.marker : theme.border,
                    borderRadius: 14, paddingHorizontal: on ? 11 : 12, paddingVertical: on ? 7 : 8,
                    backgroundColor: on ? withAlpha(theme.marker, 0.1) : theme.background, maxWidth: 230,
                  }}>
                  <T variant="eyebrow" numberOfLines={1} style={{ fontSize: 10.5 }}>{`${gainer.abbr} ${S.winChance}`}</T>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 1 }}>
                    <T variant="head" tabular style={{ fontSize: 20, lineHeight: 24 }}>{`${from}%`}</T>
                    <Ionicons name="arrow-forward" size={15} color={theme.textSecondary} />
                    <T variant="head" tabular style={{ fontSize: 20, lineHeight: 24 }}>{`${to}%`}</T>
                  </View>
                  <T variant="small" weight="semi" tone="secondary" numberOfLines={1} style={{ fontSize: 12.5, lineHeight: 16 }}>
                    {label ? `${sClock} · ${label}` : sClock}
                  </T>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </>
      )}
    </Card>
  );
}

