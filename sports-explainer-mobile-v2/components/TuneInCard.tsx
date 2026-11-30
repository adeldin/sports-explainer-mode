import { useMemo } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Theme } from '../lib/theme';
import { Game, GameProbable, toLocalDayString } from '../lib/scoreboard';
import { Language } from '../lib/api';
import { UI_STRINGS } from '../lib/strings';
import WatchOn from './WatchOn';
import { Card, T, SPACE } from './ui2';

// ONE reusable game-context card, TWO placements (variant):
//   • 'tunein'  — pre-game (scheduled): the analog of PlayCard (live) / RecapCard (final). Eyebrow
//     "UP NEXT" + a FIRST-CLASS prominent "Watch on {networks}" row (the TV hook).
//   • 'context' — appended at the BOTTOM of the LIVE card stack (the "Game Information" reference
//     block ESPN/Yahoo put there). Eyebrow "GAME INFO", NO TV row here (the live card shows a quiet
//     TV row UP HIGH via <WatchOn variant="quiet">, so the star PlayCard isn't crowded).
// Shows matchup + stage/round + LOCAL time + venue, and — WHEN PRESENT — records, starting pitchers,
// weather. Every field conditional: rich MLB game shows everything; a bare World Cup fixture shows
// matchup + stage + time + venue. No odds/tickets/officials/box-score (locked mission calls).
interface Props {
  game: Game;
  language: Language;
  variant?: 'tunein' | 'context';
}

export const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Device-LOCAL start time (never the game's tz / UTC). English weekday+month abbrevs match DateStrip.
const fmtLocalTime = (d: Date): string => {
  let h = d.getHours();
  const m = d.getMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
};
export const fmtLocal = (ms?: number): string => {
  if (!ms) return '';
  const d = new Date(ms);
  return `${WD[d.getDay()]}, ${MO[d.getMonth()]} ${d.getDate()} · ${fmtLocalTime(d)}`;
};
// The same device-LOCAL start in a short form for a score row: just the time ("12:00 PM") when the
// game falls on the day being shown (`shownDay`, dashed YYYY-MM-DD local), else "Sun 12:00 PM".
export const fmtLocalShort = (ms: number, shownDay?: string): string => {
  const d = new Date(ms);
  const day = toLocalDayString(d);
  return day === shownDay ? fmtLocalTime(d) : `${WD[d.getDay()]} ${fmtLocalTime(d)}`;
};

export default function TuneInCard({ game, language, variant = 'tunein' }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];
  const isContext = variant === 'context';

  const timeLine = fmtLocal(game.startTime) || game.status;
  const venueLine = game.venue
    ? `${game.venue}${game.venueCity ? ` · ${game.venueCity}` : ''}`
    : '';
  const weather = game.weather;
  const weatherLine = weather && (weather.temperature != null || weather.displayValue)
    ? `${weather.temperature != null ? `${weather.temperature}°` : ''}${weather.temperature != null && weather.displayValue ? ', ' : ''}${weather.displayValue || ''}`
    : '';

  const TeamRow = ({ logo, name, record }: { logo?: string; name: string; record?: string }) => (
    <View style={styles.teamRow}>
      {!!logo && <Image source={{ uri: logo }} style={styles.teamLogo} resizeMode="contain" />}
      <T variant="title" style={styles.teamName} numberOfLines={1}>{name}</T>
      {!!record && <T variant="small" weight="bold" tone="secondary">{record}</T>}
    </View>
  );

  const ProbLine = ({ p }: { p: GameProbable }) => (
    <View style={styles.probLine}>
      {!!p.headshot && <Image source={{ uri: p.headshot }} style={styles.probHeadshot} resizeMode="cover" />}
      <T variant="body" weight="bold" style={{ flex: 1 }} numberOfLines={1}>{p.name}</T>
      {!!p.record && <T variant="small" weight="semi" tone="secondary">{p.record}</T>}
    </View>
  );

  // One fact line: a drawn mark (2.0: Ionicons, not emoji) and the text.
  const InfoLine = ({ icon, text, tone = 'secondary', style }: { icon: keyof typeof Ionicons.glyphMap; text: string; tone?: 'secondary' | 'accent'; style?: object }) => (
    <View style={[styles.infoLine, style]}>
      <Ionicons name={icon} size={15} color={tone === 'accent' ? theme.accentText : theme.textMuted} />
      <T variant="small" weight={tone === 'accent' ? 'bold' : 'semi'} tone={tone} style={{ flexShrink: 1 }}>{text}</T>
    </View>
  );

  return (
    <Card style={styles.card}>
      <View style={styles.eyebrowRow}>
        <Ionicons name={isContext ? 'clipboard-outline' : 'time-outline'} size={13} color={theme.textSecondary} />
        <T variant="eyebrow">{isContext ? S.gameInfoEyebrow : S.tuneInEyebrow}</T>
      </View>

      {/* Matchup — away over home (the "away at home" reading), logos + records when present. */}
      <View style={styles.matchup}>
        <TeamRow logo={game.awayLogo} name={game.awayTeamFull || game.awayTeam} record={game.awayRecord} />
        <TeamRow logo={game.homeLogo} name={game.homeTeamFull || game.homeTeam} record={game.homeRecord} />
      </View>

      {/* Stage/round — newcomer stakes context ("Round of 32"). Suppressed for regular-season. */}
      {!!game.stage && <InfoLine icon="trophy-outline" text={game.stage} tone="accent" style={{ marginTop: 12 }} />}

      {!!timeLine && <InfoLine icon="calendar-outline" text={timeLine} style={{ marginTop: 12 }} />}
      {!!venueLine && <InfoLine icon="location-outline" text={venueLine} style={{ marginTop: 4 }} />}

      {/* Watch on — FIRST-CLASS (prominent), pre-game ONLY. On the live card the TV row lives up
          high as the quiet variant, so it's omitted here to avoid a second, competing TV element. */}
      {!isContext && <WatchOn broadcasts={game.broadcasts} language={language} variant="prominent" />}


      {/* Probable starters — MLB (pitchers). Absent elsewhere → whole block hidden. */}
      {(game.awayProbable || game.homeProbable) && (
        <View style={styles.section}>
          <T variant="eyebrow" tone="accent" style={styles.sectionTitle}>{S.tuneInProbables}</T>
          {game.awayProbable && <ProbLine p={game.awayProbable} />}
          {game.homeProbable && <ProbLine p={game.homeProbable} />}
        </View>
      )}

      {/* Weather — outdoor-MLB color. Hidden when absent. */}
      {!!weatherLine && <InfoLine icon="partly-sunny-outline" text={weatherLine} style={{ marginTop: 14 }} />}
    </Card>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  // 2.0: the shared Card in the gutter, in place of the old striped card.
  card: { marginHorizontal: SPACE.gutter, marginBottom: 16, padding: 18 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  matchup: { gap: 8 },
  teamRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  teamLogo: { width: 28, height: 28 },
  teamName: { fontSize: 18, lineHeight: 23, flex: 1 },
  infoLine: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  section: { marginTop: 16, borderTopWidth: 1, borderTopColor: t.border, paddingTop: 12 },
  sectionTitle: { letterSpacing: 1, marginBottom: 10 },
  probLine: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  probHeadshot: { width: 28, height: 28, borderRadius: 14, backgroundColor: t.surface },
});
