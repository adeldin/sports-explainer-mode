// FormationQuizGame — the scoring wrapper for the read-the-play quiz. Mirrors the live QuizGame
// pattern (combo, "+N" float, milestone + rank-up beats, daily-streak/reminder) and reuses awardPoints
// + the SAME scoring constants. Renders FormationQuizCard (not the live QuizCard). The live QuizGame is
// left untouched; the scoring constants are copied (values identical) so nothing in the shipped quiz
// changes. Self-contained (the read-the-play quiz generates its own questions — no sportKeys needed).

import { useState, useRef, useMemo } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';

import { Level } from '../../lib/api';
import { useAppState, getRank } from '../../lib/appState';
import { useTheme, Theme } from '../../lib/theme';
import { scheduleQuizReminder } from '../../lib/notifications';
import type { AcademyGameProps } from '../../lib/academyGames';
import FormationQuizCard from './FormationQuizCard';
import { clearHappyMoment } from '../../lib/reviewPrompt';
import { useScoreFeedback, GameScoreHeader } from './kit';

// COPIED from QuizGame (values identical — reuse without touching the shipped file).
const QUIZ_POINTS: Record<Level, number> = { kid: 5, beginner: 10, intermediate: 20, expert: 40 };
const COMBO_BONUS_CAP = 10;

// AcademyGameProps signature (Gate 4 / doc 5.2) so GameHost mounts it uniformly with the other pieces.
// Formations are soccer-only and this self-generates its pool, so `sportKeys` only picks the header's
// sport icon (the kit GameScoreHeader, like the live QuizGame / MakeTheCallGame).
export default function FormationQuizGame({ sportKeys }: AcademyGameProps) {
  const { level, notificationsEnabled, dailyStreak, recordQuizActivity, points, awardPoints } = useAppState();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const [combo, setCombo] = useState(0);
  // The header's bounce, milestone banner (and the five-in-a-row happy moment), "+N" float, points
  // pulse and rank-up moment: the same effects and timings, now shared from the kit.
  const feedback = useScoreFeedback(combo);
  const { flashPointsGain, celebrateRankUp } = feedback;

  const activityRecorded = useRef(false);
  const reminderArmed = useRef(false);
  const onQuizAnswered = () => {
    let streakNow = dailyStreak;
    if (!activityRecorded.current) {
      activityRecorded.current = true;
      streakNow = recordQuizActivity();
    }
    if (notificationsEnabled && !reminderArmed.current) {
      reminderArmed.current = true;
      scheduleQuizReminder(streakNow);
    }
  };

  return (
    <View style={styles.root}>
      <GameScoreHeader fx={feedback} combo={combo} idle="Answer correctly to heat up!" sport={sportKeys[0]} />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <FormationQuizCard
          onCorrect={() => {
            const comboBonus = Math.min(combo, COMBO_BONUS_CAP);
            const gained = QUIZ_POINTS[level] + comboBonus;
            const beforeRank = getRank(points).name;
            const afterRank = getRank(points + gained).name;
            awardPoints(gained);
            flashPointsGain(gained, comboBonus > 0);
            if (beforeRank !== afterRank) celebrateRankUp(afterRank);
            setCombo((c) => c + 1);
            onQuizAnswered();
          }}
          onWrong={() => { setCombo(0); clearHappyMoment(); onQuizAnswered(); }}
        />
      </ScrollView>
    </View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: t.background },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 40 },
});
