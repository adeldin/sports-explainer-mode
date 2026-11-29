import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { View, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T, FONT } from '../ui2';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, withSequence, withDelay, runOnJS, Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { Level } from '../../lib/api';
import { useAppState, getRank } from '../../lib/appState';
import { useTheme, Theme } from '../../lib/theme';
import { scheduleQuizReminder } from '../../lib/notifications';
import { VerdictCard, NextButton, StateCard, Prompt, useScoreFeedback, GameScoreHeader } from './kit';
import { ScoreboardArt } from '../../lib/readTheScoreArt';
import { SignalArt } from '../../lib/signalArt';
import { CrestHero } from '../../lib/crestKitArt';
import {
  buildJeopardyBoard, JeopardyBoard, JeopardyTile, COLUMN_META,
} from '../../lib/jeopardy';
import {
  BoardGrid, ClueChip, OptionList, TermPanel, ZoneClueField, TablePair,
  BoardSummary, CrestFallback, TileResult, TIER_LABEL,
} from './jeopardyTiles';
import type { AcademyGameProps } from '../../lib/academyGames';
import { clearHappyMoment } from '../../lib/reviewPrompt';
import { trackFeature } from '../../lib/usage';

// Sportswise Jeopardy — the Academy's capstone LESSON unit. A board of columns
// (one per engine the sport supports — built by lib/jeopardy) × 5 value rows
// (the tier ladder). Tap a tile → that engine's own VISUAL clue → answer →
// the tile banks its points and TEACHES (each engine's 4-depth exp, verbatim)
// → clear the board for a real completion summary. This component owns state
// and scoring only; everything it draws comes from the engines' art modules +
// the dedicated presentation module (jeopardyTiles — the swappable layer).

// Same scoring contract as QuizGame (the canonical award block, copied verbatim):
// base XP by the answered clue's difficulty tier + a capped combo bonus. The
// BOARD score (100–500 per tile) is session-local flavor — XP is what persists.
const QUIZ_POINTS: Record<Level, number> = { kid: 5, beginner: 10, intermediate: 20, expert: 40 };
const COMBO_BONUS_CAP = 10;

export default function JeopardyGame({ sportKeys }: AcademyGameProps) {
  const { level, notificationsEnabled, dailyStreak, recordQuizActivity, points, awardPoints } = useAppState();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // ── Board build: load → ready | friendly error (never a crash, never blank) ──
  // The static engines always produce columns, so 'error' is effectively
  // unreachable — guarded anyway (a blank game reads as a broken app).
  const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading');
  const [board, setBoard] = useState<JeopardyBoard | null>(null);
  // Re-arm on mount, not just disarm on unmount (the TeamPickGame remount fix).
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const load = useCallback(async () => {
    setStatus('loading');
    setResults({});
    setActive(null);
    setChosen(null);
    setBanked(0);
    setXpEarned(0);
    setCorrectCount(0);
    setBestStreak(0);
    setCombo(0);
    completionDone.current = false;
    try {
      const b = await buildJeopardyBoard(sportKeys);
      if (!mounted.current) return;
      if (!b.columns.length) { setStatus('error'); return; }
      setBoard(b);
      setStatus('ready');
    } catch {
      if (mounted.current) setStatus('error');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sportKeys]);
  useEffect(() => { load(); }, [load]);

  // ── Board / clue state ───────────────────────────────────────────────────
  const [results, setResults] = useState<Record<string, TileResult>>({});
  const [active, setActive] = useState<JeopardyTile | null>(null);
  // The active clue's answer: option index (score/signal/crest/term), spot key
  // (zone), or side 0|1 (table). null = not yet judged.
  const [chosen, setChosen] = useState<number | string | null>(null);
  const judged = chosen !== null;
  const [explainLevel, setExplainLevel] = useState<Level>(level);
  useEffect(() => { setExplainLevel(level); }, [level]);

  // Session tallies for the completion summary.
  const [banked, setBanked] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const totalTiles = board ? board.columns.reduce((n, c) => n + c.tiles.length, 0) : 0;
  const answeredCount = Object.keys(results).length;
  const boardCleared = status === 'ready' && totalTiles > 0 && answeredCount >= totalTiles;

  // In-session consecutive-correct counter (resets on a wrong answer or on unmount).
  const [combo, setCombo] = useState(0);
  // The header's bounce, milestone banner, "+N" float, points pulse and rank-up moment (kit).
  const feedback = useScoreFeedback(combo);
  const { flashPointsGain, celebrateRankUp } = feedback;


  // Any answer counts as activity — daily streak + the "come back" reminder,
  // once per mount (the canonical pattern), so an abandoned board still counts.
  const activityRecorded = useRef(false);
  const reminderArmed = useRef(false);
  const onAnswered = () => {
    let streakNow = dailyStreak;
    if (!activityRecorded.current) {
      activityRecorded.current = true;
      streakNow = recordQuizActivity(); // returns today's updated count
      if (streakNow >= 2) trackFeature('streak.kept');
    }
    if (notificationsEnabled && !reminderArmed.current) {
      reminderArmed.current = true;
      scheduleQuizReminder(streakNow); // fire-and-forget; no-ops without permission
    }
  };

  // Board completion beat (spec: recordQuizActivity + scheduleQuizReminder on
  // completion). recordQuizActivity is idempotent per day, so this is safe on
  // top of the first-answer call above.
  const completionDone = useRef(false);
  useEffect(() => {
    if (!boardCleared || completionDone.current) return;
    completionDone.current = true;
    const streakNow = recordQuizActivity();
    if (notificationsEnabled) scheduleQuizReminder(streakNow);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardCleared]);



  // ── Judging (one path for every clue kind) ─────────────────────────────────
  const judge = async (tile: JeopardyTile, picked: number | string, correct: boolean) => {
    if (chosen !== null) return;
    setChosen(picked);
    setResults(prev => ({ ...prev, [tile.key]: { correct } }));
    if (correct) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Canonical award block (QuizGame, verbatim): base by the tile's ACTUAL
      // content tier (xpLevel — what was really answered, since a never-blank
      // fallback can deal off-tier), plus the capped pre-increment combo bonus.
      const comboBonus = Math.min(combo, COMBO_BONUS_CAP);
      const gained = QUIZ_POINTS[tile.xpLevel] + comboBonus;
      const beforeRank = getRank(points).name;
      const afterRank = getRank(points + gained).name;
      awardPoints(gained);
      flashPointsGain(gained, comboBonus > 0);
      if (beforeRank !== afterRank) celebrateRankUp(afterRank);
      setXpEarned(x => x + gained);
      setBanked(b => b + tile.value);
      setCorrectCount(c => c + 1);
      setCombo(c => {
        const n = c + 1;
        setBestStreak(s => Math.max(s, n));
        return n;
      });
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setCombo(0); clearHappyMoment();
    }
    onAnswered();
  };

  const openTile = (tile: JeopardyTile) => {
    setChosen(null);
    setExplainLevel(level);
    setCrestBroken(false);
    setActive(tile);
  };

  const backToBoard = () => {
    setActive(null);
    setChosen(null);
    setExplainLevel(level);
  };

  // Crest image failed mid-clue (offline / CDN miss): show the fallback panel;
  // the name options keep the tile answerable — never blank.
  const [crestBroken, setCrestBroken] = useState(false);

  // ── Renderers ──────────────────────────────────────────────────────────────

  const renderClue = (tile: JeopardyTile) => {
    const clue = tile.clue;
    const meta = COLUMN_META[tile.column];

    let prompt: string;
    let visual: React.ReactNode;
    let answerUi: React.ReactNode = null;
    let verdictTitle: string;
    let exp: Record<Level, string>;
    let correctNow = false;

    switch (clue.kind) {
      case 'score': {
        const sc = clue.scenario;
        prompt = sc.prompt;
        visual = <ScoreboardArt board={sc.board} />;
        answerUi = (
          <OptionList
            options={sc.options}
            chosen={typeof chosen === 'number' ? chosen : null}
            answer={sc.answer}
            judged={judged}
            onChoose={i => { void judge(tile, i, i === sc.answer); }}
          />
        );
        verdictTitle = sc.title;
        exp = sc.exp;
        correctNow = chosen === sc.answer;
        break;
      }
      case 'signal': {
        const sc = clue.scenario;
        prompt = sc.prompt;
        // Animation freezes at the signal's peak pose once judged (source-game behavior).
        visual = <SignalArt signal={sc.signal} playing={!judged} />;
        answerUi = (
          <OptionList
            options={clue.options}
            chosen={typeof chosen === 'number' ? chosen : null}
            answer={clue.answer}
            judged={judged}
            onChoose={i => { void judge(tile, i, i === clue.answer); }}
          />
        );
        verdictTitle = sc.title;
        exp = sc.exp;
        correctNow = chosen === clue.answer;
        break;
      }
      case 'crest': {
        const round = clue.round;
        prompt = clue.prompt;
        visual = crestBroken ? (
          <CrestFallback />
        ) : (
          <CrestHero
            key={round.subject.id}
            uri={round.subject.logo}
            zoom={round.zoom}
            seed={Number(round.subject.id) || round.subject.displayName.length}
            onError={() => setCrestBroken(true)}
          />
        );
        answerUi = (
          <OptionList
            options={round.options.map(o => o.displayName)}
            chosen={typeof chosen === 'number' ? chosen : null}
            answer={round.answer}
            judged={judged}
            onChoose={i => { void judge(tile, i, i === round.answer); }}
          />
        );
        verdictTitle = clue.title;
        exp = clue.exp;
        correctNow = chosen === round.answer;
        break;
      }
      case 'zone': {
        const sc = clue.scenario;
        prompt = sc.prompt;
        visual = (
          <ZoneClueField
            scenario={sc}
            surface={clue.surface}
            chosen={typeof chosen === 'string' ? chosen : null}
            onChoose={spot => { void judge(tile, spot.key, spot.key === sc.answer); }}
          />
        );
        answerUi = (
          <T variant="small" tone="secondary" style={styles.hintLeft}>
            {judged
              ? (chosen === sc.answer ? 'Nailed it, the green zone is the spot.' : 'The green zone shows the right spot.')
              : 'Tap one of the highlighted zones.'}
          </T>
        );
        verdictTitle = sc.title;
        exp = sc.exp;
        correctNow = chosen === sc.answer;
        break;
      }
      case 'table': {
        const round = clue.round;
        prompt = round.prompt;
        visual = (
          <TablePair
            round={round}
            chosen={typeof chosen === 'number' ? chosen : null}
            onChoose={i => { void judge(tile, i, i === round.answer); }}
          />
        );
        verdictTitle = round.title;
        exp = round.exp;
        correctNow = chosen === round.answer;
        break;
      }
      case 'term': {
        prompt = clue.prompt;
        visual = <TermPanel term={clue.entry.term} />;
        answerUi = (
          <OptionList
            options={clue.options}
            chosen={typeof chosen === 'number' ? chosen : null}
            answer={clue.answer}
            judged={judged}
            onChoose={i => { void judge(tile, i, i === clue.answer); }}
          />
        );
        verdictTitle = clue.title;
        exp = clue.exp;
        correctNow = chosen === clue.answer;
        break;
      }
    }

    return (
      <>
        {/* Escape hatch BEFORE answering (tile stays live); after answering the
            only way out is "Back to board", which the results map has recorded. */}
        {!judged && (
          <TouchableOpacity
            onPress={backToBoard}
            hitSlop={10}
            activeOpacity={0.7}
            style={styles.boardBack}
            accessibilityRole="button"
            accessibilityLabel="Back to the board">
            <Ionicons name="chevron-back" size={16} color={theme.textPrimary} />
            <T variant="small" weight="bold" tone="primary">Board</T>
          </TouchableOpacity>
        )}
        <ClueChip column={tile.column} title={meta.title} value={tile.value} tier={tile.tier} />
        <Prompt>{prompt}</Prompt>
        {visual}
        {answerUi}
        {/* The teaching beat: the engine's own 4-depth explanation, re-readable
            at any depth via the VerdictCard tabs — never dropped. */}
        <VerdictCard
          visible={judged}
          correct={correctNow}
          tagText={correctNow ? `✓ +${tile.value} BANKED` : '✗ NOT QUITE'}
          modeText={TIER_LABEL[tile.xpLevel]}
          title={verdictTitle}
          level={explainLevel}
          onSelectLevel={setExplainLevel}
          body={exp[explainLevel]}
        />
        <View style={styles.nextRow}>
          <NextButton visible={judged} label="Back to board →" onPress={backToBoard} variant="filled" />
        </View>
      </>
    );
  };


  const rankInfo = getRank(points);

  return (
    <View style={styles.root}>
      {/* Slim in-game header — the anchor for the points feedback (QuizGame pattern),
          plus the session bank (the Jeopardy score). */}
      <GameScoreHeader fx={feedback} combo={combo} idle='Clear the board!' sport={sportKeys[0]} extra={status === 'ready' ? (
        <View style={styles.bank} accessible accessibilityLabel={`${banked} board points banked`}>
          <Ionicons name="cash-outline" size={16} color={theme.accent} />
          <T variant="body" tone="accent" tabular style={{ fontFamily: FONT.textBold, fontSize: 15 }}>{banked}</T>
        </View>
      ) : undefined} />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {status === 'loading' ? (
          <StateCard loading body="Setting up the board…" />
        ) : status === 'error' || !board ? (
          // Effectively unreachable (static engines always build) — guarded anyway.
          <StateCard
            icon="apps"
            body="Couldn't build a board right now. Try again. Your points and streak are safe."
            actionLabel="Try again"
            onAction={load}
          />
        ) : active ? (
          renderClue(active)
        ) : boardCleared ? (
          <BoardSummary
            banked={banked}
            maxBank={board.maxBank}
            correct={correctCount}
            total={totalTiles}
            bestStreak={bestStreak}
            xpEarned={xpEarned}
            rankName={rankInfo.name}
            pointsNow={points}
            nextRankName={rankInfo.next?.name ?? null}
            nextRankIn={rankInfo.next ? Math.max(0, rankInfo.next.min - points) : 0}
            onPlayAgain={load}
          />
        ) : (
          <>
            {board.dropped.length > 0 && (
              <View style={styles.droppedRow}>
                <Ionicons name="cloud-offline" size={15} color={theme.textMuted} />
                <T variant="small" tone="muted" style={{ flexShrink: 1, textAlign: 'center' }}>
                  {board.dropped.map(d => COLUMN_META[d].title).join(' & ')} unavailable offline. Playing a {board.columns.length}-column board.
                </T>
              </View>
            )}
            <BoardGrid columns={board.columns} results={results} onOpen={openTile} />
            <T variant="small" tone="muted" style={styles.hint}>
              {answeredCount === 0
                ? 'Pick any tile. Higher rows, harder clues, bigger points.'
                : `${totalTiles - answeredCount} tile${totalTiles - answeredCount === 1 ? '' : 's'} to go.`}
            </T>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: t.background },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 48 },
  bank: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 8 },
  hint: { marginTop: 12, textAlign: 'center' },
  hintLeft: { marginTop: 10 },
  droppedRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 10 },
  boardBack: {
    flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start', marginBottom: 10,
    paddingLeft: 6, paddingRight: 12, height: 32, borderRadius: 999,
    backgroundColor: t.surface, borderWidth: 1, borderColor: t.borderStrong,
  },
  nextRow: { marginTop: 14, alignItems: 'flex-start' },
});
