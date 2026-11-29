import { useState, useEffect, useRef, useMemo } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, withSequence, withDelay, runOnJS, Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { Level } from '../../lib/api';
import { useAppState, getRank } from '../../lib/appState';
import { useTheme, Theme } from '../../lib/theme';
import { scheduleQuizReminder } from '../../lib/notifications';
import { VerdictCard, NextButton, AnswerOption, StateCard, Prompt, useScoreFeedback, GameScoreHeader } from './kit';
import { SIGNAL_DECODER, poolForLevel, signalSportForKeys, SignalScenario } from '../../lib/signalDecoder';
import { SignalArt } from '../../lib/signalArt';
import type { AcademyGameProps } from '../../lib/academyGames';
import { clearHappyMoment } from '../../lib/reviewPrompt';

// Same scoring contract as QuizGame (the canonical award block, copied verbatim):
// base points by the answered scenario's difficulty tier + a capped combo bonus.
const QUIZ_POINTS: Record<Level, number> = { kid: 5, beginner: 10, intermediate: 20, expert: 40 };
const COMBO_BONUS_CAP = 10;


// Tier display names — 'kid' shows as "Rookie" app-wide (FieldEngine convention).
const TIER_LABEL: Record<Level, string> = {
  kid: 'ROOKIE', beginner: 'BEGINNER', intermediate: 'INTERMEDIATE', expert: 'EXPERT',
};

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Signal Decoder — officials'-signal literacy game (v2 rework). Renders an ANIMATED
// referee/umpire pictogram (art module: lib/signalArt — keyframed limb motion driven
// by a rAF loop, the house pattern) and asks the constant question "What is the
// official signaling?" — the moving picture is the only clue; prompts never describe
// the pose. After every answer the animation freezes at the signal's peak pose and
// the VerdictCard re-explains the signal at all four depths (the teaching beat).
// Scenario banks live in lib/signalDecoder + lib/signalDecoderBank/* (pure data).
export default function SignalDecoderGame({ sportKeys }: AcademyGameProps) {
  const { level, notificationsEnabled, dailyStreak, recordQuizActivity, points, awardPoints } = useAppState();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // Content selection: category → bank → the user's tier bucket, with the
  // NEVER-BLANK fallback to the full bank (build doc §1.9).
  //
  // ★ PRO SEAM (open, nothing gated): to gate intermediate/expert later, this
  // is the one line to wrap — e.g. poolForLevel(bank, isPro ? level : capFree(level)).
  const signalSport = signalSportForKeys(sportKeys);
  const bank = signalSport ? SIGNAL_DECODER[signalSport] : [];
  const pool = useMemo(
    () => poolForLevel(bank, level),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [signalSport, level],
  );

  // Deck of pool indices, shuffled; re-dealt when the pool changes and when exhausted.
  const [order, setOrder] = useState<number[]>(() => shuffle(pool.map((_, i) => i)));
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    setOrder(shuffle(pool.map((_, i) => i)));
    setIdx(0);
    setChosen(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool]);

  const scenario: SignalScenario | undefined = pool.length ? pool[order[idx % order.length] ?? 0] : undefined;

  // Shuffle each scenario's OPTIONS at display time. The banks author the correct
  // answer at index 0 far more often than not (147/168), so without this a player
  // could score ~90% by always tapping the top button WITHOUT LOOKING AT THE SIGNAL
  // — which defeats the entire game. Deck shuffling (above) reorders scenarios, not
  // the options within one. Re-shuffled only when the displayed scenario changes
  // (keyed on the deck slot), so options never reorder mid-answer. `view.answer` is
  // the correct DISPLAY index; every option render + answer check uses it, not
  // scenario.answer.
  const slot = order[idx % order.length] ?? 0;
  const view = useMemo(() => {
    if (!scenario) return { options: [] as string[], answer: 0 };
    const perm = shuffle(scenario.options.map((_, i) => i)); // display pos -> original idx
    return {
      options: perm.map(o => scenario.options[o]),
      answer: perm.indexOf(scenario.answer),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slot, pool]);

  // Answer state + the local explanation depth (VerdictCard tabs re-explain the
  // SAME signal at any depth without touching the global app level).
  const [chosen, setChosen] = useState<number | null>(null);
  const [explainLevel, setExplainLevel] = useState<Level>(level);
  useEffect(() => { setExplainLevel(level); }, [level]);

  // In-session consecutive-correct counter (resets on a wrong answer or on unmount).
  const [combo, setCombo] = useState(0);
  // The header's bounce, milestone banner, "+N" float, points pulse and rank-up moment (kit).
  const feedback = useScoreFeedback(combo);
  const { flashPointsGain, celebrateRankUp } = feedback;


  // Any answer (right OR wrong) counts as activity — daily streak + the "come back"
  // reminder, both once per mount (verbatim from QuizGame).
  const activityRecorded = useRef(false);
  const reminderArmed = useRef(false);
  const onAnswered = () => {
    let streakNow = dailyStreak;
    if (!activityRecorded.current) {
      activityRecorded.current = true;
      streakNow = recordQuizActivity(); // returns today's updated count
    }
    if (notificationsEnabled && !reminderArmed.current) {
      reminderArmed.current = true;
      scheduleQuizReminder(streakNow); // fire-and-forget; no-ops without permission
    }
  };



  const choose = async (i: number) => {
    if (!scenario || chosen !== null) return;
    setChosen(i);
    const correct = i === view.answer;
    if (correct) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Canonical award block (QuizGame, verbatim): base by the SCENARIO's tier
      // (what was actually answered — the pool may be a fallback mix), plus the
      // capped pre-increment combo bonus. Wrong answers award nothing.
      const comboBonus = Math.min(combo, COMBO_BONUS_CAP);
      const gained = QUIZ_POINTS[scenario.level] + comboBonus;
      const beforeRank = getRank(points).name;
      const afterRank = getRank(points + gained).name;
      awardPoints(gained);
      flashPointsGain(gained, comboBonus > 0);
      if (beforeRank !== afterRank) celebrateRankUp(afterRank);
      setCombo(c => c + 1);
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setCombo(0); clearHappyMoment();
    }
    onAnswered();
  };

  const next = () => {
    setChosen(null);
    setExplainLevel(level);
    if (idx + 1 >= order.length) {
      setOrder(shuffle(pool.map((_, i) => i))); // exhausted → re-deal
      setIdx(0);
    } else {
      setIdx(idx + 1);
    }
  };


  return (
    <View style={styles.root}>
      <GameScoreHeader fx={feedback} combo={combo} idle='Read the official, make the call!' sport={sportKeys[0]} />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {!scenario ? (
          // Dead path (supportedSports keeps signal-less categories away) — guarded
          // anyway, because a blank game reads as a broken app.
          <StateCard icon="flag" body="No signals for this sport yet. Try another category." />
        ) : (
          <>
            <Prompt style={{ alignItems: 'center' }}>{scenario.prompt}</Prompt>

            {/* The animated pictogram IS the question (v2 contract: the prompt never
                describes the pose). The loop plays while deciding and FREEZES at the
                signal's peak pose the moment an answer is chosen — the rAF loop inside
                SignalArt is cancelled on judge/unmount (house cleanup idiom). */}
            <SignalArt signal={scenario.signal} playing={chosen === null} />

            <View style={styles.options}>
              {view.options.map((opt, i) => {
                const isAnswer = i === view.answer;
                const isChosen = chosen === i;
                const judged = chosen !== null;
                return (
                  <AnswerOption
                    key={i}
                    label={opt}
                    disabled={judged}
                    onPress={() => choose(i)}
                    state={judged && isAnswer ? 'correct' : judged && isChosen ? 'wrong' : 'idle'}
                  />
                );
              })}
            </View>

            {/* The teaching beat: correct/incorrect tag + tier chip + the signal's
                meaning AND game consequence, re-explained at any of the four depths
                via the difficulty tabs. */}
            <VerdictCard
              visible={chosen !== null}
              correct={chosen === view.answer}
              tagText={chosen === view.answer ? '✓ CORRECT' : '✗ NOT QUITE'}
              modeText={TIER_LABEL[scenario.level]}
              title={scenario.title}
              level={explainLevel}
              onSelectLevel={setExplainLevel}
              body={scenario.exp[explainLevel]}
            />
            <View style={styles.nextRow}>
              <NextButton visible={chosen !== null} label="Next signal →" onPress={next} variant="filled" />
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: t.background },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 48 },
  options: { marginTop: 14, gap: 10 },
  nextRow: { marginTop: 14, alignItems: 'flex-start' },
});
