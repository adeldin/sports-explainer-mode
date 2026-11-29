import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Circle, Rect } from 'react-native-svg';

import type { Level } from '../../lib/api';
import { useTheme, Theme } from '../../lib/theme';
import {
  FootballField, SoccerPitch, BaseballDiamond, BasketballCourt, HockeyRink,
  TennisCourt, CricketGround, GolfHole, RugbyPitch, LosMarker,
  AnswerOption, ResultTag, RankBadge, GOOD, BAD,
} from './kit';
import { T, Card, Cta, FONT, RADIUS, withAlpha } from '../ui2';
import { markNodes } from './ZoneTapGame';
import type { ZoneScenario, ZoneSpot, ZoneRegion } from '../../lib/zoneTap';
import type { ZoneSurface } from '../../lib/zoneTap';
import type { HLRound } from '../../lib/standings';
import { TeamStatCard, VsBadge } from '../../lib/higherLowerArt';
import type { JeopardyColumn, JeopardyColumnId, JeopardyTile } from '../../lib/jeopardy';

// ============================================================================
// Sportswise Jeopardy — PRESENTATION MODULE (build doc §0.4: art is a
// placeholder, swappable in one place). Everything the board LOOKS like lives
// here: the grid, the tile faces, the clue chrome, the tap-option list, the
// zone field wrapper, the two-card table pair, the term panel, the completion
// summary. JeopardyGame.tsx owns state/scoring and passes plain props; a
// designer can restyle this whole file without touching game logic. The
// engine-owned art (ScoreboardArt, SignalArt, CrestHero, TeamStatCard, the
// FieldEngine surfaces) is REUSED, not redrawn — those stay each engine's
// single swap point.
// ============================================================================

const CORRECT = GOOD;
const WRONG = BAD;

// Column id to a drawn icon (the column data still carries the 1.x emoji; 2.0 chrome draws these).
const COLUMN_ICON: Record<JeopardyColumnId, keyof typeof Ionicons.glyphMap> = {
  crests: 'shield', score: 'tv', signals: 'flag', zones: 'locate', table: 'swap-vertical', terms: 'book',
};

// Zone-spot hues + hit sizing (the Zone Tap grammar, kept identical so the
// board's zone clues read as the same game).
const AMBER = '#F5A623';
const TEAL = '#14B8A6';
const RED = '#e24b4a';
const HIT_R = 36;
const RECT_HIT_PAD = 14;

export const TIER_LABEL: Record<Level, string> = {
  kid: 'ROOKIE', beginner: 'BEGINNER', intermediate: 'INTERMEDIATE', expert: 'EXPERT',
};

// ── Tile answer state (owned by the game, rendered here) ────────────────────
export interface TileResult { correct: boolean }

// ── The board grid ───────────────────────────────────────────────────────────
// Column headers (icon + tiny title) over 5 value tiles each. Width adapts by
// flex: a 3-column tennis board gets broad tiles, a 6-column NFL board narrow
// ones — never a broken fixed-width grid.
export function BoardGrid({ columns, results, onOpen }: {
  columns: JeopardyColumn[];
  results: Record<string, TileResult>;
  onOpen: (tile: JeopardyTile) => void;
}) {
  const { theme } = useTheme();
  const s = useMemo(() => makeStyles(theme), [theme]);
  return (
    <View style={s.grid}>
      {columns.map(col => (
        <View key={col.id} style={s.column}>
          <View style={s.header} accessible accessibilityRole="header" accessibilityLabel={col.title}>
            <Ionicons name={COLUMN_ICON[col.id] ?? 'apps'} size={16} color={theme.accentText} />
            <T variant="eyebrow" tone="muted" style={s.headerTitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
              {col.title.toUpperCase()}
            </T>
          </View>
          {col.tiles.map(tile => {
            const res = results[tile.key];
            return (
              <TouchableOpacity
                key={tile.key}
                style={[s.tile, res && (res.correct ? s.tileDone : s.tileMissed)]}
                activeOpacity={0.8}
                disabled={!!res}
                accessibilityRole="button"
                accessibilityLabel={res ? `${col.title} ${tile.value}, ${res.correct ? 'won' : 'missed'}` : `${col.title} ${tile.value}`}
                accessibilityState={{ disabled: !!res }}
                onPress={() => onOpen(tile)}>
                {res ? (
                  <Ionicons name={res.correct ? 'checkmark' : 'close'} size={20} color={res.correct ? CORRECT : WRONG} />
                ) : (
                  <T variant="head" tone="accent" tabular style={s.tileValue} adjustsFontSizeToFit numberOfLines={1}>{tile.value}</T>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}

// ── Clue chrome: which tile am I answering? ──────────────────────────────────
export function ClueChip({ column, title, value, tier }: {
  column: JeopardyColumnId; title: string; value: number; tier: Level;
}) {
  const { theme } = useTheme();
  const s = useMemo(() => makeStyles(theme), [theme]);
  return (
    <View style={s.chipRow}>
      <View style={s.chip}>
        <Ionicons name={COLUMN_ICON[column] ?? 'apps'} size={13} color={theme.accentText} />
        <T variant="eyebrow" tone="secondary" tabular>{title.toUpperCase()} · {value}</T>
      </View>
      <ResultTag text={TIER_LABEL[tier]} kind="neutral" />
    </View>
  );
}

// ── Generic tap-option list (score / signal / crest / term clues) ────────────
// Same judged-color grammar as every Academy game (QuizGame lineage).
export function OptionList({ options, chosen, answer, judged, onChoose }: {
  options: string[];
  chosen: number | null;
  answer: number;
  judged: boolean;
  onChoose: (i: number) => void;
}) {
  const { theme } = useTheme();
  const s = useMemo(() => makeStyles(theme), [theme]);
  return (
    <View style={s.options}>
      {options.map((opt, i) => {
        const isAnswer = i === answer;
        const isChosen = chosen === i;
        return (
          <AnswerOption
            key={i}
            label={opt}
            disabled={judged}
            onPress={() => onChoose(i)}
            state={judged && isAnswer ? 'correct' : judged && isChosen ? 'wrong' : 'idle'}
          />
        );
      })}
    </View>
  );
}

// ── Term panel: the term shown BIG (the Terms column's "visual") ─────────────
export function TermPanel({ term }: { term: string }) {
  const { theme } = useTheme();
  const s = useMemo(() => makeStyles(theme), [theme]);
  return (
    <View style={s.termPanel}>
      <T variant="head" style={s.termText} adjustsFontSizeToFit numberOfLines={2}>{term}</T>
    </View>
  );
}

// ── Zone clue: the sport's FieldEngine surface + tappable regions ────────────
// The Zone Tap render grammar in miniature: context marks under transparent
// oversized hit targets under visible rings (the two-circle pattern); judged →
// answer teal, wrong tap red, decoys dim. No burst animation in the tile —
// the tile flip + verdict carry the feedback.
export function ZoneClueField({ scenario, surface, chosen, onChoose }: {
  scenario: ZoneScenario;
  surface: ZoneSurface;
  chosen: string | null;
  onChoose: (spot: ZoneSpot) => void;
}) {
  const judged = chosen !== null;
  const hitNodes: ReactNode[] = [];
  const visNodes: ReactNode[] = [];
  scenario.spots.forEach(spot => {
    const isAnswer = spot.key === scenario.answer;
    const isChosen = spot.key === chosen;
    const color = !judged ? AMBER : isAnswer ? TEAL : isChosen ? RED : AMBER;
    const fillOpacity = !judged ? 0.12 : isAnswer ? 0.2 : isChosen ? 0.18 : 0.05;
    const ringOpacity = !judged ? 1 : isAnswer || isChosen ? 1 : 0.25;
    const onPress = judged ? undefined : () => onChoose(spot);
    const r: ZoneRegion = spot.region;
    if (r.kind === 'circle') {
      if (!judged) {
        hitNodes.push(
          <Circle key={`hit-${spot.key}`} cx={r.cx} cy={r.cy} r={Math.max(r.r + 10, HIT_R)} fill="transparent" onPress={onPress} />,
        );
      }
      visNodes.push(
        <Circle
          key={`vis-${spot.key}`} cx={r.cx} cy={r.cy} r={r.r}
          fill={color} fillOpacity={fillOpacity}
          stroke={color} strokeWidth={2.5} strokeOpacity={ringOpacity}
          onPress={onPress}
        />,
      );
    } else {
      if (!judged) {
        hitNodes.push(
          <Rect
            key={`hit-${spot.key}`} x={r.x - RECT_HIT_PAD} y={r.y - RECT_HIT_PAD}
            width={r.w + RECT_HIT_PAD * 2} height={r.h + RECT_HIT_PAD * 2}
            fill="transparent" onPress={onPress}
          />,
        );
      }
      visNodes.push(
        <Rect
          key={`vis-${spot.key}`} x={r.x} y={r.y} width={r.w} height={r.h} rx={8}
          fill={color} fillOpacity={fillOpacity}
          stroke={color} strokeWidth={2.5} strokeOpacity={ringOpacity} strokeDasharray="7 5"
          onPress={onPress}
        />,
      );
    }
  });
  const contextNodes = scenario.marks ? markNodes(scenario.marks, surface) : [];
  const spotNodes: ReactNode[] = [...contextNodes, ...hitNodes, ...visNodes];

  if (surface === 'football') {
    // LOS via overlay so spots render above it (the documented showLos={false}
    // pattern — same as ZoneTapGame).
    return (
      <FootballField players={[]} showLos={false} overlay={<><LosMarker />{spotNodes}</>} />
    );
  }
  if (surface === 'soccer') return <SoccerPitch>{spotNodes}</SoccerPitch>;
  if (surface === 'baseball') return <BaseballDiamond>{spotNodes}</BaseballDiamond>;
  if (surface === 'basketball') return <BasketballCourt>{spotNodes}</BasketballCourt>;
  if (surface === 'hockey') return <HockeyRink>{spotNodes}</HockeyRink>;
  if (surface === 'tennis') return <TennisCourt>{spotNodes}</TennisCourt>;
  if (surface === 'cricket') return <CricketGround>{spotNodes}</CricketGround>;
  if (surface === 'golf') {
    const ownPin = !!scenario.marks?.some(m => m.kind === 'flag');
    return <GolfHole showPin={!ownPin}>{spotNodes}</GolfHole>;
  }
  return <RugbyPitch>{spotNodes}</RugbyPitch>;
}

// ── Table clue: the Higher-or-Lower two-card compare ─────────────────────────
export function TablePair({ round, chosen, onChoose }: {
  round: HLRound;
  chosen: number | null;
  onChoose: (i: 0 | 1) => void;
}) {
  const { theme } = useTheme();
  const s = useMemo(() => makeStyles(theme), [theme]);
  const judged = chosen !== null;
  return (
    <View style={s.compareRow}>
      <TouchableOpacity style={s.cardTouch} activeOpacity={0.85} disabled={judged} accessibilityRole="button" accessibilityLabel={judged ? `${round.a.displayName}, ${round.aDisplay}` : round.a.displayName} onPress={() => onChoose(0)}>
        <TeamStatCard
          key={round.a.displayName}
          name={round.a.displayName} abbr={round.a.abbr} logo={round.a.logo}
          judged={judged} isAnswer={round.answer === 0} isChosen={chosen === 0}
          statValue={round.aDisplay}
        />
      </TouchableOpacity>
      <VsBadge />
      <TouchableOpacity style={s.cardTouch} activeOpacity={0.85} disabled={judged} accessibilityRole="button" accessibilityLabel={judged ? `${round.b.displayName}, ${round.bDisplay}` : round.b.displayName} onPress={() => onChoose(1)}>
        <TeamStatCard
          key={round.b.displayName}
          name={round.b.displayName} abbr={round.b.abbr} logo={round.b.logo}
          judged={judged} isAnswer={round.answer === 1} isChosen={chosen === 1}
          statValue={round.bDisplay}
        />
      </TouchableOpacity>
    </View>
  );
}

// ── Crest option grid variant is unnecessary (board clues are crest → name),
// but crest CLUE art needs the light panel treatment — reuse CrestHero from
// lib/crestKitArt at the call site; nothing to add here.

// ── The completion summary (the lesson payoff — no other game has one) ───────
export function BoardSummary({
  banked, maxBank, correct, total, bestStreak, xpEarned,
  rankName, pointsNow, nextRankName, nextRankIn, onPlayAgain,
}: {
  banked: number;
  maxBank: number;
  correct: number;
  total: number;
  bestStreak: number;
  xpEarned: number;
  rankName: string;
  pointsNow: number;
  nextRankName: string | null;  // null at Legend (top rank)
  nextRankIn: number;           // pts remaining to next rank (0 when at top)
  onPlayAgain: () => void;
}) {
  const { theme } = useTheme();
  const s = useMemoStyles(theme);
  const clean = correct === total;
  const great = correct >= Math.ceil(total * 0.7);
  const headline =
    clean ? 'CLEAN SWEEP!'
    : great ? 'BOARD CLEARED!'
    : 'BOARD CLEARED';
  return (
    <Card hero padding={22} style={{ alignItems: 'center' }}>
      <View style={s.summaryIcon}>
        <Ionicons name={clean ? 'trophy' : great ? 'sparkles' : 'apps'} size={28} color={theme.accentText} />
      </View>
      <T variant="head" accessibilityRole="header" style={s.summaryHeadline}>{headline}</T>
      <T variant="score" tone="accent" style={s.summaryScore}>{banked}</T>
      <T variant="small" tone="muted">points banked of {maxBank}</T>

      <View style={s.statRow}>
        <View style={s.statBox}>
          <T variant="head" tabular style={s.statBig}>{correct}/{total}</T>
          <T variant="eyebrow" tone="muted" style={s.statLabel}>TILES WON</T>
        </View>
        <View style={s.statBox}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
            <Ionicons name="flame" size={17} color={theme.accent} />
            <T variant="head" tabular style={s.statBig}>{bestStreak}</T>
          </View>
          <T variant="eyebrow" tone="muted" style={s.statLabel}>BEST STREAK</T>
        </View>
        <View style={s.statBox}>
          <T variant="head" tabular style={s.statBig}>+{xpEarned}</T>
          <T variant="eyebrow" tone="muted" style={s.statLabel}>XP EARNED</T>
        </View>
      </View>

      <View style={s.rankRow}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <RankBadge rank={rankName} size={18} />
          <T variant="body" tone="accent" tabular style={{ fontFamily: FONT.textBold }}>{rankName} · {pointsNow} pts</T>
        </View>
        {nextRankName ? (
          <T variant="small" tone="muted" style={{ marginTop: 3 }}>{nextRankIn} pts to {nextRankName}</T>
        ) : (
          <T variant="small" tone="muted" style={{ marginTop: 3 }}>Top rank, legend status</T>
        )}
      </View>

      <Cta label="New board" icon="arrow-forward" onPress={onPlayAgain} style={{ alignSelf: 'center', marginTop: 18 }} />
    </Card>
  );
}

// Small hook wrapper so BoardSummary reads like the rest of the file.
function useMemoStyles(theme: Theme) {
  return useMemo(() => makeStyles(theme), [theme]);
}

// ── Crest option list with names is just OptionList; the crest hero art comes
// from lib/crestKitArt (engine-owned). One extra piece: a tiny broken-crest
// fallback panel used if the hero image can't load mid-clue.
export function CrestFallback() {
  const { theme } = useTheme();
  const s = useMemoStyles(theme);
  return (
    <View style={s.termPanel}>
      <Ionicons name="shield-outline" size={34} color={theme.textMuted} />
      <T variant="small" tone="secondary" style={s.crestFallbackText}>Crest unavailable, answer from the options.</T>
    </View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  // grid
  grid: { flexDirection: 'row', gap: 6 },
  column: { flex: 1, gap: 6 },
  header: {
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: t.surface, borderRadius: RADIUS.chip, borderWidth: 1, borderColor: t.border,
    paddingVertical: 6, paddingHorizontal: 2, minHeight: 46,
  },
  headerTitle: { fontSize: 8.5, lineHeight: 11, letterSpacing: 0.5, marginTop: 3 },
  tile: {
    height: 52, borderRadius: RADIUS.chip, borderWidth: 1.5, borderColor: withAlpha(t.accent, 0.55),
    backgroundColor: withAlpha(t.accent, 0.1), alignItems: 'center', justifyContent: 'center',
  },
  // Answered tiles fade; the edge says won (green) or missed (red), not only the tick or cross.
  tileDone: { borderColor: withAlpha(GOOD, 0.7), backgroundColor: t.surface, opacity: 0.55 },
  tileMissed: { borderColor: withAlpha(BAD, 0.7), backgroundColor: t.surface, opacity: 0.55 },
  tileValue: { fontSize: 22, lineHeight: 24 },
  // clue chrome
  chipRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: t.surface, borderRadius: RADIUS.pill, borderWidth: 1, borderColor: t.border,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  // options
  options: { marginTop: 14, gap: 10 },
  // term panel
  termPanel: {
    backgroundColor: t.surface, borderRadius: RADIUS.card, borderWidth: 1, borderColor: t.border,
    height: 120, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20,
  },
  termText: { fontSize: 34, lineHeight: 36, textAlign: 'center' },
  crestFallbackText: { textAlign: 'center', marginTop: 6 },
  // table pair
  compareRow: { flexDirection: 'row', alignItems: 'stretch', gap: 8 },
  cardTouch: { flex: 1 },
  // summary
  summaryIcon: {
    width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center',
    backgroundColor: withAlpha(t.accent, 0.14),
  },
  summaryHeadline: { fontSize: 30, lineHeight: 32, marginTop: 10, letterSpacing: 0.5 },
  summaryScore: { fontSize: 72, lineHeight: 70, marginTop: 10 },
  statRow: { flexDirection: 'row', gap: 10, marginTop: 18, alignSelf: 'stretch' },
  statBox: {
    flex: 1, backgroundColor: t.surfaceAlt, borderRadius: 16, borderWidth: 1, borderColor: t.border,
    alignItems: 'center', paddingVertical: 12,
  },
  statBig: { fontSize: 24, lineHeight: 26 },
  statLabel: { fontSize: 9.5, lineHeight: 12, letterSpacing: 0.6, marginTop: 4 },
  rankRow: { alignItems: 'center', marginTop: 16 },
});
