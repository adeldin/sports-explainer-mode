// DEV ONLY. A place to look at the 2.0 Game screen parts on a device or emulator before they go
// into LiveScreen (docs/DESIGN-2.0.md, phase 2a). App.tsx adds this tab only when __DEV__ is true,
// so it can never ship in a store build. Its own words are plain English on purpose: nobody but the
// team ever sees this screen.
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, View, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../lib/theme';
import { useAppState } from '../lib/appState';
import { fetchGameSummary, clockLabel, flowConfig, swingLabel, type GameSummary, type ScoreHeader } from '../lib/gameSummary';
import type { Sport } from '../lib/api';
import { T, Card, Segments, TabBarSpacer, SPACE } from '../components/ui2';
import { ScorePoster, GameFlow, NumbersPanel, PlayersPanel, WinChanceTag } from '../components/live2';

// The two games the preview can show (the switch under the title).
const GAMES = {
  nfl: { sport: 'nfl' as Sport, event: '401873081', title: 'Bears at Lions', liveAt: 3160, liveLabel: 'Live at Q4 7:20' },
  // 3 x 720 + (720 - 184): Q4 3:04, just after Buddy Hield's three.
  nba: { sport: 'nba' as Sport, event: '401909318', title: 'Bulls at Hornets', liveAt: 2696, liveLabel: 'Live at Q4 3:04' },
} as const;
type GameKey = keyof typeof GAMES;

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
    ...h, state: 'in', completed: false, period: last.period, clock: last.clock,
    away: { ...h.away, score: last.awayScore, periods: periods.away, winner: false },
    home: { ...h.home, score: last.homeScore, periods: periods.home, winner: false },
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
  const header = useMemo(() => (cur ? (live ? headerAt(cur, LIVE_AT) : cur.header) : null), [cur, live, LIVE_AT]);
  const scoreText = useMemo(() => new Map((cur?.scoringChances ?? []).map(s => [s.playId, s.text])), [cur]);

  const center = (() => {
    if (!header) return '';
    if (live) return clockLabel(header.period ?? 4, header.clock, flow.regulationPeriods, flow.timedOvertime, flow.periodPrefix);
    const last = cur?.scoringChances?.at(-1);
    const winner = header.away.winner ? 'away' : header.home.winner ? 'home' : null;
    return last && winner && last.side === winner && last.period >= 4 ? `won at ${last.clock}` : 'Final';
  })();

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
          value={which}
          onChange={k => { setWhich(k); setG(undefined); }}
          options={[{ key: 'nfl', label: 'NFL' }, { key: 'nba', label: 'NBA' }]}
        />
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
          />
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
                <View style={{ width: 54 }}>
                  <T variant="head" style={{ fontSize: 18, lineHeight: 20 }}>{`Q${s.period}`}</T>
                  <T variant="small" tabular style={{ fontSize: 11.5 }}>{s.clock}</T>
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
