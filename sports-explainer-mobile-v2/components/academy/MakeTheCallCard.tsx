// MakeTheCallCard — the universal judgment-quiz card. Copies the FormationQuizCard mechanic (level
// pills, 4 animated options, reveal + explanation + Next, no-repeat cycling) but is TEXT-ONLY (no
// diagram) and pools BY SPORT from lib/makeTheCall. Deltas vs FormationQuizCard (per Gate 2):
//   (1) props { sportKeys, streak, onCorrect, onWrong } (matches the live QuizCard — pools by sport);
//   (2) pool = buildScenarioPool(sportKeys, level), regenerated on sportKeys OR level change;
//   (3) NO FormationDiagram — render question.q as plain text above the options;
//   (4) reveal adds an optional muted "Watch for:" line when the scenario has watchFor;
//   (5) empty state when no authored content exists for the current level/sport combo.
// QuizOption is COPIED from the live QuizCard so the shipped Academy quiz is left completely untouched.

import { useState, useEffect, useRef, useMemo } from 'react';
import { View, TouchableOpacity, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, withSequence, interpolateColor, runOnJS, Easing,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Sport } from '../../lib/api';
import { useTheme, Theme } from '../../lib/theme';
import { useAppState } from '../../lib/appState';
import { buildScenarioPool, MakeTheCallScenario } from '../../lib/makeTheCall';
import { T, RADIUS, FONT } from '../ui2';
import { GOOD, BAD, NextButton } from './kit';

interface Props {
  sportKeys: Sport[];
  streak: number;
  onCorrect: () => void;
  onWrong: () => void;
}

const CORRECT = GOOD;
const WRONG = BAD;

const ENCOURAGEMENT = ['Nice work!', 'You got it!', "That's right!", 'Correct!', 'Nailed it!'];
const WRONG_MESSAGES = ['So close!', 'Not quite, but now you know!', 'Good try!', 'Almost! Check below.'];

const LEVELS: Array<{ key: 'kid' | 'beginner' | 'intermediate' | 'expert'; label: string }> = [
  { key: 'kid', label: 'Rookie' },
  { key: 'beginner', label: 'Beginner' },
  { key: 'intermediate', label: 'Intermediate' },
  { key: 'expert', label: 'Expert' },
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Fisher–Yates shuffle of a scenario's options, remapping the answer index (once per question).
function shuffleOptions(q: MakeTheCallScenario): { options: string[]; answer: number } {
  const idx = q.options.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return { options: idx.map((i) => q.options[i]), answer: idx.indexOf(q.answer) };
}

type OptMode = 'idle' | 'green' | 'red' | 'dim';

interface OptionProps {
  label: string;
  mode: OptMode;
  bounce: boolean;
  shake: boolean;
  disabled: boolean;
  onPress: () => void;
  theme: Theme;
  styles: ReturnType<typeof makeStyles>;
}

// COPIED VERBATIM from the live QuizCard so the shipped quiz isn't touched. Owns its own Reanimated
// values: green/red fill, scale bounce on chosen-correct, shake on chosen-wrong.
function QuizOption({ label, mode, bounce, shake, disabled, onPress, theme, styles }: OptionProps) {
  const scale = useSharedValue(1);
  const tx = useSharedValue(0);
  const fill = useSharedValue(0);
  const op = useSharedValue(1);

  useEffect(() => {
    if (mode === 'green' || mode === 'red') {
      fill.value = withTiming(1, { duration: 250 });
      op.value = withTiming(1, { duration: 150 });
    } else if (mode === 'dim') {
      fill.value = withTiming(0, { duration: 150 });
      op.value = withTiming(0.5, { duration: 150 });
    } else {
      fill.value = withTiming(0, { duration: 150 });
      op.value = withTiming(1, { duration: 150 });
    }
    if (bounce) {
      scale.value = withSequence(
        withTiming(1.03, { duration: 150, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 150 }),
      );
    }
    if (shake) {
      tx.value = withSequence(
        withTiming(-8, { duration: 60 }), withTiming(8, { duration: 60 }),
        withTiming(-8, { duration: 60 }), withTiming(8, { duration: 60 }),
        withTiming(0, { duration: 60 }),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, bounce, shake]);

  const target = mode === 'red' ? WRONG : CORRECT;
  const aStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateX: tx.value }],
    opacity: op.value,
    backgroundColor: interpolateColor(fill.value, [0, 1], [theme.surface, target]),
    borderColor: interpolateColor(fill.value, [0, 1], [theme.border, target]),
  }));

  const revealed = mode === 'green' || mode === 'red';
  return (
    <Animated.View style={[styles.option, aStyle]}>
      <Pressable style={styles.optionPress} onPress={onPress} disabled={disabled}>
        <T variant="body" weight="semi" style={[styles.optionText, revealed && styles.optionTextRevealed]}>{label}</T>
        {mode === 'green' && <Ionicons name="checkmark" size={18} color="#FFFFFF" style={styles.mark} />}
        {mode === 'red' && <Ionicons name="close" size={18} color="#FFFFFF" style={styles.mark} />}
      </Pressable>
    </Animated.View>
  );
}

export default function MakeTheCallCard({ sportKeys, streak, onCorrect, onWrong }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { level, setLevel } = useAppState();

  // The pool is the authored scenarios for the current sport(s) at the current level; regenerated on
  // sportKeys OR level change. De-duped by logical bank inside buildScenarioPool (soccer's four keys
  // collapse to one). 0-length pools (e.g. kid/expert before content lands) render the empty state.
  const [pool, setPool] = useState<MakeTheCallScenario[]>(() => buildScenarioPool(sportKeys, level));
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [shuffled, setShuffled] = useState<{ options: string[]; answer: number } | null>(null);

  const recent = useRef<number[]>([]);
  const pickIndex = (len: number): number => {
    if (len <= 1) { recent.current = [0]; return 0; }
    const exclude = recent.current.slice(-(len - 1));
    let p = Array.from({ length: len }, (_, i) => i).filter((i) => !exclude.includes(i));
    if (p.length === 0) p = Array.from({ length: len }, (_, i) => i);
    const n = p[Math.floor(Math.random() * p.length)];
    recent.current = [...recent.current, n].slice(-(len - 1));
    return n;
  };

  const cardScale = useSharedValue(1);
  const cardOpacity = useSharedValue(1);
  const revealOpacity = useSharedValue(0);

  // Fresh pool + question whenever the sport set OR level changes. sportKeys.join(',') keeps the dep
  // value-stable (a new array identity each render would otherwise re-run this every render).
  useEffect(() => {
    const next = buildScenarioPool(sportKeys, level);
    setPool(next);
    recent.current = [];
    const idx = pickIndex(next.length);
    setQIdx(idx);
    setShuffled(next[idx] ? shuffleOptions(next[idx]) : null);
    setSelected(null);
    setMessage(null);
    cardOpacity.value = 1;
    revealOpacity.value = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sportKeys.join(','), level]);

  const question = pool[qIdx];
  const view = shuffled ?? (question ? { options: question.options, answer: question.answer } : { options: [] as string[], answer: -1 });
  const answered = selected !== null;

  const choose = async (i: number) => {
    if (answered) return;
    const isRight = i === view.answer;
    await Haptics.notificationAsync(isRight ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
    setSelected(i);
    if (isRight) {
      setMessage(pick(ENCOURAGEMENT));
      cardScale.value = withSequence(
        withTiming(1.03, { duration: 150, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 150 }),
      );
      onCorrect();
    } else {
      setMessage(pick(WRONG_MESSAGES));
      onWrong();
    }
    revealOpacity.value = withTiming(1, { duration: 250 });
  };

  const applyNext = () => {
    const idx = pickIndex(pool.length);
    setQIdx(idx);
    setShuffled(pool[idx] ? shuffleOptions(pool[idx]) : null);
    setSelected(null);
    setMessage(null);
    revealOpacity.value = 0;
    cardOpacity.value = withTiming(1, { duration: 150 });
  };

  const next = () => {
    revealOpacity.value = withTiming(0, { duration: 120 });
    cardOpacity.value = withTiming(0, { duration: 150 }, (finished) => {
      if (finished) runOnJS(applyNext)();
    });
  };

  const cardStyle = useAnimatedStyle(() => ({ transform: [{ scale: cardScale.value }], opacity: cardOpacity.value }));
  const revealStyle = useAnimatedStyle(() => ({ opacity: revealOpacity.value }));

  const optMode = (i: number): OptMode =>
    !answered ? 'idle' : i === view.answer ? 'green' : i === selected ? 'red' : 'dim';

  return (
    <Animated.View style={[styles.card, cardStyle]}>
      {/* Level picker — tapping re-pools at the new level (kid/expert may be empty until content lands). */}
      <View style={styles.levelRow} accessibilityRole="tablist" accessibilityLabel="Question level">
        {LEVELS.map((l) => {
          const active = level === l.key;
          return (
            <TouchableOpacity
              key={l.key}
              style={[styles.levelPill, active && styles.levelPillActive]}
              onPress={async () => { await Haptics.selectionAsync(); setLevel(l.key); }}
              activeOpacity={0.7}
              accessibilityRole="tab"
              accessibilityLabel={l.label}
              accessibilityState={{ selected: active }}>
              <T variant="small" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.levelPillText, active && styles.levelPillTextActive]}>
                {l.label}
              </T>
            </TouchableOpacity>
          );
        })}
      </View>

      {question ? (
        <>
          {/* TEXT-ONLY question: the situation + question, no diagram (v1). */}
          <T variant="body" weight="bold" style={styles.question}>{question.q}</T>

          <View style={styles.options}>
            {view.options.map((opt, i) => (
              <QuizOption
                key={i}
                label={opt}
                mode={optMode(i)}
                bounce={answered && i === view.answer && selected === view.answer}
                shake={i === selected && selected !== view.answer}
                disabled={answered}
                onPress={() => choose(i)}
                theme={theme}
                styles={styles}
              />
            ))}
          </View>

          {answered && (
            <Animated.View style={revealStyle}>
              {message && <T variant="body" weight="bold" tone="accent" style={styles.message}>{message}</T>}
              <T variant="body" tone="secondary" style={styles.explanation}>{question.explanation}</T>
              {question.watchFor ? <T variant="small" tone="muted" style={styles.watchFor}>Watch for: {question.watchFor}</T> : null}
              <NextButton visible={pool.length > 1} label="Next question →" onPress={next} style={styles.nextRow} />
            </Animated.View>
          )}
        </>
      ) : (
        <T variant="body" tone="secondary" style={styles.emptyText}>No scenarios here yet. Try another level.</T>
      )}
    </Animated.View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  card: {
    backgroundColor: t.surface, borderRadius: RADIUS.card, padding: 18, borderWidth: 1, borderColor: t.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 12, elevation: 5,
  },
  // Level picker: the 2.0 segmented track (same look as the depth tabs), keeping this card's own haptic.
  levelRow: { flexDirection: 'row', gap: 3, padding: 3, marginBottom: 14, borderRadius: RADIUS.pill, backgroundColor: t.surfaceAlt, borderWidth: 1, borderColor: t.border },
  levelPill: { flex: 1, minHeight: 32, paddingHorizontal: 5, borderRadius: RADIUS.pill, alignItems: 'center', justifyContent: 'center' },
  levelPillActive: { backgroundColor: t.mode === 'dark' ? t.textPrimary : t.surface },
  levelPillText: { fontFamily: FONT.textSemi, fontSize: 12, lineHeight: 16, color: t.textSecondary, textAlign: 'center' },
  levelPillTextActive: { fontFamily: FONT.textBold, color: t.mode === 'dark' ? t.background : t.textPrimary },
  question: { fontSize: 17, lineHeight: 23, marginBottom: 16 },
  options: { gap: 10 },
  option: { borderRadius: 16, borderWidth: 1.5, minHeight: 52, overflow: 'hidden' },
  optionPress: { flex: 1, minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 13 },
  optionText: { fontSize: 15.5, lineHeight: 21, flex: 1 },
  optionTextRevealed: { color: '#FFFFFF', fontFamily: FONT.textBold },
  mark: { marginLeft: 10 },
  emptyText: { textAlign: 'center', paddingVertical: 28 },
  message: { marginTop: 16 },
  explanation: { fontSize: 14.5, lineHeight: 22, marginTop: 8 },
  // The one new bit of UI vs the Formation card: a muted secondary caption for watchFor (when present).
  watchFor: { fontStyle: 'italic', marginTop: 10 },
  nextRow: { marginTop: 16, alignSelf: 'flex-end' },
});
