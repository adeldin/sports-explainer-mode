import { useMemo, useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme, Theme } from '../lib/theme';
import { SPORTS } from '../lib/sports';
import { Language } from '../lib/api';
import { UI_STRINGS } from '../lib/strings';
import { WatchCandidate } from '../lib/watchNext';
import { WHY_YOUD_LIKE_IT } from '../lib/whyYoudLikeIt';
import { Card, T, LiveDot, SportIcon, hasSportIcon, SPACE, TILE_WHITE } from './ui2';

// Glanceable "Watch Next" card (Weather-app pattern): collapsed = matchup + status +
// sport; the whole top area is the PRIMARY tap → opens the game. A separate "Why
// watch?" gesture expands the data-driven (same-sport) or hook (discovery) reason.
// variant switches the eyebrow only: 'watch-next' (end-of-game / same-sport-live)
// vs 'live-now' (the current sport has nothing live → cross-sport discovery).
interface Props {
  rec: WatchCandidate;
  isDiscovery: boolean;     // pick is a different parent sport than the just-finished game
  variant: 'watch-next' | 'live-now';
  language: Language;
  onOpen: () => void;       // navigate into the recommended game (parent decides reset path)
}

export default function WatchNextCard({ rec, isDiscovery, variant, language, onOpen }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];
  const [expanded, setExpanded] = useState(false);

  // Badge reflects the RECOMMENDED game's real status (not the variant): live → the shared LiveDot +
  // LIVE NOW (live token), scheduled → a drawn clock + STARTING SOON (teal). The honest body matchup
  // line below already mirrors this. 2.0: no emoji; the sport mark is the hand-drawn SportIcon.
  const isLive = rec.status === 'live';
  const eyebrowLabel = isLive ? S.liveNowLabel : S.watchNextStartingSoon;

  const meta = SPORTS.find(s => s.key === rec.sport);
  const sportLabel = meta?.label ?? rec.sport;

  const scoreStr =
    rec.status === 'live' && rec.homeScore != null && rec.awayScore != null
      ? `${rec.awayTeam} ${rec.awayScore} - ${rec.homeTeam} ${rec.homeScore}`
      : '';

  const why = isDiscovery
    ? (WHY_YOUD_LIKE_IT[rec.sport] ?? `A great ${sportLabel} matchup to discover.`)
    : rec.status === 'live'
      ? `Another ${sportLabel} game on right now${scoreStr ? `: ${scoreStr}` : ''}.`
      : `The next ${sportLabel} game, starting soon.`;

  const toggle = () => { Haptics.selectionAsync(); setExpanded(e => !e); };

  return (
    <Card style={styles.card}>
      <View style={styles.eyebrowRow}>
        <View style={styles.badge}>
          {isLive ? <LiveDot /> : <Ionicons name="time-outline" size={13} color={theme.accentCool} />}
          <T variant="eyebrow" tone={isLive ? 'live' : undefined} style={!isLive && { color: theme.accentCool }}>{eyebrowLabel}</T>
        </View>
        <View style={styles.badge}>
          {hasSportIcon(rec.sport) && (
            <View style={styles.sportTile}><SportIcon sport={rec.sport} size={16} /></View>
          )}
          <T variant="small" weight="bold" tone="muted" style={{ fontSize: 12 }}>{sportLabel}</T>
        </View>
      </View>

      {/* PRIMARY tap → open the game */}
      <TouchableOpacity activeOpacity={0.7} onPress={onOpen} style={styles.main} accessibilityRole="button">
        <T variant="title" style={styles.matchup}>{rec.awayTeam} vs {rec.homeTeam}</T>
        {rec.status === 'live'
          ? (
            <View style={styles.liveRow}>
              <LiveDot size={7} pulse={false} />
              <T variant="small" weight="bold" tone="accent">LIVE{scoreStr ? `  ·  ${scoreStr}` : ''}</T>
            </View>
          )
          : <T variant="small" weight="semi" tone="secondary" style={{ marginTop: 4 }}>{rec.statusLabel || 'Upcoming'}</T>}
      </TouchableOpacity>

      {/* SEPARATE gesture → expand the "why" (does not navigate) */}
      <TouchableOpacity activeOpacity={0.7} onPress={toggle} style={styles.whyRow} accessibilityRole="button" accessibilityState={{ expanded }}>
        <T variant="small" weight="bold" style={{ color: theme.accentCoolLight }}>{expanded ? 'Hide' : 'Why watch?'}</T>
        <Ionicons name={expanded ? 'chevron-down' : 'chevron-forward'} size={15} color={theme.accentCoolLight} />
      </TouchableOpacity>
      {expanded && <T variant="small" tone="secondary" style={styles.whyText}>{why}</T>}
    </Card>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  // 2.0: the shared Card. The teal "discovery" accent (t.accentCool) stays on the eyebrow and the
  // why link; the LIVE line stays orange (real signal).
  card: { marginHorizontal: SPACE.gutter, marginBottom: 16 },
  eyebrowRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  sportTile: { width: 22, height: 22, borderRadius: 7, backgroundColor: TILE_WHITE, alignItems: 'center', justifyContent: 'center' },
  main: { paddingVertical: 2 },
  matchup: { fontSize: 19, lineHeight: 24 },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  whyRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  whyText: { fontSize: 14, lineHeight: 21, marginTop: 8 },
});
