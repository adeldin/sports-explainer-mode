import { useState, useEffect, useRef, useMemo } from 'react';
import {
  View, Image, TouchableOpacity, StyleSheet, ScrollView, StatusBar, useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, Easing } from 'react-native-reanimated';
import { useTheme, Theme } from '../lib/theme';
import { T, Cta, SPACE, RADIUS } from './ui2';

// Screen width comes from useWindowDimensions INSIDE the component: a module-scope
// Dimensions.get('window') is captured once at bundle load, and on the New Arch that
// early read can be wrong (seen: landscape-sized width on a portrait launch), which
// blows up every size derived from it.

interface Props {
  onComplete: () => void;
}

// The three explanation beats revealed after "What's going on?". Each fades +
// slides up in sequence, ~400ms apart.
const BEATS: { label: string; body: string }[] = [
  {
    label: 'WHAT JUST HAPPENED',
    body: "A scrum restarts play after a small mistake, like a dropped ball. Instead of just handing the ball over, the two packs fight for it.",
  },
  {
    label: 'WHY IT MATTERS',
    body: "It's a reset and a contest at once. The team that messed up still gets a fair chance to win the ball back, by pushing harder.",
  },
  {
    label: 'THE RULE, SIMPLY',
    body: "The ball goes into the tunnel between the packs. No hands: they hook it back with their feet. Win the shove, win the ball.",
  },
];

const LANDING = "That's it. That's a scrum. And that's SportsWise: every play, any sport, explained at your level.";

// A single revealed block (beat or landing line): fades + slides up after `delay`.
function Reveal({ delay, style, children }: { delay: number; style?: any; children: React.ReactNode }) {
  const opacity = useSharedValue(0);
  const ty = useSharedValue(14);
  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 350, easing: Easing.out(Easing.cubic) }));
    ty.value = withDelay(delay, withTiming(0, { duration: 350, easing: Easing.out(Easing.cubic) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const aStyle = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: ty.value }] }));
  return <Animated.View style={[style, aStyle]}>{children}</Animated.View>;
}

// First-run "what's a scrum?" onboarding screen. State A poses the question over a
// scrum photo; tapping "What's going on?" reveals a three-beat explanation, a
// landing line, and swaps the CTA to continue to setup. Styled to match Onboarding.
export default function ScrumIntro({ onComplete }: Props) {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const imageSize = width - SPACE.gutter * 2; // the screen gutter each side
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [revealed, setRevealed] = useState(false);

  const scrollRef = useRef<ScrollView>(null);
  // Set when the user taps "What's going on?" so the NEXT content-size change
  // (the reveal section mounting + laying out) scrolls the explanation into view,
  // rather than the initial mount.
  const pendingScroll = useRef(false);

  const handleReveal = () => {
    pendingScroll.current = true;
    setRevealed(true);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle={theme.statusBar} />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => {
          // Fires once the revealed beats have laid out, animate down so the
          // explanation (and the changed CTA) ease into view as they fade in.
          if (pendingScroll.current) {
            pendingScroll.current = false;
            scrollRef.current?.scrollToEnd({ animated: true });
          }
        }}>
        <T variant="display" accessibilityRole="header" style={styles.opener}>Ever watched a game and had no idea what just happened?</T>

        {/* Scrum image */}
        <View style={[styles.imageWrap, { width: imageSize, height: imageSize }]}>
          <Image source={require('../assets/onboarding-scrum.jpg')} style={styles.image} resizeMode="cover" />
        </View>

        <T variant="body" tone="secondary" style={styles.caption}>
          Two teams just slammed together into one giant huddle and started shoving. Sixteen players, all bound up, pushing for a ball you can't even see. It looks like chaos.
        </T>

        {/* State B: staged explanation */}
        {revealed && (
          <View style={styles.revealSection}>
            {BEATS.map((b, i) => (
              <Reveal key={b.label} delay={i * 400} style={styles.beat}>
                <T variant="eyebrow" tone="marker" style={styles.beatLabel}>{b.label}</T>
                <T variant="body">{b.body}</T>
              </Reveal>
            ))}
            <Reveal delay={BEATS.length * 400} style={styles.landingWrap}>
              <T variant="title" style={styles.landing}>{LANDING}</T>
            </Reveal>
          </View>
        )}

        {/* Primary CTA: changes label + action between states */}
        {revealed ? (
          <Cta label="Let's set you up" icon="arrow-forward" size="lg" onPress={onComplete} style={styles.primaryBtn} />
        ) : (
          <Cta label="What's going on?" size="lg" onPress={handleReveal} style={styles.primaryBtn} />
        )}

        <TouchableOpacity
          style={styles.skipBtn}
          onPress={onComplete}
          hitSlop={{ top: 6, bottom: 6, left: 20, right: 20 }}
          accessibilityRole="button"
          accessibilityLabel="Skip">
          <T variant="body" tone="muted">Skip</T>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: t.background },
  container: { paddingHorizontal: SPACE.gutter, paddingTop: 20, paddingBottom: 28 },

  opener: { fontSize: 40, lineHeight: 40, marginBottom: 20 },

  imageWrap: {
    borderRadius: RADIUS.poster,
    overflow: 'hidden',
    backgroundColor: t.surface,
    borderWidth: 1,
    borderColor: t.border,
    alignSelf: 'center',
  },
  image: { width: '100%', height: '100%' },

  caption: { marginTop: 20, lineHeight: 24 },

  revealSection: { marginTop: 8 },
  beat: { marginTop: 20 },
  beatLabel: { marginBottom: 8 },
  landingWrap: { marginTop: 24 },
  landing: { fontSize: 19, lineHeight: 27 },

  primaryBtn: { marginTop: 28 },
  skipBtn: { alignItems: 'center', paddingVertical: 14, marginTop: 4 },
});
