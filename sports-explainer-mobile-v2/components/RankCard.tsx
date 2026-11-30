import { useEffect } from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import { useAppState } from '../lib/appState';
import { useTheme } from '../lib/theme';
import { Card, T, FONT } from './ui2';
import { RankDisc, RankBadge } from './academy/kit/badges';

// Shared progression rank card, shown on the Academy home and in Coach's Corner (the rank is a single
// GLOBAL points total). The kicker label is a prop so each tab can word it its own way.
// 2.0: a Card with the drawn rank badge (no emoji), the rank name in the display face, the points
// total, and the bar toward the next rank.
export default function RankCard({ kicker = 'YOUR RANK' }: { kicker?: string }) {
  const { points, rank } = useAppState();
  const { theme } = useTheme();

  const barWidth = useSharedValue(0);
  const rankPct = rank.next
    ? Math.min(100, Math.max(0, ((points - rank.min) / (rank.next.min - rank.min)) * 100))
    : 100;
  useEffect(() => {
    barWidth.value = withTiming(rankPct, { duration: 600, easing: Easing.out(Easing.quad) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rankPct]);
  const rankBarFillStyle = useAnimatedStyle(() => ({ width: `${barWidth.value}%` }));

  const summary = rank.next
    ? `${kicker}: ${rank.name}, ${points} points. ${rank.next.min - points} points to ${rank.next.name}.`
    : `${kicker}: ${rank.name}, ${points} points. Top rank.`;

  return (
    <Card accessibilityLabel={summary}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <RankDisc rank={rank.name} size={50} />
        <View style={{ flex: 1 }}>
          <T variant="eyebrow" tone="muted">{kicker}</T>
          <T variant="head" style={{ fontSize: 28, lineHeight: 30, marginTop: 2 }} numberOfLines={1}>{rank.name}</T>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <T variant="head" tone="accent" tabular style={{ fontSize: 28, lineHeight: 30 }}>{points}</T>
          <T variant="eyebrow" tone="muted">PTS</T>
        </View>
      </View>
      {rank.next ? (
        <>
          <View style={{ height: 10, borderRadius: 5, backgroundColor: theme.surfaceAlt, marginTop: 14, overflow: 'hidden' }}>
            <Animated.View style={[{ height: '100%', backgroundColor: theme.accent, borderRadius: 5 }, rankBarFillStyle]} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
            <T variant="small" tone="secondary" tabular>{points} / {rank.next.min}</T>
            <Ionicons name="arrow-forward" size={13} color={theme.textSecondary} />
            <T variant="small" tone="secondary" style={{ fontFamily: FONT.textSemi }}>{rank.next.name}</T>
            <RankBadge rank={rank.next.name} size={15} color={theme.textSecondary} />
          </View>
        </>
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 12 }}>
          <RankBadge rank="Legend" size={18} />
          <T variant="body" tone="accent" style={{ fontFamily: FONT.textBold }}>Legend, maxed</T>
        </View>
      )}
    </Card>
  );
}
