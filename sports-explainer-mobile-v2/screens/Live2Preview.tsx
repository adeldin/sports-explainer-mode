// DEV ONLY. A place to look at the 2.0 Game screen parts on a device or emulator before they go
// into LiveScreen (docs/DESIGN-2.0.md, phase 2a). App.tsx adds this tab only when __DEV__ is true,
// so it can never ship in a store build. Its own words are plain English on purpose: nobody but the
// team ever sees this screen.
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, View, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../lib/theme';
import { useAppState } from '../lib/appState';
import { fetchGameSummary, clockLabel, type GameSummary, type ScoreHeader } from '../lib/gameSummary';
import { T, Card, Segments, TabBarSpacer, SPACE } from '../components/ui2';
import { ScorePoster, GameFlow, NumbersPanel, PlayersPanel, WinChanceTag } from '../components/live2';

const EVENT = '401873081'; // Bears at Lions, 2026-11-26
const LIVE_AT = 3160;      // Q4 7:20, just after Chicago's 2-point try

// The score header as it stood at `seconds`, rebuilt from the scoring plays (preview only).
function headerAt(g: GameSummary, seconds: number): ScoreHeader | null {
  const h = g.header;
  const pts = g.winChance?.points.filter(p => p.seconds <= seconds);
  if (!h || !pts?.length) return h;
  const last = pts[pts.length - 1];
  const periods = { away: h.periodLabels.map(() => 0 as number | null), home: h.periodLabels.map(() => 0 as number | null) };
  let pa = 0, ph = 0;
  for (const s of g.scoringChances ?? []) {
    if (s.seconds > seconds) break;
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
  const [refreshing, setRefreshing] = useState(false);

  const load = () => fetchGameSummary('nfl', EVENT).then(setG);
  useEffect(() => { fetchGameSummary('nfl', EVENT).then(setG); }, []);

  const live = mode === 'live';
  const header = useMemo(() => (g ? (live ? headerAt(g, LIVE_AT) : g.header) : null), [g, live]);
  const scoreText = useMemo(() => new Map((g?.scoringChances ?? []).map(s => [s.playId, s.text])), [g]);

  const center = (() => {
    if (!header) return '';
    if (live) return clockLabel(header.period ?? 4, header.clock);
    const last = g?.scoringChances?.at(-1);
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
          <T variant="small">Bears at Lions, event {EVENT}. Pull to reload.</T>
        </View>
        <Segments
          accessibilityLabel="Preview mode"
          value={mode}
          onChange={setMode}
          options={[{ key: 'final', label: 'Final' }, { key: 'live', label: 'Live at Q4 7:20' }]}
        />

        {g === undefined && <ActivityIndicator color={theme.textSecondary} />}
        {g === null && <Card><T variant="body">Could not load the game summary. Check the connection and pull to reload.</T></Card>}

        {g && header && (
          <ScorePoster key={mode} header={header} sport="nfl" centerLabel={center} language={language} />
        )}

        {g?.winChance && g.header && (
          <GameFlow
            key={`flow-${mode}`}
            series={g.winChance}
            away={g.header.away}
            home={g.header.home}
            language={language}
            maxSeconds={live ? LIVE_AT : undefined}
            momentText={p => (scoreText.has(p.playId) ? { title: scoreText.get(p.playId) } : null)}
            turnLabel={s => s.type || null}
          />
        )}

        {g?.teamStats && g.header && (
          <NumbersPanel
            stats={g.teamStats}
            away={g.header.away}
            home={g.header.home}
            sport="nfl"
            language={language}
            note={live ? 'Preview: these are the final numbers. In the app they update live.' : undefined}
            onAsk={q => Alert.alert('Would ask the coach', q)}
          />
        )}

        {g?.leaders && g.header && (
          <PlayersPanel
            leaders={g.leaders}
            away={g.header.away}
            home={g.header.home}
            sport="nfl"
            language={language}
            note={live ? 'Preview: these are the final lines. In the app they update live.' : undefined}
          />
        )}

        {g?.scoringChances && (
          <Card>
            <T variant="head" style={{ marginBottom: 8 }}>Scoring plays (tag check)</T>
            {g.scoringChances.filter(s => !live || s.seconds <= LIVE_AT).map((s, i) => (
              <View key={s.playId} style={{ flexDirection: 'row', gap: 10, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: theme.border, alignItems: 'flex-start' }}>
                <View style={{ width: 54 }}>
                  <T variant="head" style={{ fontSize: 18, lineHeight: 20 }}>{`Q${s.period}`}</T>
                  <T variant="small" tabular style={{ fontSize: 11.5 }}>{s.clock}</T>
                </View>
                <View style={{ flex: 1 }}>
                  <T variant="small" weight="bold" tone="primary">{s.text}</T>
                  <T variant="small" tabular style={{ fontSize: 12.5 }}>{`${g.header?.away.shortName} ${s.awayScore}, ${g.header?.home.shortName} ${s.homeScore}`}</T>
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
