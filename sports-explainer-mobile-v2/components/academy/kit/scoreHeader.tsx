import { useState, useEffect, useRef, ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, withSequence, withDelay, runOnJS, Easing,
} from 'react-native-reanimated';
import { useAppState } from '../../../lib/appState';
import { markHappyMoment } from '../../../lib/reviewPrompt';
import { useTheme } from '../../../lib/theme';
import { T, FONT } from '../../ui2';
import { RankBadge, MiniSportTile } from './badges';

// The in-game points header every Academy game shares. Before 2.0 each game carried a word-for-word
// copy of this block; it now lives here once. Only the ANIMATION state moved: each game still owns
// its combo count, its award maths, its daily-streak and reminder calls, exactly as before.
//
// useScoreFeedback(combo) is the copied block's effects and timings unchanged: the combo bounce,
// the milestone banner at 3, 5, 7 and 10 (and the five-in-a-row happy moment), the "+N" float with
// the points pulse, and the one-time rank-up moment.

type Milestone = { text: string; icon: keyof typeof Ionicons.glyphMap };

export function useScoreFeedback(combo: number) {
  const [milestone, setMilestone] = useState<Milestone | null>(null);
  const prevCombo = useRef(0);
  const comboScale = useSharedValue(1);
  const milestoneOpacity = useSharedValue(0);

  const [pointsFloat, setPointsFloat] = useState<{ text: string; fire: boolean } | null>(null);
  const pointsFloatOpacity = useSharedValue(0);
  const pointsFloatY = useSharedValue(0);
  const pointsPulse = useSharedValue(1);

  const [rankUp, setRankUp] = useState<string | null>(null);
  const rankUpOpacity = useSharedValue(0);
  const rankUpScale = useSharedValue(0.8);

  useEffect(() => {
    const prev = prevCombo.current;
    prevCombo.current = combo;
    if (combo <= prev || combo === 0) return;
    if (combo === 5) markHappyMoment('five-in-a-row');

    const isMilestone = combo === 3 || combo === 5 || combo === 7 || combo === 10;
    comboScale.value = withSequence(
      withTiming(isMilestone ? 1.3 : 1.15, { duration: isMilestone ? 180 : 120, easing: Easing.out(Easing.quad) }),
      withTiming(1, { duration: isMilestone ? 220 : 140 }),
    );

    if (isMilestone) {
      setMilestone(
        combo === 3 ? { text: 'Heating up!', icon: 'flame' }
        : combo === 5 ? { text: 'On fire!', icon: 'flame' }
        : combo === 7 ? { text: 'Unstoppable!', icon: 'flash' }
        : { text: 'Legendary!', icon: 'trophy' },
      );
      milestoneOpacity.value = withSequence(
        withTiming(1, { duration: 200 }),
        withDelay(1600, withTiming(0, { duration: 300 }, finished => {
          if (finished) runOnJS(setMilestone)(null);
        })),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [combo]);

  const flashPointsGain = (amount: number, hasCombo: boolean) => {
    setPointsFloat({ text: `+${amount}`, fire: hasCombo });
    pointsFloatOpacity.value = 0;
    pointsFloatY.value = 0;
    pointsFloatOpacity.value = withSequence(
      withTiming(1, { duration: 160, easing: Easing.out(Easing.quad) }),
      withDelay(450, withTiming(0, { duration: 350 }, finished => {
        if (finished) runOnJS(setPointsFloat)(null);
      })),
    );
    pointsFloatY.value = withTiming(-46, { duration: 960, easing: Easing.out(Easing.quad) });
    pointsPulse.value = withSequence(
      withTiming(1.22, { duration: 150, easing: Easing.out(Easing.quad) }),
      withTiming(1, { duration: 220 }),
    );
  };

  const celebrateRankUp = (newRankName: string) => {
    setRankUp(newRankName);
    rankUpScale.value = 0.8;
    rankUpScale.value = withSequence(
      withTiming(1.1, { duration: 220, easing: Easing.out(Easing.quad) }),
      withTiming(1, { duration: 180 }),
    );
    rankUpOpacity.value = withSequence(
      withTiming(1, { duration: 220 }),
      withDelay(1700, withTiming(0, { duration: 400 }, finished => {
        if (finished) runOnJS(setRankUp)(null);
      })),
    );
  };

  const comboStyle = useAnimatedStyle(() => ({ transform: [{ scale: comboScale.value }] }));
  const milestoneStyle = useAnimatedStyle(() => ({ opacity: milestoneOpacity.value }));
  const pointsFloatStyle = useAnimatedStyle(() => ({
    opacity: pointsFloatOpacity.value,
    transform: [{ translateY: pointsFloatY.value }],
  }));
  const pointsPulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pointsPulse.value }] }));
  const rankUpStyle = useAnimatedStyle(() => ({
    opacity: rankUpOpacity.value,
    transform: [{ scale: rankUpScale.value }],
  }));

  return {
    flashPointsGain, celebrateRankUp,
    milestone, pointsFloat, rankUp,
    comboStyle, milestoneStyle, pointsFloatStyle, pointsPulseStyle, rankUpStyle,
  };
}

export type ScoreFeedback = ReturnType<typeof useScoreFeedback>;

/** "N in a row!" with one flame from 3 and two from 5, a target from 1 (drawn icons, not emoji). */
function ComboLine({ combo, idle }: { combo: number; idle: string }) {
  const { theme } = useTheme();
  if (combo <= 0) {
    return <T variant="small" tone="muted" numberOfLines={1} style={{ textAlign: 'center' }}>{idle}</T>;
  }
  const icons: (keyof typeof Ionicons.glyphMap)[] = combo >= 5 ? ['flame', 'flame'] : combo >= 3 ? ['flame'] : ['locate'];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      {icons.map((n, i) => <Ionicons key={i} name={n} size={17} color={theme.accent} />)}
      <T variant="body" tone="accent" style={{ fontFamily: FONT.textBold, fontSize: 16 }} numberOfLines={1}>
        {combo} in a row!
      </T>
    </View>
  );
}

export interface GameScoreHeaderProps {
  fx: ScoreFeedback;
  /** The in-game streak. Leave out (Match Up) to show the rank and points line only. */
  combo?: number;
  /** The muted line shown before the first correct answer. */
  idle?: string;
  /** The category's first league key: its drawn icon starts the header (which sport is this). */
  sport?: string;
  /** Extra items after the points (Jeopardy's banked board points). */
  extra?: ReactNode;
}

export function GameScoreHeader({ fx, combo, idle = '', sport, extra }: GameScoreHeaderProps) {
  const { theme } = useTheme();
  const { points, rank } = useAppState();
  return (
    <View style={styles.header}>
      <Animated.View style={[styles.ptsRow, fx.pointsPulseStyle]}>
        {sport ? <MiniSportTile sport={sport} size={24} /> : null}
        <RankBadge rank={rank.name} size={18} />
        <T variant="body" tone="accent" tabular numberOfLines={1} style={{ fontFamily: FONT.textBold, fontSize: 15 }}>
          {rank.name} · {points} pts
        </T>
        {extra}
      </Animated.View>
      {combo !== undefined && (
        <Animated.View style={fx.comboStyle}>
          <ComboLine combo={combo} idle={idle} />
        </Animated.View>
      )}

      {fx.pointsFloat && (
        <Animated.View style={[styles.pointsFloat, fx.pointsFloatStyle]} pointerEvents="none">
          <T variant="head" tone="accent" style={{ fontSize: 24, lineHeight: 26 }}>{fx.pointsFloat.text}</T>
          {fx.pointsFloat.fire && <Ionicons name="flame" size={18} color={theme.accent} />}
        </Animated.View>
      )}

      {fx.milestone && (
        <Animated.View style={[styles.cover, { backgroundColor: theme.background }, fx.milestoneStyle]} pointerEvents="none">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name={fx.milestone.icon} size={24} color={theme.accent} />
            <T variant="head" tone="accent" style={{ fontSize: 28, lineHeight: 30 }}>{fx.milestone.text}</T>
          </View>
        </Animated.View>
      )}

      {fx.rankUp && (
        <Animated.View style={[styles.cover, styles.rankUp, { backgroundColor: theme.accent }, fx.rankUpStyle]} pointerEvents="none">
          <T variant="eyebrow" tone="onAccent" style={{ letterSpacing: 2 }}>RANK UP!</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 }}>
            <RankBadge rank={fx.rankUp} size={22} color={theme.onAccent} />
            <T variant="head" tone="onAccent" style={{ fontSize: 28, lineHeight: 30 }}>{fx.rankUp}</T>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // Relative so the float, the milestone banner and the rank-up panel anchor to it.
  header: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 12, alignItems: 'center', gap: 5 },
  ptsRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  pointsFloat: { position: 'absolute', top: 4, right: 20, flexDirection: 'row', alignItems: 'center', gap: 2 },
  cover: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  rankUp: { borderRadius: 18, marginHorizontal: 12 },
});
