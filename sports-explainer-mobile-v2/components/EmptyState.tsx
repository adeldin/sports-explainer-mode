import { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Theme } from '../lib/theme';
import { Language } from '../lib/api';
import { UI_STRINGS } from '../lib/strings';
import { MONTHS, SEASON_WINDOWS, isOffSeason } from '../lib/sports';
import { T, Cta, SportTile, hasSportIcon, RADIUS } from './ui2';

interface Props {
  sport: string;
  reason: 'no-games' | 'off-season' | 'select-game';
  language: Language;
  seasonEnded?: boolean; // in-window sport whose season just finished (NBA/NHL in June)
  // Opens the Next Game Finder. Optional so this stays a pure presentational component: the caller
  // owns the modal and decides which surfaces get the action. Passing nothing renders no button —
  // which is what tennis/golf/cricket want, since they have tournaments rather than fixtures.
  onFindNextGame?: () => void;
}

export default function EmptyState({ sport, reason, language, seasonEnded, onFindNextGame }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];

  // The way OUT of an empty state. Rendered in the fixture-sport branches below (not tennis/golf/
  // cricket, and not 'select-game' — there the user already has games and just hasn't picked one).
  const findBtn = onFindNextGame ? (
    <Cta label={S.findNextGame} icon="search" onPress={onFindNextGame} haptic={false} style={styles.findBtn} />
  ) : null;

  // 2.0: the sport's hand-drawn icon on its white tile (was an emoji). A key with no drawing gets
  // a drawn calendar mark on the same tile.
  const sportMark = hasSportIcon(sport)
    ? <SportTile sport={sport} size={72} showRing={false} style={styles.emoji} />
    : (
      <View style={[styles.emoji, styles.fallbackTile]}>
        <Ionicons name="calendar-outline" size={34} color={theme.accentText} />
      </View>
    );
  const names: Record<string, string> = {
    mlb: S.spBaseball, nfl: S.spFootball, nba: S.spBasketball, nhl: S.spHockey,
    soccer: S.spSoccer, worldcup: S.spWorldCup, rugby: S.spRugby,
    wnba: S.spWnba, epl: S.spPremierLeague, laliga: S.spLaLiga, seriea: S.spSerieA, bundesliga: S.spBundesliga,
    mlr: S.spMlr, nationscup: S.spRugbySport, superrugby: S.spSuperRugby,
    championscup: S.spChampionsCup, challengecup: S.spChallengeCup,
    cfb: S.spCollegeFootball, cbb: S.spCollegeBasketball,
    tennis: S.spTennis, golf: S.spGolf, cricket: S.spCricket,
  };
  const sportName = names[sport] || sport.toUpperCase();

  const detectedOffSeason = reason === 'no-games' && isOffSeason(sport);
  const effectiveReason = detectedOffSeason ? 'off-season' : reason;

  if (effectiveReason === 'select-game') {
    // No icon here on purpose. This state means "games are listed above, tap one" — it is a
    // POINTER, not an event. The old radar emoji was the generic fallback glyph, read as a broken-image
    // placeholder on a dark screen, and sat visually off-centre against the text beneath it.
    return (
      <View style={styles.container}>
        <T variant="body" weight="bold" tone="secondary" style={styles.selectPrompt}>{S.selectGame}</T>
      </View>
    );
  }

  // Season just ended (NBA/NHL still inside their Oct–June window): no more games this
  // season. Use the SAME window format as the off-season branch for consistency —
  // "No {Sport} games right now. The season runs {window}. Check back then!" — with a
  // clean generic fallback when no window is known.
  if (reason === 'no-games' && seasonEnded) {
    const w = SEASON_WINDOWS[sport];
    const seasonSub = w
      ? S.seasonRuns.replace('{start}', MONTHS[w.start - 1]).replace('{end}', MONTHS[w.end - 1])
      : S.offSeasonSub;
    return (
      <View style={styles.container}>
        {sportMark}
        <T variant="title" style={styles.title}>{S.seasonTitle.replace('{sport}', sportName)}</T>
        <T variant="small" tone="muted" style={styles.subtitle}>{seasonSub}</T>
        {findBtn}
      </View>
    );
  }

  // World Cup is data-driven: with no live games, show the "every 4 years" note.
  if (reason === 'no-games' && sport === 'worldcup') {
    return (
      <View style={styles.container}>
        {sportMark}
        <T variant="title" style={styles.title}>{S.seasonTitle.replace('{sport}', sportName)}</T>
        <T variant="small" tone="muted" style={styles.subtitle}>{S.worldCupRuns}</T>
        {findBtn}
      </View>
    );
  }

  // Learn Mode sports with no live data (year-round, but nothing on right now).
  if (reason === 'no-games' && sport === 'cricket') {
    return (
      <View style={styles.container}>
        {sportMark}
        <T variant="title" style={styles.title}>{S.noCricketData}</T>
        <T variant="small" tone="muted" style={styles.subtitle}>{S.noCricketDataSub}</T>
      </View>
    );
  }
  if (reason === 'no-games' && (sport === 'tennis' || sport === 'golf')) {
    return (
      <View style={styles.container}>
        {sportMark}
        <T variant="title" style={styles.title}>{S.noTournaments}</T>
        <T variant="small" tone="muted" style={styles.subtitle}>{S.noTournamentsSub}</T>
      </View>
    );
  }

  if (effectiveReason === 'off-season') {
    const w = SEASON_WINDOWS[sport];
    const seasonSub = (sport === 'worldcup' || !w)
      ? S.worldCupRuns
      : S.seasonRuns.replace('{start}', MONTHS[w.start - 1]).replace('{end}', MONTHS[w.end - 1]);
    return (
      <View style={styles.container}>
        {sportMark}
        <T variant="title" style={styles.title}>{S.seasonTitle.replace('{sport}', sportName)}</T>
        <T variant="small" tone="muted" style={styles.subtitle}>{seasonSub}</T>
        {findBtn}
      </View>
    );
  }

  // no-games
  return (
    <View style={styles.container}>
      {sportMark}
      <T variant="title" style={styles.title}>{S.noGames.replace('{sport}', sportName)}</T>
      <T variant="small" tone="muted" style={styles.subtitle}>{S.pullRefresh}</T>
      {findBtn}
    </View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  // marginBottom separates this block from whatever follows it — on dead-sport screens that's the
  // Watch Next card, and the Find CTA was sitting directly on top of it, reading as one element.
  container: { alignItems: 'center', marginTop: 60, marginBottom: 24, paddingHorizontal: 32, gap: 12 },
  emoji: { marginBottom: 8 },
  fallbackTile: { width: 72, height: 72, borderRadius: RADIUS.tile, backgroundColor: t.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  selectPrompt: { textAlign: 'center' },
  title: { fontSize: 19, lineHeight: 25, textAlign: 'center' },
  subtitle: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
  // The one action on an otherwise dead screen — deliberately the brightest thing in the container.
  findBtn: { marginTop: 6, alignSelf: 'center' },
});
