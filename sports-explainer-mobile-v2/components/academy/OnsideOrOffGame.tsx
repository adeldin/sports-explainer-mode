import { memo, useMemo, useRef, useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native';
import type { StyleProp, TextStyle } from 'react-native';
import { Circle, Line, Text as SvgText } from 'react-native-svg';
import Slider from '@react-native-community/slider';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Theme } from '../../lib/theme';
import type { AcademyGameProps } from '../../lib/academyGames';
import { SoccerPitch, ScenarioPills, NextButton, LandscapeGameShell, SOCCER_PITCH_RATIO, CallButton, ToolButton, ResultTag } from './kit';
import { T, RADIUS, FONT } from '../ui2';
import { SCENARIOS, posAt, computeVerdict, offsideLineAt, R, type Call } from '../../lib/onsideOrOff';

// Onside or Off? — soccer diagnose-live/rewind-like-a-fan module. Judge blind (like a linesman),
// THEN the scrubber unlocks and the offside line (2nd-last opponent's leading edge, from the data
// layer) is drawn so you can verify against your call. Colors/labels verbatim from the prototype.
const ATT = '#E87722', DEF = '#3B6FE0', GK_C = '#8e44ad', OFFLINE = '#ffd23f', ATTLINE = '#E87722';
const NAVY = '#0d1b3e', BALL = '#ffffff', OUTLINE = '#1b3a1b';
const F_BOLD = 'SpaceGrotesk_700Bold';
const ONSIDE_C = '#14B8A6', OFFSIDE_C = '#d8632a'; // the two judgment buttons' own hues
const SPEEDS = [0.5, 1, 2];
const LS_SCRUB_RESERVE = 64;  // reserved height UNDER the pitch for the scrubber + tinfo (stable pitch size)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number) => Math.max(0, Math.min(100, v));

// Total pixels the runner travels — used to normalize on-screen PACE across path lengths (constant
// px/sec regardless of run length; longer runs just take longer to watch). Verbatim from the prototype.
const runnerPathLen = (s: (typeof SCENARIOS)[number]) => {
  const r = s.runner, pe = r.pEnd || r.pStrike;
  return Math.hypot(r.pStrike.x - r.p0.x, r.pStrike.y - r.p0.y) + Math.hypot(pe.x - r.pStrike.x, pe.y - r.pStrike.y);
};

// Under-pitch state line. The t-loop re-renders the module ~60fps; the label must NOT churn with it or
// it strobes illegibly during playback. So it's a memoized child keyed on the DISCRETE phase (not raw
// t) — it repaints only at the before→strike→after thresholds. style is a stable ref from the memoized
// stylesheet, so React.memo bails out on every frame where the phase is unchanged.
type Phase = 'before' | 'strike' | 'after';
const PHASE_LABEL: Record<Phase, string> = {
  before: 'Before the pass',
  strike: 'Ball played: this is the frame that counts',
  after: 'After the pass (ball travelling)',
};
const PhaseLine = memo(function PhaseLine({ phase, style }: { phase: Phase; style: StyleProp<TextStyle> }) {
  return <T variant="small" tone="secondary" style={style} numberOfLines={1}>{PHASE_LABEL[phase]}</T>;
});

export default function OnsideOrOffGame(_props: AcademyGameProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { width, height } = useWindowDimensions();
  const landscape = width > height;

  const [idx, setIdx] = useState(0);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [watched, setWatched] = useState(false); // first full live watch done → judge buttons appear
  const [judged, setJudged] = useState(false);    // call made → scrubber unlocks + lines draw + verdict
  const [call, setCall] = useState<Call | null>(null);
  const [speedI, setSpeedI] = useState(1);
  const rafRef = useRef<number | null>(null);
  const playingRef = useRef(false);

  const s = SCENARIOS[idx];
  const scrubUnlocked = judged;

  // ── animation loop (rAF; drives `t` → posAt re-renders the pitch) ──
  const stopLoop = () => {
    playingRef.current = false; setPlaying(false);
    if (rafRef.current != null) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
  };
  // fromScrub=false means a deliberate "watch it live"/replay; only that first full watch unlocks judging.
  const playFrom = (startT: number, fromScrub: boolean) => {
    playingRef.current = true; setPlaying(true);
    const spd = SPEEDS[speedI];
    const paceScale = 220 / Math.max(120, runnerPathLen(s)); // REF path 220px; longer paths advance slower
    let localT = startT, last: number | null = null;
    const loop = (now: number) => {
      if (!playingRef.current) return;
      if (last == null) last = now;
      const dt = (now - last) / 1000; last = now;
      localT += dt * 40 * spd * paceScale;
      if (localT >= 100) {
        localT = 100; setT(100); playingRef.current = false; setPlaying(false); rafRef.current = null;
        if (!judged && !fromScrub) setWatched(true); // reached the end of the first live watch → allow the call
        return;
      }
      setT(localT);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  const resetScenario = () => { stopLoop(); setT(0); setWatched(false); setJudged(false); setCall(null); setSpeedI(1); };
  const selectScenario = (i: number) => { stopLoop(); setIdx(i); setT(0); setWatched(false); setJudged(false); setCall(null); setSpeedI(1); };
  const nextScenario = () => selectScenario((idx + 1) % SCENARIOS.length);
  const watchLive = () => { setT(0); playFrom(0, false); };
  const togglePlay = () => { if (playing) { stopLoop(); } else { const start = t >= 100 ? 0 : t; setT(start); playFrom(start, true); } };
  const onScrub = (v: number) => { stopLoop(); setT(v); };
  const callIt = (c: Call) => {
    if (judged) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    stopLoop();
    setCall(c); setJudged(true); setT(s.strikeT); // SNAP to the decisive frame — same t the scrubber uses
  };

  const verdict = computeVerdict(s);
  const truth: Call = verdict.off ? 'offside' : 'onside';
  const correct = call === truth;
  const atStrike = Math.abs(t - s.strikeT) < 1.2;

  // ── the DYNAMIC pitch layer at time t (SVG children of SoccerPitch) ──
  const playEls: React.ReactNode[] = [];
  s.defs.forEach((d, i) => {
    const p = posAt(d, t, s.strikeT);
    playEls.push(<Circle key={`d${i}`} cx={p.x} cy={p.y} r={R} fill={d.gk ? GK_C : DEF} stroke={NAVY} strokeWidth={2} />);
    if (d.gk) playEls.push(<SvgText key={`gk${i}`} x={p.x} y={p.y + 4} textAnchor="middle" fontSize={9} fontFamily={F_BOLD} fill="#fff">GK</SvgText>);
  });
  const pp = posAt(s.passer, t, s.strikeT);
  playEls.push(<Circle key="pass" cx={pp.x} cy={pp.y} r={R} fill={ATT} stroke={NAVY} strokeWidth={2} />);
  const rp = posAt(s.runner, t, s.strikeT);
  playEls.push(<Circle key="run" cx={rp.x} cy={rp.y} r={R} fill={ATT} stroke={NAVY} strokeWidth={2} />);
  // ball: at the passer's feet before the strike; travels to the receive point after
  let bx: number, by: number;
  if (t <= s.strikeT) { bx = pp.x + R; by = pp.y; }
  else { const k = (t - s.strikeT) / (100 - s.strikeT); const rEnd = posAt(s.runner, 100, s.strikeT); bx = lerp(pp.x + R, rEnd.x, k); by = lerp(pp.y, rEnd.y, k); }
  playEls.push(<Circle key="ball" cx={bx} cy={by} r={6} fill={BALL} stroke={NAVY} strokeWidth={1.5} />);
  if (atStrike) playEls.push(<Circle key="flash" cx={pp.x + R} cy={pp.y} r={14} fill="none" stroke={OFFLINE} strokeWidth={3} opacity={0.95} />);
  // offside lines — only AFTER the call (verify against your judgment). Drawn live at t; on the snap
  // to strikeT the drawn line equals the frozen-verdict line (coherence).
  if (scrubUnlocked) {
    const { lineX, rEdge } = offsideLineAt(s, t);
    playEls.push(<Line key="offl" x1={lineX} y1={6} x2={lineX} y2={414} stroke={OFFLINE} strokeWidth={2.5} opacity={0.95} />);
    playEls.push(<Line key="attl" x1={rEdge} y1={6} x2={rEdge} y2={414} stroke={ATTLINE} strokeWidth={2} strokeDasharray="5 4" opacity={0.9} />);
    playEls.push(<SvgText key="lo" x={lineX} y={20} textAnchor="middle" fontSize={9} fontFamily={F_BOLD} fill="none" stroke={OUTLINE} strokeWidth={3}>2nd-last defender</SvgText>);
    playEls.push(<SvgText key="li" x={lineX} y={20} textAnchor="middle" fontSize={9} fontFamily={F_BOLD} fill={OFFLINE}>2nd-last defender</SvgText>);
  }
  const pitch = <SoccerPitch fill="width">{playEls}</SoccerPitch>;

  // ── reusable control fragments ──
  const scrubber = (
    <View style={[styles.scrubRow, !scrubUnlocked && styles.scrubLocked]}>
      <TouchableOpacity style={styles.tbtn} disabled={!scrubUnlocked} accessibilityRole="button" accessibilityLabel="Step back" onPress={() => { stopLoop(); setT(clamp(t - 1)); }}><Ionicons name="caret-back" size={14} color={theme.textPrimary} /></TouchableOpacity>
      <TouchableOpacity style={[styles.tbtn, styles.tbtnPlay]} disabled={!scrubUnlocked} accessibilityRole="button" accessibilityLabel={playing ? 'Pause' : 'Play'} onPress={togglePlay}><Ionicons name={playing ? 'pause' : 'play'} size={15} color={theme.onAccent} /></TouchableOpacity>
      <TouchableOpacity style={styles.tbtn} disabled={!scrubUnlocked} accessibilityRole="button" accessibilityLabel="Step forward" onPress={() => { stopLoop(); setT(clamp(t + 1)); }}><Ionicons name="caret-forward" size={14} color={theme.textPrimary} /></TouchableOpacity>
      <Slider style={styles.slider} minimumValue={0} maximumValue={100} step={0.5} value={t} disabled={!scrubUnlocked}
        onValueChange={onScrub} minimumTrackTintColor={theme.accent} maximumTrackTintColor={theme.border} thumbTintColor={theme.accent} />
      <TouchableOpacity style={styles.speed} disabled={!scrubUnlocked} accessibilityRole="button" accessibilityLabel={`Playback speed ${SPEEDS[speedI]}×`} onPress={() => setSpeedI((speedI + 1) % SPEEDS.length)}><T variant="small" tabular style={styles.speedTxt}>{SPEEDS[speedI]}×</T></TouchableOpacity>
    </View>
  );
  // State line. 'strike' is gated on !playing on purpose: during live playback the ball crosses the
  // strike frame in ~3 frames (~55ms), so the atStrike window (±1.2) is a razor-thin state the phase
  // truly passes THROUGH — surfacing "Ball played" there just flashes it by unreadably, and no memo can
  // smooth a state that genuinely exists for 3 frames. While moving, the line reads the wide, stable
  // Before/After states; "Ball played" appears and HOLDS only when the playhead is PARKED on the strike
  // frame (post-judge snap / pause / scrub-to-frame) — exactly when it's meant to be read.
  const phase: Phase = (!playing && atStrike) ? 'strike' : (t < s.strikeT ? 'before' : 'after');
  const tinfo = <PhaseLine phase={phase} style={styles.tinfo} />;
  const legend = (
    <View style={styles.legend}>
      {[['Attackers', ATT], ['Defenders', DEF], ['Keeper', GK_C], ['Offside line', OFFLINE]].map(([lbl, c]) => (
        <View key={lbl} style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: c }]} /><T variant="small" tone="secondary" style={styles.legendTxt}>{lbl}</T></View>
      ))}
    </View>
  );
  const promptOrVerdict = !judged ? (
    <View style={styles.prompt}>
      <T variant="body" weight="semi" style={styles.promptTxt}>
        {!watched ? 'Tap Play to watch the move at full speed, then make your call.'
          : 'Your call: onside or offside? You watched it live, like the linesman. Replay it if you missed it.'}
      </T>
    </View>
  ) : (
    <View style={styles.verdict}>
      <View style={styles.vtag}><ResultTag text={correct ? 'Correct' : 'Not quite'} kind={correct ? 'good' : 'bad'} /></View>
      <T variant="body" weight="bold" style={styles.vtitle}>{truth === 'offside' ? 'Offside' : 'Onside ✓'}</T>
      <T variant="body" tone="secondary" style={styles.vbody}>{s.why}</T>
    </View>
  );
  const replayBtn = <ToolButton label="Replay" icon="play" onPress={() => { setT(0); playFrom(0, false); }} />;
  const actions = (
    <>
      {!watched && !playing && (
        <CallButton label="Play it live" icon="play" stretch style={styles.playLiveBtn} onPress={watchLive} />
      )}
      {watched && !judged && (
        <>
          <View style={styles.judgeRow}>
            <CallButton label="Onside ✓" accessibilityLabel="Onside" color={ONSIDE_C} style={styles.judgeBtn} onPress={() => callIt('onside')} />
            <CallButton label="Offside" icon="flag" color={OFFSIDE_C} style={styles.judgeBtn} onPress={() => callIt('offside')} />
          </View>
          {replayBtn}
        </>
      )}
      {/* POST-CALL: judgment buttons UNMOUNT; Reset · Replay · Next stay (Next primary). */}
      {judged && (
        <View style={styles.postRow}>
          <ToolButton label="Reset" icon="refresh" onPress={resetScenario} />
          {replayBtn}
          <NextButton visible label="Next scenario →" onPress={nextScenario} />
        </View>
      )}
    </>
  );
  const pills = (
    <ScenarioPills wrap={landscape} items={SCENARIOS.map((sc, i) => ({ key: String(i), name: sc.tab }))} currentKey={String(idx)} onSelect={(k) => selectScenario(Number(k))} />
  );

  // LANDSCAPE post-call footer — Reset · Replay · Next on ONE fixed row, pinned below the (scrollable)
  // verdict so the forward action is ALWAYS reachable regardless of verdict length (VAR 4's long body no
  // longer pushes Next off-screen). Next is the primary/emphasized control (filled accent, flex-fills the
  // remaining width); Reset/Replay stay compact and intrinsic-width so all three fit one row at any controlW.
  const lsPostRow = (
    <View style={styles.lsPostRow}>
      <ToolButton label="Reset" icon="refresh" style={styles.ghostBtnC} onPress={resetScenario} />
      <ToolButton label="Replay" icon="play" style={styles.ghostBtnC} onPress={() => { setT(0); playFrom(0, false); }} />
      {/* Primary forward action — the shared NextButton, filled variant, flex-filling the row (proving
          the NextButton variant+style seam: composed into a row instead of hand-rolled). */}
      <NextButton visible variant="filled" style={styles.lsNextFill} label="Next →" onPress={nextScenario} />
    </View>
  );

  // ── LANDSCAPE: the shared LandscapeGameShell. Pitch-left with the scrubber + state line in the
  // reserved strip under it; prompt/verdict + actions in the right column. The shell is layout-only —
  // the `judged` split (what scrolls vs. what pins) lives HERE: post-call the verdict (+ legend) scrolls
  // and the Reset · Replay · Next footer pins; pre-call everything scrolls with no footer.
  if (landscape) {
    return (
      <LandscapeGameShell
        aspectRatio={SOCCER_PITCH_RATIO}
        belowFieldReserve={LS_SCRUB_RESERVE}
        pills={pills}
        field={pitch}
        belowField={<>{scrubber}{tinfo}</>}
        controls={judged ? <>{promptOrVerdict}{legend}</> : <>{promptOrVerdict}{actions}{legend}</>}
        controlsFooter={judged ? lsPostRow : undefined}
      />
    );
  }

  // ── PORTRAIT: vertical stack (mirrors the prototype's column) ──
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {pills}
      {pitch}
      {scrubber}
      {tinfo}
      {legend}
      {promptOrVerdict}
      {actions}
    </ScrollView>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: t.background },
  content: { padding: 16, paddingBottom: 40, gap: 10 },
  // Scrubber (transport buttons are round; sizes unchanged so the landscape strip keeps its height).
  scrubRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  scrubLocked: { opacity: 0.45 },
  tbtn: { width: 34, height: 32, borderRadius: RADIUS.pill, borderWidth: 1, borderColor: t.borderStrong, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center' },
  tbtnPlay: { width: 40, backgroundColor: t.accent, borderColor: t.accent },
  slider: { flex: 1, height: 34 },
  speed: { borderWidth: 1, borderColor: t.borderStrong, backgroundColor: t.surface, borderRadius: RADIUS.pill, paddingHorizontal: 10, paddingVertical: 6 },
  speedTxt: { color: t.textPrimary, fontFamily: FONT.textBold, fontSize: 11.5, lineHeight: 15 },
  tinfo: { fontFamily: FONT.textSemi, fontSize: 11.5, lineHeight: 15, marginTop: 4 },
  // Legend.
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 6 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendTxt: { fontSize: 11.5, lineHeight: 15 },
  // Prompt (first-class instruction) and the verdict swap in the same slot.
  prompt: { backgroundColor: t.surface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: t.border },
  promptTxt: { fontSize: 14, lineHeight: 20 },
  verdict: { backgroundColor: t.surface, borderRadius: RADIUS.card, padding: 16, borderWidth: 1, borderColor: t.border },
  vtag: { flexDirection: 'row', marginBottom: 10 },
  vtitle: { fontSize: 16, lineHeight: 21, marginBottom: 4 },
  vbody: { fontSize: 14, lineHeight: 21 },
  // Judgment + actions.
  playLiveBtn: { marginTop: 10 },
  judgeRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  judgeBtn: { flex: 1 },
  postRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 10 },
  // Landscape module-specific bits (the scaffold itself is LandscapeGameShell). The pinned footer rides
  // the shell's controlsFooter slot; lsNextFill lets the shared filled NextButton flex-fill the row and
  // overrides its standalone alignSelf:'flex-start' so it sits centered like the Reset/Replay buttons.
  lsPostRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 10, borderTopWidth: 1, borderTopColor: t.border },
  ghostBtnC: { alignSelf: 'center', paddingHorizontal: 12 },
  lsNextFill: { flex: 1, alignSelf: 'center', alignItems: 'center', paddingVertical: 10 },
});
