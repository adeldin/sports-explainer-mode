import { useMemo, useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T, SPACE, RADIUS, TILE_WHITE, SportIcon } from './ui2';
import { useTheme, Theme } from '../lib/theme';
import { useAppState } from '../lib/appState';
import { Leaderboard } from '../lib/api';
import { GolfConcept, conceptForField, levelText } from '../lib/golfTeaching';

// Golf live leaderboard — the app's first vertical-list archetype. CLEAN board only (Build 2):
// position / name / total / today / thru, with a tournament header. Tappable teaching concepts are
// Build 3. Rendered via .map() (NOT a nested FlatList) because this sits inside LiveScreen's parent
// ScrollView; ~72 rows is fine. Styling derives from LiveScreen's tournamentCard token set so it
// reads as the same app; under-par scores get a restrained teal accent (t.accentCool).
//
// Best-effort consumer: LiveScreen only mounts this when a live `board` exists; a null leaderboard
// falls through to the existing ESPN thin tournament line (so this component assumes a real board).

// Under-par reads positive — "-4", "-20" start with a minus. Even ("E"/"0") and over ("+3") are neutral.
const isUnderPar = (s: string): boolean => typeof s === 'string' && s.trim().startsWith('-');

// Format the tournament end date for the "Final · {Mon D}" label. UTC getters (the schedule's end is
// midnight-UTC) so the date doesn't shift a day in US timezones with local formatting.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtFinalDate = (ms: number): string => { const d = new Date(ms); return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`; };

// Live: top 15 — the race is the content. FINAL: top 10 — it's a result now, the podium is the
// story, and the space below belongs to "what's next".
const COLLAPSED_LIVE = 15;
const COLLAPSED_FINAL = 10;

import type { NextGolfEvent } from '../lib/golfNext';

const daysUntil = (ms: number): string => {
  const d = Math.ceil((ms - Date.now()) / 86_400_000);
  if (d <= 0) return 'Today';
  if (d === 1) return 'Tomorrow';
  return `In ${d} days`;
};
const fmtRange = (a: number, b?: number): string => {
  const f = (ms: number) => { const d = new Date(ms); return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`; };
  return b ? `${f(a)} - ${f(b)}` : f(a);
};

export default function GolfLeaderboard({ board, nextEvent }: { board: Leaderboard; nextEvent?: NextGolfEvent | null }) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // Weather-app north star: glanceable by default (top 15), deep on demand. Still .map() — no nested
  // scroll (this lives inside LiveScreen's parent ScrollView).
  const [expanded, setExpanded] = useState(false);
  const collapsedCount = board.isLive ? COLLAPSED_LIVE : COLLAPSED_FINAL;
  const canToggle = board.rows.length > collapsedCount;
  const visibleRows = expanded ? board.rows : board.rows.slice(0, collapsedCount);

  // Teaching layer (Build 3): tap a column header or the leader's cell → reveal that concept at the
  // user's difficulty level, reusing the app's inline glossaryDefBox pattern (no modal). A missed
  // lookup is a safe no-op. Tapping the same concept toggles it closed; another swaps it (PlayCard UX).
  const { level } = useAppState();
  const [openConcept, setOpenConcept] = useState<GolfConcept | null>(null);
  const openField = (field: string) => {
    const c = conceptForField(field);
    if (!c) return;
    setOpenConcept(prev => (prev && prev.id === c.id ? null : c));
  };
  // Spread onto a leader-row text only when tappable, so non-leader cells stay plain text.
  const tapProps = (field: string, enabled: boolean) =>
    enabled ? { onPress: () => openField(field), suppressHighlighting: true, accessibilityRole: 'button' as const } : {};

  // Live → today's "Round N · {status}". Final (most-recent-ended fallback) → an honest "Final · {Mon D}"
  // from the schedule endDate, so a finished board reads as intentional, not stale.
  const roundLine = board.isLive
    ? (board.currentRound ? `Round ${board.currentRound}${board.status ? ` · ${board.status}` : ''}` : board.status)
    : `Final${board.endDate ? ` · ${fmtFinalDate(board.endDate)}` : ''}`;

  return (
    <View style={styles.card}>
      {/* Header — tournament identity + live status */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="trophy" size={17} color={theme.accentText} />
          <T variant="body" weight="bold" style={styles.title} numberOfLines={1}>{board.name || 'Leaderboard'}</T>
        </View>
        {!!roundLine && <T variant="small" weight="semi" tone="secondary" style={styles.subtitle}>{roundLine}</T>}
        {/* Quiet cue that the columns teach — recessive, always shown, no dismiss. */}
        <T variant="small" tone="muted" style={styles.hint}>Tap a column to learn what it means</T>
      </View>

      {/* Tapped-concept reveal — reuses the app's inline glossaryDefBox pattern (PlayCard/RecapCard). */}
      {openConcept && (
        <View style={styles.defBox}>
          <View style={styles.defHeader}>
            <T variant="body" weight="bold" tone="accent" style={styles.defTerm}>{openConcept.term}</T>
            <Pressable onPress={() => setOpenConcept(null)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Close">
              <Ionicons name="close" size={18} color={theme.textMuted} />
            </Pressable>
          </View>
          <T variant="small" tone="primary" style={styles.defText}>{levelText(openConcept, level)}</T>
        </View>
      )}

      {/* Column labels — POS/TOTAL/TODAY/THRU read like links (amber + underline) → teach the concept;
          PLAYER stays plain/non-tappable. The amber headers + the hint line are the whole signal. */}
      <View style={[styles.row, styles.colHeaderRow]}>
        <T variant="small" weight="bold" style={[styles.colHeader, styles.posCol, styles.tappableHeader]} onPress={() => openField('position')} suppressHighlighting accessibilityRole="button">POS</T>
        <T variant="small" weight="bold" style={[styles.colHeader, styles.nameCol]}>PLAYER</T>
        <T variant="small" weight="bold" style={[styles.colHeader, styles.numCol, styles.tappableHeader]} onPress={() => openField('total')} suppressHighlighting accessibilityRole="button">TOTAL</T>
        <T variant="small" weight="bold" style={[styles.colHeader, styles.numCol, styles.tappableHeader]} onPress={() => openField('today')} suppressHighlighting accessibilityRole="button">TODAY</T>
        <T variant="small" weight="bold" style={[styles.colHeader, styles.thruCol, styles.tappableHeader]} onPress={() => openField('thru')} suppressHighlighting accessibilityRole="button">THRU</T>
      </View>

      {/* Rows — pre-sorted leader-first by the provider; render with .map() (parent ScrollView).
          Truncated to the top COLLAPSED_COUNT unless expanded (Weather-app glanceable default). */}
      {visibleRows.map((r, i) => {
        const isLeader = i === 0; // leader-first (provider pre-sorted): only the leader row teaches in v1
        return (
          <View
            key={`${r.playerId || r.name}-${i}`}
            style={[styles.row, i < visibleRows.length - 1 && styles.rowDivider]}>
            <T variant="small" weight="bold" style={[styles.cell, styles.posCol, styles.posText, isLeader && styles.tappable]} numberOfLines={1} {...tapProps('position', isLeader)}>{r.position}</T>
            <T variant="small" weight="semi" style={[styles.cell, styles.nameCol, styles.nameText]} numberOfLines={1}>
              {r.name}{r.isAmateur ? ' (a)' : ''}
            </T>
            <T variant="small" weight="bold" tabular style={[styles.cell, styles.numCol, styles.totalText, isUnderPar(r.total) && styles.under, isLeader && styles.tappable]} numberOfLines={1} {...tapProps('total', isLeader)}>
              {r.total}
            </T>
            <T variant="small" weight="semi" tabular style={[styles.cell, styles.numCol, styles.todayText, isUnderPar(r.today) && styles.under, isLeader && styles.tappable]} numberOfLines={1} {...tapProps('today', isLeader)}>
              {r.today}
            </T>
            <T variant="small" weight="semi" style={[styles.cell, styles.thruCol, styles.thruText, isLeader && styles.tappable]} numberOfLines={1} {...tapProps('thru', isLeader)}>{r.thru}</T>
          </View>
        );
      })}

      {/* Footer toggle — only when there are more rows than the collapsed count. Glanceable→deep. */}
      {canToggle && (
        <Pressable
          onPress={() => setExpanded(e => !e)}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          accessibilityLabel={expanded ? 'Show less' : `Show full leaderboard, ${board.rows.length} players`}
          style={({ pressed }) => [styles.toggle, pressed && styles.togglePressed]}>
          <View style={styles.toggleRow}>
            <T variant="small" weight="bold" tone="accent">
              {expanded ? 'Show less' : `Show full leaderboard (${board.rows.length})`}
            </T>
            <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={15} color={theme.accentText} />
          </View>
        </Pressable>
      )}

      {/* UP NEXT — only under a FINISHED board, which is exactly when "when's the next one?" is
          the question the screen should be answering instead of just displaying a result. */}
      {!board.isLive && nextEvent && (
        <View style={styles.nextCard}>
          <View style={styles.titleRow}>
            <View style={styles.sportTile}><SportIcon sport="golf" size={14} /></View>
            <T variant="eyebrow">UP NEXT</T>
          </View>
          <T variant="title" style={styles.nextName}>{nextEvent.name}</T>
          <T variant="small" weight="bold" tone="accent">
            {daysUntil(nextEvent.startTime)} · {fmtRange(nextEvent.startTime, nextEvent.endTime)}
          </T>
          {(nextEvent.courseName || nextEvent.location) && (
            <View style={styles.titleRow}>
              <Ionicons name="location-outline" size={14} color={theme.textMuted} />
              <T variant="small" weight="semi" tone="secondary" style={styles.nextLine}>
                {[nextEvent.courseName, nextEvent.location].filter(Boolean).join(' · ')}
              </T>
            </View>
          )}
          {!!nextEvent.purse && (
            <View style={styles.titleRow}>
              <Ionicons name="cash-outline" size={14} color={theme.textMuted} />
              <T variant="small" weight="semi" tone="secondary" style={styles.nextLine}>{nextEvent.purse} purse</T>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  // Mirrors LiveScreen.tournamentCard (same surface/border/radius/margins) so it belongs to the app.
  card: { marginHorizontal: SPACE.gutter, marginBottom: 10, borderRadius: RADIUS.card, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, overflow: 'hidden' },

  header: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 10 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 16, flexShrink: 1 },
  subtitle: { fontSize: 12, lineHeight: 16, marginTop: 2 },
  hint: { fontSize: 12, lineHeight: 16, marginTop: 6 },
  sportTile: { width: 20, height: 20, borderRadius: 6, backgroundColor: TILE_WHITE, alignItems: 'center', justifyContent: 'center' },

  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10 },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.border },

  colHeaderRow: { paddingVertical: 6, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.border, backgroundColor: t.surfaceAlt },
  colHeader: { color: t.textMuted, fontSize: 10, lineHeight: 13, letterSpacing: 0.5 },

  cell: { fontSize: 14, lineHeight: 19 },
  posCol: { width: 42 },
  nameCol: { flex: 1, paddingRight: 8 },
  numCol: { width: 56, textAlign: 'right' },
  thruCol: { width: 44, textAlign: 'right' },

  posText: { color: t.textSecondary },
  nameText: { color: t.textPrimary },
  totalText: { color: t.textPrimary },   // headline number
  todayText: { color: t.textMuted },
  thruText: { color: t.textMuted },
  under: { color: t.accentCool },                            // restrained teal for under-par

  // Tappable teaching affordance — a subtle underline (restrained; reads as "tap to learn", on-brand).
  // Used on the leader-row cells (the quieter secondary discovery path).
  tappable: { textDecorationLine: 'underline' },
  // Tappable COLUMN HEADERS read like links — amber + underline so they're clearly interactive
  // against the navy (the primary discovery path, paired with the hint line).
  tappableHeader: { color: t.accentText, textDecorationLine: 'underline' },

  // Concept reveal box — mirrors PlayCard's glossaryDefBox (surface bg + t.accent left stripe). The
  // card has no padding, so marginHorizontal: 16 aligns the box with the header/row content gutter.
  defBox: { marginHorizontal: 16, marginTop: 4, marginBottom: 12, padding: 14, backgroundColor: t.surfaceAlt, borderRadius: 16, borderWidth: 1, borderColor: t.border },
  defHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  defTerm: { flex: 1 },
  defText: { fontSize: 14, lineHeight: 21 },

  // Footer expand/collapse toggle — centered full-width, hairline top border, ~44px tap target.
  toggle: { minHeight: 44, alignItems: 'center', justifyContent: 'center', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.border },
  togglePressed: { backgroundColor: t.surfaceAlt },          // visible press state (reuses a token)
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  // Up Next card — the finished board's second act.
  nextCard: { marginTop: 12, borderTopWidth: 1, borderTopColor: t.border, paddingTop: 12, paddingHorizontal: 16, paddingBottom: 14, gap: 4 },
  nextName: { fontSize: 17, lineHeight: 22 },
  nextLine: { fontSize: 12.5, flexShrink: 1 },
});
