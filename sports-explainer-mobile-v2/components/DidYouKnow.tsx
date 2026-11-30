import { useState, useEffect } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, runOnJS } from 'react-native-reanimated';
import { Sport } from '../lib/api';
import { useTheme } from '../lib/theme';
import { factsFor } from '../lib/facts';
import { trackFeature } from '../lib/usage';
import { Card, T, FONT } from './ui2';

interface Props {
  sportKeys: Sport[]; // one or more league keys; facts are pooled across them
}

// Picks a random index in [0, len), optionally avoiding `exclude`.
function randomIndex(len: number, exclude?: number): number {
  if (len <= 1) return 0;
  let n = Math.floor(Math.random() * len);
  while (n === exclude) n = Math.floor(Math.random() * len);
  return n;
}

// "Did You Know" card: one fact at a time from the per-sport facts bank. "Next fact" cross-fades to
// a different random fact (fade out, swap, fade in). 2.0: a Card with an orange left edge, a drawn
// bulb (no emoji) and the fact in body text.
export default function DidYouKnow({ sportKeys }: Props) {
  const { theme } = useTheme();
  // Pool facts across every league key in the category. In-window seasonal facts
  // (e.g. NBA Cup, College Football Playoff) lead the list, and the card opens on one.
  const { facts, pinned } = factsFor(sportKeys);

  const [idx, setIdx] = useState(() => (pinned > 0 ? 0 : randomIndex(facts.length)));
  const opacity = useSharedValue(1);

  // Fresh fact whenever the category's keys change (seasonal one first if any).
  useEffect(() => {
    setIdx(pinned > 0 ? 0 : randomIndex(facts.length));
    opacity.value = 1;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sportKeys.join(',')]);

  // Same rule as StrategyTipCard: every hook runs on every render. A sport bank with no
  // facts would otherwise bail out here and skip useAnimatedStyle below, changing the hook
  // count on a mounted component, which aborts natively, since it is a Reanimated hook.
  const factStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  if (facts.length === 0) return null;

  const swap = () => {
    setIdx(prev => randomIndex(facts.length, prev));
    opacity.value = withTiming(1, { duration: 150 });
  };

  const next = () => {
    if (facts.length <= 1) return;
    trackFeature('academy.did-you-know-next');
    opacity.value = withTiming(0, { duration: 150 }, finished => {
      if (finished) runOnJS(swap)();
    });
  };

  return (
    <Card style={{ paddingLeft: 20 }}>
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, backgroundColor: theme.accent }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
        <Ionicons name="bulb" size={15} color={theme.accentText} />
        <T variant="eyebrow" tone="accent">Did you know?</T>
      </View>
      <Animated.View style={factStyle}>
        <T variant="body">{facts[idx]}</T>
      </Animated.View>
      {facts.length > 1 && (
        <TouchableOpacity
          onPress={next}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Next fact"
          style={{ marginTop: 12, alignSelf: 'flex-end', flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <T variant="small" tone="accent" style={{ fontFamily: FONT.textBold }}>Next fact</T>
          <Ionicons name="arrow-forward" size={14} color={theme.accentText} />
        </TouchableOpacity>
      )}
    </Card>
  );
}
