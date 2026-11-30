import { useMemo, useState } from 'react';
import { View, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme, Theme } from '../lib/theme';
import { Language, MatchEvent } from '../lib/api';
import { UI_STRINGS } from '../lib/strings';
import { sortEvents, eventKind, isGoal, hasEvents, EventKind } from '../lib/matchTimeline';
import { teamKey } from '../lib/teamKey';
import { T, SportIcon, SPACE, RADIUS, TILE_WHITE } from './ui2';

// A small drawn mark for each event kind (2.0: no emoji). Cards are coloured rounded rectangles,
// as a referee's card looks; the rest are Ionicons in theme colours.
const CARD_YELLOW = '#FFCC00';
const CARD_RED = '#E0362C';
function EventMark({ kind, theme }: { kind: EventKind; theme: Theme }) {
  switch (kind) {
    case 'goal': return <Ionicons name="football" size={16} color={theme.accentText} />;
    case 'yellow': return <View style={{ width: 11, height: 15, borderRadius: 2.5, backgroundColor: CARD_YELLOW }} />;
    case 'red': return <View style={{ width: 11, height: 15, borderRadius: 2.5, backgroundColor: CARD_RED }} />;
    case 'sub': return <Ionicons name="swap-horizontal" size={16} color={theme.textSecondary} />;
    case 'miss': return <Ionicons name="close-circle-outline" size={16} color={theme.live} />;
    default: return <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: theme.textMuted }} />;
  }
}

// Soccer "Match Timeline" (premium-free) — renders the Highlightly `events` the explain response
// now carries, as a glanceable expandable section. Mirrors the MLB Play-by-Play (PastPlays)
// section pattern, minus the per-row fetch (events are static, from props). Soccer-only; the
// no-events state (common early in a 0-0 match) is intentional, not an error.
interface Props {
  events: MatchEvent[];
  language: Language;
  // Home/away identity for matching each event's team NAME to a crest (logo). Optional — the
  // timeline renders fine without it (just no crests).
  teams?: {
    home: { name: string; logo?: string };
    away: { name: string; logo?: string };
  };
}

export default function MatchTimeline({ events, language, teams }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];
  const [open, setOpen] = useState(true);
  const sorted = useMemo(() => sortEvents(events), [events]);

  // Match an event's team NAME to the home/away crest using tolerant normalization (teamKey:
  // token-sort + diacritic strip + nation aliases) — the event name is the Highlightly FULL name
  // (e.g. "Spain", "Korea Republic") and teams.{home,away}.name is now the ESPN full display name.
  // Returns undefined (→ no crest, never a broken image) when there's no teams prop, no match, or
  // the matched side has no logo.
  const crestFor = (team?: string): string | undefined => {
    if (!teams || !team) return undefined;
    const k = teamKey(team);
    if (!k) return undefined;
    if (k === teamKey(teams.home.name)) return teams.home.logo;
    if (k === teamKey(teams.away.name)) return teams.away.logo;
    return undefined;
  };

  return (
    <View style={styles.wrap}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => { Haptics.selectionAsync(); setOpen(o => !o); }}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={S.matchTimelineTitle}
        accessibilityState={{ expanded: open }}>
        <View style={styles.headerLeft}>
          <View style={styles.sportTile}><SportIcon sport="soccer" size={18} /></View>
          <T variant="body" weight="bold" style={{ flexShrink: 1 }}>{S.matchTimelineTitle}</T>
        </View>
        <Ionicons name={open ? 'chevron-down' : 'chevron-forward'} size={17} color={theme.textMuted} />
      </TouchableOpacity>

      {open && (
        !hasEvents(sorted) ? (
          <T variant="small" tone="secondary" style={styles.empty}>{S.matchTimelineEmpty}</T>
        ) : (
          sorted.map((e, i) => {
            // Secondary line: the assist/sub detail if present, else the event TYPE label — but
            // only when the player is the row's primary text. This makes a missed-penalty row read
            // "Missed Penalty" next to the player instead of a bare, ambiguous mark. (When there's no
            // player the type is already the primary line, so we don't repeat it.)
            const secondary = e.detail || (e.player ? (e.type || '') : '');
            const crest = crestFor(e.team);
            return (
              <View key={`${e.minute ?? '?'}-${e.type ?? ''}-${e.player ?? ''}-${i}`} style={styles.row}>
                <T variant="small" weight="bold" tone="muted" tabular style={styles.minute}>{typeof e.minute === 'number' ? `${e.minute}'` : ''}</T>
                <View style={styles.icon} accessible accessibilityLabel={e.type || undefined}><EventMark kind={eventKind(e.type)} theme={theme} /></View>
                {crest ? <Image source={{ uri: crest }} style={styles.crest} resizeMode="contain" /> : null}
                <View style={styles.rowText}>
                  <T variant="small" weight={isGoal(e.type) ? 'bold' : 'semi'} tone={isGoal(e.type) ? 'accent' : 'primary'} style={styles.player} numberOfLines={1}>
                    {e.player || e.type || ''}
                  </T>
                  {!!secondary && <T variant="small" tone="secondary" style={styles.detail} numberOfLines={1}>{secondary}</T>}
                </View>
              </View>
            );
          })
        )
      )}
    </View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  wrap: { marginHorizontal: SPACE.gutter, marginBottom: 16, backgroundColor: t.surface, borderRadius: RADIUS.card, borderWidth: 1, borderColor: t.border, overflow: 'hidden' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, gap: 10 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  sportTile: { width: 26, height: 26, borderRadius: 8, backgroundColor: TILE_WHITE, alignItems: 'center', justifyContent: 'center' },
  empty: { fontSize: 14, lineHeight: 21, paddingHorizontal: 16, paddingBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderTopWidth: 1, borderTopColor: t.border, gap: 10 },
  minute: { fontSize: 13, width: 34 },
  icon: { width: 22, alignItems: 'center', justifyContent: 'center' },
  // Team crest — small, matches the GameCard logo sizing for consistency.
  crest: { width: 18, height: 18 },
  rowText: { flex: 1 },
  player: { fontSize: 14 },
  detail: { fontSize: 12, lineHeight: 16, marginTop: 1 },
});
