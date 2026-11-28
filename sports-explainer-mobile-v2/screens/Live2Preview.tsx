// DEV ONLY. A place to look at the 2.0 Game screen parts on a device or emulator before they go
// into LiveScreen (docs/DESIGN-2.0.md, phase 2a). App.tsx adds this tab only when __DEV__ is true,
// so it can never ship in a store build. Its own words are plain English on purpose: nobody but the
// team ever sees this screen.
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, View, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../lib/theme';
import { useAppState } from '../lib/appState';
import { fetchGameSummary, clockLabel, flowConfig, swingLabel, posterCenterLabel, inningLabel, HALF_INNING_SECONDS, type GameSummary, type ScoreHeader } from '../lib/gameSummary';
import { UI_STRINGS } from '../lib/strings';
import type { Sport } from '../lib/api';
import { T, Card, Segments, TabBarSpacer, SPACE } from '../components/ui2';
import { ScorePoster, GameFlow, NumbersPanel, PlayersPanel, WinChanceTag } from '../components/live2';

// The games the preview can show (the switch under the title). `breakAfter`: the live mode shows
// the game stopped at the end of that period (hockey has no win-chance series to cut).
const GAMES = {
  nfl: { sport: 'nfl' as Sport, event: '401873081', title: 'Bears at Lions', liveAt: 3160, liveLabel: 'Live at Q4 7:20' },
  // 3 x 720 + (720 - 184): Q4 3:04, just after Buddy Hield's three.
  nba: { sport: 'nba' as Sport, event: '401909318', title: 'Bulls at Hornets', liveAt: 2696, liveLabel: 'Live at Q4 3:04' },
  // NHL: no win-chance series from ESPN, so the live mode is the second intermission.
  nhl: { sport: 'nhl' as Sport, event: '401892797', title: 'Utah at Predators (shootout)', liveAt: 0, liveLabel: 'End of 2nd', breakAfter: 2 },
  // MLB World Series Game 4, 12 innings. Live: two at-bats into the bottom of the 7th.
  mlb: { sport: 'mlb' as Sport, event: '401908045', title: 'Brewers at Rays, WS Game 4 (12 innings)', liveAt: 13 * HALF_INNING_SECONDS + 100, liveLabel: 'Live in the Bot 7th' },
  // Soccer (phase 2e): no win-chance series either, so the live mode is half-time. Three matches
  // under the Soccer switch: regulation, extra time, penalties.
  epl: { sport: 'epl' as Sport, event: '401879226', title: 'Man Utd 0 Brentford 4 (Premier League)', liveAt: 0, liveLabel: 'Half-time', halftime: true },
  aet: { sport: 'worldcup' as Sport, event: '760517', title: 'World Cup final, Spain 1 Argentina 0 after extra time', liveAt: 0, liveLabel: 'Half-time', halftime: true },
  pens: { sport: 'worldcup' as Sport, event: '760489', title: 'Germany 1 Paraguay 1, Paraguay on penalties', liveAt: 0, liveLabel: 'Half-time', halftime: true },
} as const;
type GameKey = keyof typeof GAMES;
const SOCCER_GAMES: GameKey[] = ['epl', 'aet', 'pens'];

// The score header as it stood at `seconds`, rebuilt from the win-chance points, which carry the
// score after every play (preview only).
function headerAt(g: GameSummary, seconds: number): ScoreHeader | null {
  const h = g.header;
  const pts = g.winChance?.points.filter(p => p.seconds <= seconds);
  if (!h || !pts?.length) return h;
  const last = pts[pts.length - 1];
  const periods = { away: h.periodLabels.map(() => 0 as number | null), home: h.periodLabels.map(() => 0 as number | null) };
  let pa = 0, ph = 0;
  for (const s of pts) {
    const i = s.period - 1;
    if (periods.away[i] !== undefined) periods.away[i] = (periods.away[i] ?? 0) + (s.awayScore - pa);
    if (periods.home[i] !== undefined) periods.home[i] = (periods.home[i] ?? 0) + (s.homeScore - ph);
    pa = s.awayScore; ph = s.homeScore;
  }
  // Periods not reached yet stay empty.
  for (let i = last.period; i < h.periodLabels.length; i++) { periods.away[i] = null; periods.home[i] = null; }
  return {
    ...h, state: 'in', completed: false, statusName: 'STATUS_IN_PROGRESS', period: last.period, clock: last.clock,
    statusDetail: last.half ? `${last.half === 'top' ? 'Top' : 'Bot'} ${last.period}` : h.statusDetail,
    away: { ...h.away, score: last.awayScore, periods: periods.away, winner: false, ...(h.away.hits !== undefined ? { hits: null, errors: null } : {}) },
    home: { ...h.home, score: last.homeScore, periods: periods.home, winner: false, ...(h.home.hits !== undefined ? { hits: null, errors: null } : {}) },
  };
}

// The score header stopped at the end of period `n`, in the break ESPN calls "End of 2nd"
// (preview only: shows the poster's break label).
function headerInBreak(h: ScoreHeader | null, n: number): ScoreHeader | null {
  if (!h) return h;
  const cut = (p: (number | null)[]) => p.map((v, i) => (i < n ? v : null));
  const total = (p: (number | null)[]) => p.slice(0, n).reduce<number>((a, b) => a + (b ?? 0), 0);
  return {
    ...h, state: 'in', completed: false, statusName: 'STATUS_END_PERIOD', statusDetail: `End of ${n === 2 ? '2nd' : n === 1 ? '1st' : `${n}th`}`,
    period: n, clock: '0:00',
    away: { ...h.away, score: total(h.away.periods), periods: cut(h.away.periods), winner: false },
    home: { ...h.home, score: total(h.home.periods), periods: cut(h.home.periods), winner: false },
  };
}

// Soccer at half-time: the first half's goals only, ESPN's half-time status (preview only).
function headerAtHalfTime(h: ScoreHeader | null): ScoreHeader | null {
  if (!h) return h;
  const half = (t: ScoreHeader['away']) => ({ ...t, score: t.periods[0] ?? 0, periods: [t.periods[0] ?? null, null], winner: false, shootout: undefined });
  return {
    ...h, state: 'in', completed: false, statusName: 'STATUS_HALFTIME', statusDetail: 'HT', period: 1, clock: "45'",
    periodLabels: h.periodLabels.slice(0, 2), away: half(h.away), home: half(h.home),
  };
}

export default function Live2Preview() {
  const { theme } = useTheme();
  const { language } = useAppState();
  const [g, setG] = useState<GameSummary | null | undefined>(undefined);
  const [mode, setMode] = useState<'final' | 'live'>('final');
  const [which, setWhich] = useState<GameKey>('nfl');
  const [refreshing, setRefreshing] = useState(false);
  const game = GAMES[which];
  const SPORT = game.sport, EVENT = game.event, LIVE_AT = game.liveAt;
  const flow = flowConfig(SPORT)!;

  const load = () => fetchGameSummary(SPORT, EVENT).then(setG);
  useEffect(() => {
    let alive = true;
    fetchGameSummary(SPORT, EVENT).then(r => { if (alive) setG(r); });
    return () => { alive = false; };
  }, [SPORT, EVENT]);
  // Only ever draw the summary of the game the switch shows.
  const cur = g && g.eventId === EVENT ? g : g === null ? null : undefined;

  const live = mode === 'live';
  const breakAfter = 'breakAfter' in game ? game.breakAfter : undefined;
  const halftime = 'halftime' in game;
  const header = useMemo(
    () => (cur ? (live ? (halftime ? headerAtHalfTime(cur.header) : breakAfter ? headerInBreak(cur.header, breakAfter) : headerAt(cur, LIVE_AT)) : cur.header) : null),
    [cur, live, LIVE_AT, breakAfter, halftime],
  );
  const scoreText = useMemo(() => new Map((cur?.scoringChances ?? []).map(s => [s.playId, s.text])), [cur]);
  const S = UI_STRINGS[language];
  const momentLabel = flow.innings
    ? (period: number, _clock: string, half?: 'top' | 'bottom') => inningLabel(period, half, { top: S.inTop, bottom: S.inBot })
    : undefined;

  // The same centre words as the Game view (lib/gameSummary posterCenterLabel). Baseball's live
  // mode shows the half-inning label the chart uses.
  const center = (() => {
    if (!header) return '';
    if (live && flow.innings) {
      const last = cur?.winChance?.points.filter(p => p.seconds <= LIVE_AT).at(-1);
      return last ? inningLabel(last.period, last.half, { top: S.inTop, bottom: S.inBot }) : '';
    }
    return posterCenterLabel(header, flow, S.gvFinal, '', { ft: S.scFullTime, ht: S.scHalfTime, aet: S.scAfterExtra, pens: S.scAfterPens });
  })();
  const chipLabel = (period: number, clock: string, half?: 'top' | 'bottom') =>
    (momentLabel ? momentLabel(period, clock, half) : clockLabel(period, clock, flow.regulationPeriods, flow.timedOvertime, flow.periodPrefix));

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView
        contentContainerStyle={{ padding: SPACE.gutter, gap: SPACE.block }}
        refreshControl={<RefreshControl refreshing={refreshing} tintColor={theme.textSecondary}
          onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}>
        <View style={{ gap: 6 }}>
          <T variant="eyebrow">Dev preview · not in store builds</T>
          <T variant="display">2.0 Game parts</T>
          <T variant="small">{game.title}, event {EVENT}. Pull to reload.</T>
        </View>
        <Segments
          accessibilityLabel="Preview game"
          value={SOCCER_GAMES.includes(which) ? 'soc' : which}
          onChange={k => { setWhich(k === 'soc' ? 'epl' : k); setG(undefined); }}
          options={[{ key: 'nfl', label: 'NFL' }, { key: 'nba', label: 'NBA' }, { key: 'nhl', label: 'NHL' }, { key: 'mlb', label: 'MLB' }, { key: 'soc', label: 'Soccer' }]}
        />
        {SOCCER_GAMES.includes(which) && (
          <Segments
            accessibilityLabel="Preview soccer match"
            value={which}
            onChange={k => { setWhich(k); setG(undefined); }}
            options={[{ key: 'epl', label: 'EPL' }, { key: 'aet', label: 'Extra time' }, { key: 'pens', label: 'Penalties' }]}
          />
        )}
        <Segments
          accessibilityLabel="Preview mode"
          value={mode}
          onChange={setMode}
          options={[{ key: 'final', label: 'Final' }, { key: 'live', label: game.liveLabel }]}
        />

        {cur === undefined && <ActivityIndicator color={theme.textSecondary} />}
        {cur === null && <Card><T variant="body">Could not load the game summary. Check the connection and pull to reload.</T></Card>}

        {cur && header && (
          <ScorePoster key={`${which}-${mode}`} header={header} sport={SPORT} centerLabel={center} language={language} />
        )}

        {cur?.winChance && cur.header && (
          <GameFlow
            key={`flow-${which}-${mode}`}
            series={cur.winChance}
            away={cur.header.away}
            home={cur.header.home}
            language={language}
            maxSeconds={live ? LIVE_AT : undefined}
            momentText={p => (scoreText.has(p.playId) ? { title: scoreText.get(p.playId) } : null)}
            turnLabel={s => swingLabel(s, scoreText.get(s.playId), flow.cleanPlayText)}
            regulationPeriods={flow.regulationPeriods}
            periodSeconds={flow.periodSeconds}
            periodPrefix={flow.periodPrefix}
            timedOvertime={flow.timedOvertime}
            momentLabel={momentLabel}
          />
        )}

        {cur && !cur.winChance && (
          <Card><T variant="small">No win-chance series in this game&apos;s ESPN summary, so there is no Game flow card (the Game view leaves it out too).</T></Card>
        )}

        {cur?.teamStats && cur.header && (
          <NumbersPanel
            stats={cur.teamStats}
            away={cur.header.away}
            home={cur.header.home}
            sport={SPORT}
            language={language}
            note={live ? 'Preview: these are the final numbers. In the app they update live.' : undefined}
            onAsk={q => Alert.alert('Would ask the coach', q)}
          />
        )}

        {cur?.leaders && cur.header && (
          <PlayersPanel
            leaders={cur.leaders}
            away={cur.header.away}
            home={cur.header.home}
            sport={SPORT}
            language={language}
            note={live ? 'Preview: these are the final lines. In the app they update live.' : undefined}
          />
        )}

        {cur?.scoringChances && (
          <Card>
            <T variant="head" style={{ marginBottom: 8 }}>Scoring plays (tag check)</T>
            {cur.scoringChances.filter(s => !live || s.seconds <= LIVE_AT).map((s, i) => (
              <View key={s.playId} style={{ flexDirection: 'row', gap: 10, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: theme.border, alignItems: 'flex-start' }}>
                <View style={{ width: 64 }}>
                  <T variant="head" style={{ fontSize: 18, lineHeight: 20 }}>{chipLabel(s.period, s.clock, s.half)}</T>
                </View>
                <View style={{ flex: 1 }}>
                  <T variant="small" weight="bold" tone="primary">{s.text}</T>
                  <T variant="small" tabular style={{ fontSize: 12.5 }}>{`${cur.header?.away.shortName} ${s.awayScore}, ${cur.header?.home.shortName} ${s.homeScore}`}</T>
                </View>
                <WinChanceTag teamAbbr={s.teamAbbr} change={s.gain} language={language} />
              </View>
            ))}
          </Card>
        )}
        <TabBarSpacer />
      </ScrollView>
    </SafeAreaView>
  );
}
