import { useState, useEffect } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, runOnJS } from 'react-native-reanimated';
import { Sport } from '../lib/api';
import { useTheme } from '../lib/theme';
import { tipsForSport } from '../lib/strategyTips';
import { trackFeature } from '../lib/usage';
import { Card, T } from './ui2';
import { IconBadge } from './coachesCorner/parts';

interface Props {
  sport: Sport; // the selected Coach's Corner sport; tips pooled per logical sport
}

// Picks a random index in [0, len), optionally avoiding `exclude`.
function randomIndex(len: number, exclude?: number): number {
  if (len <= 1) return 0;
  let n = Math.floor(Math.random() * len);
  while (n === exclude) n = Math.floor(Math.random() * len);
  return n;
}

// "Today's Strategy Tip" card, 2.0 look: a ui2 Card with a bulb badge and the eyebrow, the tip in
// body text, and a "Next tip" link that fades the tip out and in. Backed by the strategy-tip bank
// (lib/strategyTips). The tip is random per sport (not tied to the date), as in 1.12.
export default function StrategyTipCard({ sport }: Props) {
  const { theme } = useTheme();
  const tips = tipsForSport(sport);

  const [idx, setIdx] = useState(() => randomIndex(tips.length));
  const opacity = useSharedValue(1);

  // Fresh random tip whenever the selected sport changes.
  useEffect(() => {
    setIdx(randomIndex(tips.length));
    opacity.value = 1;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sport]);

  // useAnimatedStyle MUST be called before any conditional return: a sport with no tips returns
  // null below, and skipping a Reanimated hook on a mounted component aborts the process.
  const tipStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  if (tips.length === 0) return null;

  const swap = () => {
    setIdx(prev => randomIndex(tips.length, prev));
    opacity.value = withTiming(1, { duration: 150 });
  };

  const next = () => {
    if (tips.length <= 1) return;
    trackFeature('cc.strategy-tip-next');
    opacity.value = withTiming(0, { duration: 150 }, finished => {
      if (finished) runOnJS(swap)();
    });
  };

  return (
    <Card padding={18}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <IconBadge name="bulb-outline" size={17} />
        <T variant="eyebrow" tone="accent" style={{ flex: 1 }}>Today's strategy tip</T>
      </View>
      <Animated.View style={tipStyle}>
        <T variant="body">{tips[idx]?.tip ?? ''}</T>
      </Animated.View>
      {tips.length > 1 && (
        <TouchableOpacity
          onPress={next}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel="Next tip"
          style={{ marginTop: 12, alignSelf: 'flex-end', flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <T variant="small" weight="bold" tone="accent">Next tip</T>
          <Ionicons name="arrow-forward" size={15} color={theme.accentText} />
        </TouchableOpacity>
      )}
    </Card>
  );
}
