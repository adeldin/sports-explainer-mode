import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar, Platform, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import * as ScreenOrientation from 'expo-screen-orientation';
import { Sport } from '../../lib/api';
import { useTheme, Theme } from '../../lib/theme';
import { TabBarSpacer } from '../ui2/GlassTabBar';
import { T, RADIUS } from '../ui2';
import { GameIcon, hasGameIcon, MiniSportTile } from './kit';
import type { AcademyGame } from '../../lib/academyGames';
import { setImmersive } from '../../lib/immersive';
import GameErrorBoundary from './GameErrorBoundary';

// Generic full-screen host for any Academy game. Renders a back affordance + the game
// title, then the game's own Component with the uniform { sportKeys } contract. It
// holds NO game-specific logic — that's the seam: the host is the same for every game,
// so adding a game is "register a descriptor," never "edit the host."
// Orientation is device-global state, so we track what we last ASKED for and skip
// redundant requests. Two reasons, both learned the hard way:
//   1. lockAsync returns a promise. A re-entrant effect that calls it every cycle floods
//      the microtask queue; the resulting allocation churn crashed Hermes' GC outright
//      (EXC_BAD_ACCESS in HadesGC::writeBarrierSlow during drainJobs) rather than merely
//      rotating the screen back and forth.
//   2. An unhandled rejection from lockAsync (iOS can refuse a lock) would otherwise
//      surface as a crash with no useful stack.
// Idempotence turns "how often does this run" from a correctness question into a
// performance one — the failure mode above can't return even if an effect misbehaves.
let lastRequestedLock: ScreenOrientation.OrientationLock | null = null;
function requestLock(lock: ScreenOrientation.OrientationLock) {
  if (lastRequestedLock === lock) return;
  lastRequestedLock = lock;
  ScreenOrientation.lockAsync(lock).catch(() => { lastRequestedLock = null; });
}

// Android: locking orientation in the same frame as GameHost's mount/unmount churn
// (tab-bar hide, navigator update, first layout) races WindowManager's rotation
// handshake. When the app loses the race, Android leaves the activity in a
// half-finished "fixed rotation": the picture rotates but the window's TOUCH frame
// keeps the old orientation, so in a landscape drill everything right of the old
// portrait width — the call buttons, the right half of the field — is visible but
// dead to taps (and on the way back, the tab bar dies the same way). Reproduced
// ~2-in-3 on API 35/36 emulators in release builds; dev-client builds mask it (their
// overlay window forces the rotation to commit), which is how it once shipped with a
// "verified" fix that didn't work. Deferring the lock until the churn has settled
// won 6/6 trials where immediate locking died 2/3. One module-scope, last-wins
// scheduler serves both directions: an exit's PORTRAIT restore must survive the
// component unmounting, and a quick re-entry within the window must supersede it.
//
// 2026-09-20: iOS was CARVED OUT of this deferral (`if (Platform.OS !== 'android') { requestLock(...) }`)
// because the bug had only ever been seen on Android. A user on a 440pt-wide iPhone (Max/Plus class)
// then reported the identical signature on iOS 1.9.0: the drill draws correctly in landscape, taps on
// the field still work, and EVERY control right of roughly the old portrait width is dead — the Snap
// button, the verdict buttons, Restart. It reproduces on none of our devices (small-Pro release build
// and Max-class simulator both pass), which is exactly how the Android race behaved: ~2 trials in 3.
// So the carve-out is removed and BOTH platforms now wait for the mount churn to settle before
// locking. Deferring costs a 400ms later rotation and nothing else.
const LOCK_SETTLE_MS = 400;
let pendingLock: ReturnType<typeof setTimeout> | null = null;
function scheduleLock(lock: ScreenOrientation.OrientationLock) {
  if (pendingLock) clearTimeout(pendingLock);
  pendingLock = setTimeout(() => { pendingLock = null; requestLock(lock); }, LOCK_SETTLE_MS);
}

// ── HIDDEN TOUCH DIAGNOSTIC — safe to ship; invisible unless deliberately summoned ──────────────
// Revealed by LONG-PRESSING the drill title for ~1s, and hidden again the same way. Off by default,
// which means a normal user never sees it AND never pays for it: the observer handlers below are
// `undefined` while it is off, so React attaches nothing and no re-render happens per touch.
// It ships in the App Store build on purpose — we cannot reproduce this bug on any device we own, so
// the only way to read a failing phone is to let its owner summon the numbers and send a screenshot.
// Reports what the JS side believes about the screen, plus the coordinates of the last touch that
// actually reached React Native. The touch probe is the load-bearing part: `onTouchStart` on the root
// fires for taps anywhere in the subtree WITHOUT claiming the responder, so the drills keep working.
// If a tester taps a dead button and "last tap" does not change, the touch never reached the app at
// all — a native-level dead region. If it changes but the button does not fire, the hit area is wrong.
// If it changes to coordinates far from where they tapped, the coordinate space is mismatched.

function TouchDiagnostic({ lastTouch, hostW, hostH }: {
  lastTouch: { x: number; y: number } | null; hostW: number; hostH: number;
}) {
  const insets = useSafeAreaInsets();
  const [orient, setOrient] = useState<string>('?');
  useEffect(() => {
    let alive = true;
    const read = () => ScreenOrientation.getOrientationAsync()
      .then(o => { if (alive) setOrient(String(o)); }).catch(() => {});
    read();
    const t = setInterval(read, 1000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  const win = Dimensions.get('window');
  const scr = Dimensions.get('screen');
  const r = (n: number) => Math.round(n);
  return (
    <View pointerEvents="none" style={diagStyles.box}>
      <Text style={diagStyles.line}>win {r(win.width)}x{r(win.height)}   screen {r(scr.width)}x{r(scr.height)}</Text>
      <Text style={diagStyles.line}>host {r(hostW)}x{r(hostH)}   insets {r(insets.top)}/{r(insets.right)}/{r(insets.bottom)}/{r(insets.left)}</Text>
      <Text style={diagStyles.line}>orientation {orient}   {Platform.OS === 'ios' ? 'iOS' : 'Android'} {String(Platform.Version)}</Text>
      <Text style={diagStyles.lineBig}>LAST TAP  {lastTouch ? `${r(lastTouch.x)} , ${r(lastTouch.y)}` : 'none yet'}</Text>
    </View>
  );
}

const diagStyles = StyleSheet.create({
  // Bottom-LEFT on purpose: the reported dead zone is the right-hand side, so the readout has to sit
  // somewhere the reporter can definitely see. pointerEvents none — it must never eat a tap.
  box: { position: 'absolute', left: 6, bottom: 6, backgroundColor: 'rgba(0,0,0,0.78)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5, maxWidth: 320 },
  line: { color: '#d8e2f0', fontSize: 9.5, fontVariant: ['tabular-nums'] },
  lineBig: { color: '#ffd166', fontSize: 12, fontWeight: '800', marginTop: 2, fontVariant: ['tabular-nums'] },
});

export default function GameHost({
  game, sportKeys, categoryEmoji, onBack, backLabel = 'Academy',
}: { game: AcademyGame; sportKeys: Sport[]; categoryEmoji?: string; onBack: () => void; backLabel?: string }) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const navigation = useNavigation<BottomTabNavigationProp<any>>();
  const Game = game.Component;

  // Orientation + tab bar: field/diamond games opt into LANDSCAPE via `game.landscape`. On focus we
  // lock landscape AND hide the bottom tab bar; on blur (exit-unmount OR tab-switch) we restore portrait
  // and the bar. Hiding the bar isn't cosmetic — it's surface-colored, so in a dark landscape module it
  // blends into the field and an incidental touch on the (active) tab fires that tab's tap-active→root
  // listener, dropping the user out (and rotating back as we unmount). Owning both here means every
  // landscape piece, on any host tab, inherits the fix — no per-screen wiring. Portrait games no-op.
  // useFocusEffect (not a bare useEffect) is what makes the tab-switch case correct. The restore style
  // mirrors App.tsx's tabBarStyle so the bar returns identically.
  // The effect below MUST depend on `game.landscape` and nothing else.
  //
  // It calls navigation.setOptions(), which updates the navigator — and `navigation` and
  // `theme` are objects whose identity can change as a result. If either sits in the dep
  // array, the callback is recreated, useFocusEffect tears down and re-runs, the teardown
  // locks PORTRAIT_UP, and the effect immediately re-locks LANDSCAPE. That is a feedback
  // loop the effect feeds itself, and on device it reads as "the screen rotates back to
  // portrait on its own" mid-module. (It was misdiagnosed once before as an accidental tap
  // on the camouflaged tab bar; hiding the bar is what introduced the setOptions call that
  // closes the loop.) Refs give the callback fresh values without making it unstable.
  // Diagnostic state. Only ever written while the diagnostic is shown (long-press the title), so a normal session
  // does no extra work: the handlers below are `undefined` and React attaches nothing.
  const [showDiag, setShowDiag] = useState(false);
  const [lastTouch, setLastTouch] = useState<{ x: number; y: number } | null>(null);
  const [host, setHost] = useState({ w: 0, h: 0 });

  const navRef = useRef(navigation);
  navRef.current = navigation;
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useFocusEffect(
    useCallback(() => {
      if (!game.landscape) return;
      scheduleLock(ScreenOrientation.OrientationLock.LANDSCAPE);
      setImmersive(true);
      return () => {
        scheduleLock(ScreenOrientation.OrientationLock.PORTRAIT_UP);
        setImmersive(false);
      };
    }, [game.landscape])
  );

  return (
    <SafeAreaView
      style={styles.safe}
      edges={['top']}
      onLayout={showDiag ? e => setHost({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height }) : undefined}
      // Observes touches without claiming the responder, so every drill keeps behaving normally.
      onTouchStart={showDiag ? e => setLastTouch({ x: e.nativeEvent.pageX, y: e.nativeEvent.pageY }) : undefined}>
      <StatusBar barStyle={theme.statusBar} />
      <View style={[styles.topBar, game.landscape && styles.topBarTight]}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backBtn}
          hitSlop={10}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`Back to ${backLabel}`}>
          <View style={[styles.backPill, game.landscape && styles.backPillTight]}>
            <Ionicons name="chevron-back" size={18} color={theme.textPrimary} />
            <T variant="small" weight="bold" tone="primary" numberOfLines={1}>{backLabel}</T>
          </View>
        </TouchableOpacity>
        {/* Long-press the title to summon the touch diagnostic. activeOpacity 1 so there is no
            visual hint that the title is pressable at all. */}
        <TouchableOpacity
          style={styles.titleWrap}
          activeOpacity={1}
          delayLongPress={900}
          accessibilityRole="header"
          accessibilityLabel={game.title}
          onLongPress={() => { setShowDiag(v => !v); setLastTouch(null); }}>
          <View style={styles.titleRow}>
            {hasGameIcon(game.id)
              ? <GameIcon id={game.id} size={game.landscape ? 24 : 28} />
              : sportKeys[0] ? <MiniSportTile sport={sportKeys[0]} size={game.landscape ? 24 : 28} /> : null}
            <T variant="body" weight="bold" numberOfLines={1} style={styles.title}>{game.title}</T>
          </View>
        </TouchableOpacity>
        {/* Spacer to keep the title visually centered against the back button. */}
        <View style={styles.backBtn} />
      </View>
      <GameErrorBoundary title={game.title}>
        <Game sportKeys={sportKeys} categoryEmoji={categoryEmoji} />
      </GameErrorBoundary>
      {/* End above the floating 2.0 tab bar. Height 0 in immersive (landscape) mode, where the bar
          is hidden, so landscape pieces keep the full screen. */}
      <TabBarSpacer />
      {showDiag && <TouchDiagnostic lastTouch={lastTouch} hostW={host.w} hostH={host.h} />}
    </SafeAreaView>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: t.background },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 },
  // Landscape pieces: a shorter bar so the field keeps its height.
  topBarTight: { paddingVertical: 4 },
  backBtn: { minWidth: 92 },
  backPill: {
    flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start', paddingLeft: 6, paddingRight: 12, height: 36,
    borderRadius: RADIUS.pill, backgroundColor: t.surface, borderWidth: 1, borderColor: t.borderStrong,
  },
  backPillTight: { height: 32 },
  titleWrap: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { flexShrink: 1, fontSize: 16 },
});
