import { useState, useRef, useMemo } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';

import { Level } from '../../lib/api';
import { useAppState, getRank } from '../../lib/appState';
import { useTheme, Theme } from '../../lib/theme';
import { scheduleQuizReminder } from '../../lib/notifications';
import QuizCard from '../QuizCard';
import type { AcademyGameProps } from '../../lib/academyGames';
import { clearHappyMoment } from '../../lib/reviewPrompt';
import { useScoreFeedback, GameScoreHeader } from './kit';
import { trackFeature } from '../../lib/usage';

// Phase 1 quiz scoring: base points per correct answer, scaled by difficulty.
const QUIZ_POINTS: Record<Level, number> = { kid: 5, beginner: 10, intermediate: 20, expert: 40 };
// Max combo bonus added to a correct answer (+1 per combo level, capped).
const COMBO_BONUS_CAP = 10;

// The full-screen Quick Quiz game. Owns the per-session feedback cluster that used to
// live inline in AcademyScreen — the in-session combo, the "+N" float, the milestone
// beat, and the rank-up beat — all anchored to a slim points header here (the full
// rank card stays on the Academy home). The scoring (awardPoints) is byte-identical
// to before; this is a re-housing, not a rewrite.
//
// Combo-on-exit: `combo` is local state. Tapping back unmounts this component, which
// discards `combo` (it ends naturally) — no points are lost, because each correct
// answer already called awardPoints() into the persisted global total. The home rank
// card reads that global total, so it reflects whatever was earned.
export default function QuizGame({ sportKeys }: AcademyGameProps) {
  const { level, notificationsEnabled, dailyStreak, recordQuizActivity, points, awardPoints } = useAppState();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // In-session consecutive-correct counter (resets on a wrong answer or on unmount).
  const [combo, setCombo] = useState(0);
  // The header's bounce, milestone banner, "+N" float, points pulse and rank-up moment (kit).
  const feedback = useScoreFeedback(combo);
  const { flashPointsGain, celebrateRankUp } = feedback;

  // Any quiz answer (right OR wrong) counts as activity. Two once-per-mount concerns,
  // tracked by separate refs so they don't interfere:
  //  1. Daily streak — record today's quiz via recordQuizActivity() (idempotent per-day).
  //  2. "Come back" reminder — re-arm to the next 7pm, ONLY if Game Alerts is on.
  // The reminder copy uses the freshly-updated streak count from concern 1.
  const activityRecorded = useRef(false);
  const reminderArmed = useRef(false);
  const onQuizAnswered = () => {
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

  return (
    <View style={styles.root}>
      {/* Slim in-game header: the anchor for the "+N" float, combo, milestone and rank-up. */}
      <GameScoreHeader fx={feedback} combo={combo} idle="Answer correctly to heat up!" sport={sportKeys[0]} />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <QuizCard
          sportKeys={sportKeys}
          streak={combo}
          onCorrect={() => {
            // Score by the answered question's difficulty (the global app level, which
            // is exactly what the quiz filters by). Combo bonus uses the pre-increment
            // combo (+1/level, capped). Wrong answers award nothing.
            const comboBonus = Math.min(combo, COMBO_BONUS_CAP);
            const gained = QUIZ_POINTS[level] + comboBonus;
            // Detect a rank cross BEFORE applying the award (points here is the pre-award
            // total from this render's closure). No math change.
            const beforeRank = getRank(points).name;
            const afterRank = getRank(points + gained).name;
            awardPoints(gained);
            flashPointsGain(gained, comboBonus > 0);
            if (beforeRank !== afterRank) celebrateRankUp(afterRank);
            setCombo(c => c + 1);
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
  scrollContent: { paddingHorizontal: 16, paddingBottom: 48 },
});
