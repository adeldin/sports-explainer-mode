import { useState, useEffect, useRef, useMemo } from 'react';
import type { ReactNode } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { T } from '../ui2';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, withSequence, withDelay, runOnJS, Easing,
} from 'react-native-reanimated';
import { Circle, Rect, Line, Ellipse, Polygon, Text as SvgText } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

import { Level } from '../../lib/api';
import { useAppState, getRank } from '../../lib/appState';
import { useTheme, Theme } from '../../lib/theme';
import { scheduleQuizReminder } from '../../lib/notifications';
import {
  FootballField, SoccerPitch, BaseballDiamond, BasketballCourt, HockeyRink,
  TennisCourt, CricketGround, GolfHole, RugbyPitch, VerdictCard, NextButton, LosMarker, FE,
  StateCard, Prompt, useScoreFeedback, GameScoreHeader,
} from './kit';
import {
  ZONE_TAP, SURFACE_FOR_SPORT, poolForLevel, zoneSportForKeys, regionCenter,
  ZoneScenario, ZoneSpot, ZoneRegion, ZoneSurface,
} from '../../lib/zoneTap';
import type { ZoneMark } from '../../lib/zoneTap';
import type { AcademyGameProps } from '../../lib/academyGames';
import { clearHappyMoment } from '../../lib/reviewPrompt';

// Same scoring contract as QuizGame (the canonical award block, copied verbatim):
// base points by the answered scenario's difficulty tier + a capped combo bonus.
const QUIZ_POINTS: Record<Level, number> = { kid: 5, beginner: 10, intermediate: 20, expert: 40 };
const COMBO_BONUS_CAP = 10;

// Spot colors — module-owned state hues (the engine's FE palette stays field-intrinsic).
const AMBER = '#F5A623';
const TEAL = '#14B8A6';
const RED = '#e24b4a';
const F_BOLD = 'SpaceGrotesk_700Bold';
// Two-circle hit pattern (Where's the Play / FindTheOpenMan): oversized transparent hit
// target BEHIND the visible marker. 36 viewBox px ≈ 44px on-screen at the 680-wide scale.
const HIT_R = 36;
const RECT_HIT_PAD = 14;
const BURST_MS = 600;

// Tier display names — 'kid' shows as "Rookie" app-wide (FieldEngine convention).
const TIER_LABEL: Record<Level, string> = {
  kid: 'ROOKIE', beginner: 'BEGINNER', intermediate: 'INTERMEDIATE', expert: 'EXPERT',
};

// ── Context-mark art (the swappable design layer for ZoneMark) ──────────────
// Renders a scenario's `marks` — the orienting scene: a sport-styled ball at the spot
// the prompt references, context players that frame the question, flags and guide
// lines. All of it is NON-interactive and drawn UNDER the hit/vis passes so the amber
// rings stay unmistakably the tappable layer. Fixed FE palette (field-intrinsic art);
// a designer can restyle everything here without touching any bank.
const MARK = {
  att: FE.orange, def: FE.blue, ring: FE.navy, chalk: '#F4F4EE',
  labelOut: '#16331b', labelAtt: '#ffffff', labelDef: '#dbeaff',
  flagRed: '#D64545', flagStick: '#E8E8E8',
};
// Per-surface ball styling: shape (round vs the two oval-ball codes) + colors.
const BALL_STYLE: Record<ZoneSurface, { oval?: boolean; fill: string; stroke: string; detail?: string; r: number }> = {
  football:   { oval: true, fill: '#7a4a21', stroke: MARK.chalk, detail: MARK.chalk, r: 8 },
  rugby:      { oval: true, fill: '#8a5a28', stroke: MARK.chalk, detail: MARK.chalk, r: 8 },
  soccer:     { fill: '#ffffff', stroke: MARK.ring, detail: MARK.ring, r: 6 },
  baseball:   { fill: '#ffffff', stroke: '#c2453d', r: 5 },
  basketball: { fill: '#D2691E', stroke: MARK.ring, detail: MARK.ring, r: 6 },
  hockey:     { fill: '#15181d', stroke: '#4a5468', r: 5 },
  tennis:     { fill: '#cbe54e', stroke: '#8aa32a', r: 5 },
  cricket:    { fill: '#b33939', stroke: '#7a1f1f', detail: '#e9c9c9', r: 5 },
  golf:       { fill: '#ffffff', stroke: '#8a8f98', r: 4.5 },
};

// Exported for Sportswise Jeopardy's zone tile (components/academy/jeopardyTiles),
// which renders the same orienting scene inside a board clue. Export only — no
// behavior change to this game.
export function markNodes(marks: ZoneMark[], surface: ZoneSurface): ReactNode[] {
  const nodes: ReactNode[] = [];
  marks.forEach((m, i) => {
    const k = `mk${i}`;
    if (m.kind === 'ball') {
      const b = BALL_STYLE[surface];
      if (b.oval) {
        nodes.push(
          <Ellipse key={k} cx={m.x} cy={m.y} rx={b.r} ry={b.r * 0.62} fill={b.fill} stroke={b.stroke} strokeWidth={1.2} />,
          <Line key={`${k}l`} x1={m.x - b.r * 0.45} y1={m.y} x2={m.x + b.r * 0.45} y2={m.y} stroke={b.detail} strokeWidth={1} />,
        );
      } else {
        nodes.push(<Circle key={k} cx={m.x} cy={m.y} r={b.r} fill={b.fill} stroke={b.stroke} strokeWidth={1.4} />);
        if (b.detail) nodes.push(<Circle key={`${k}d`} cx={m.x} cy={m.y} r={b.r * 0.4} fill="none" stroke={b.detail} strokeWidth={0.9} />);
      }
    } else if (m.kind === 'player') {
      nodes.push(
        <Circle key={k} cx={m.x} cy={m.y} r={7} fill={m.side === 'att' ? MARK.att : MARK.def} stroke={MARK.ring} strokeWidth={1.5} />,
      );
      if (m.label && m.label.length === 1) {
        // Single letter fits INSIDE the dot — the only placement that survives tight
        // formations (an OL column's below-dot labels get covered by the next dot).
        nodes.push(
          <SvgText key={`${k}t`} x={m.x} y={m.y + 3} textAnchor="middle" fontSize={8} fontFamily={F_BOLD} fill="#ffffff">{m.label}</SvgText>,
        );
      } else if (m.label) {
        // Outline pass first, fill on top (react-native-svg has no paint-order — the DotLabel idiom).
        const common = { x: m.x, y: m.y + 17, textAnchor: 'middle' as const, fontSize: 9, fontFamily: F_BOLD };
        nodes.push(
          <SvgText key={`${k}o`} {...common} fill="none" stroke={MARK.labelOut} strokeWidth={3} strokeLinejoin="round">{m.label}</SvgText>,
          <SvgText key={`${k}t`} {...common} fill={m.side === 'att' ? MARK.labelAtt : MARK.labelDef}>{m.label}</SvgText>,
        );
      }
    } else if (m.kind === 'flag') {
      nodes.push(
        <Line key={k} x1={m.x} y1={m.y} x2={m.x} y2={m.y - 20} stroke={MARK.flagStick} strokeWidth={1.8} />,
        <Polygon key={`${k}f`} points={`${m.x},${m.y - 20} ${m.x},${m.y - 11} ${m.x + 11},${m.y - 15.5}`} fill={MARK.flagRed} />,
      );
    } else {
      nodes.push(
        <Line key={k} x1={m.x1} y1={m.y1} x2={m.x2} y2={m.y2} stroke={MARK.chalk} strokeWidth={2} strokeDasharray="6 5" opacity={0.85} />,
      );
      if (m.arrow) {
        // Small arrowhead at the (x2,y2) end, oriented along the guide.
        const ang = Math.atan2(m.y2 - m.y1, m.x2 - m.x1);
        const L = 9, W = 5.5;
        const bx = m.x2 - L * Math.cos(ang), by = m.y2 - L * Math.sin(ang);
        const p1 = `${bx - W * Math.sin(ang)},${by + W * Math.cos(ang)}`;
        const p2 = `${bx + W * Math.sin(ang)},${by - W * Math.cos(ang)}`;
        nodes.push(<Polygon key={`${k}a`} points={`${m.x2},${m.y2} ${p1} ${p2}`} fill={MARK.chalk} opacity={0.9} />);
      }
    }
  });
  return nodes;
}

function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Zone Tap — spatial-literacy game. Renders the sport's FieldEngine surface and asks
// the user to TAP the answer region (positions/zones/lines — rule-based, evergreen).
// Answers are tapped regions, not multiple choice; after the tap the correct region
// highlights and the VerdictCard re-explains the spot at all four depths (the teaching
// beat). Scenario banks live in lib/zoneTap + lib/zoneTapBank/* (pure data).
export default function ZoneTapGame({ sportKeys }: AcademyGameProps) {
  const { level, notificationsEnabled, dailyStreak, recordQuizActivity, points, awardPoints } = useAppState();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // Content selection: category → bank → the user's tier bucket, with the NEVER-BLANK
  // fallback to the full bank (build doc §1.9).
  //
  // ★ PRO SEAM (open, nothing gated): to gate intermediate/expert later, this is the
  // one line to wrap — e.g. poolForLevel(bank, isPro ? level : capFree(level)).
  const zoneSport = zoneSportForKeys(sportKeys);
  const bank = zoneSport ? ZONE_TAP[zoneSport] : [];
  const pool = useMemo(
    () => poolForLevel(bank, level),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [zoneSport, level],
  );

  // Deck of pool indices, shuffled; re-dealt when the pool changes and when exhausted.
  const [order, setOrder] = useState<number[]>(() => shuffle(pool.map((_, i) => i)));
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    setOrder(shuffle(pool.map((_, i) => i)));
    setIdx(0);
    setChosen(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool]);

  const scenario: ZoneScenario | undefined = pool.length ? pool[order[idx % order.length] ?? 0] : undefined;

  // Answer state + the local explanation depth (VerdictCard tabs re-explain the SAME
  // spot at any depth without touching the global app level).
  const [chosen, setChosen] = useState<string | null>(null);
  const [explainLevel, setExplainLevel] = useState<Level>(level);
  useEffect(() => { setExplainLevel(level); }, [level]);

  // On-field burst ring at the tapped region (raw rAF — the on-field animation system;
  // one owner, cancelled on next/unmount, per the FieldEngine idiom).
  const [burst, setBurst] = useState<{ x: number; y: number; color: string; r: number; opacity: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const stopLoop = () => { if (rafRef.current != null) { cancelAnimationFrame(rafRef.current); rafRef.current = null; } };
  useEffect(() => () => stopLoop(), []);
  const fireBurst = (x: number, y: number, color: string) => {
    stopLoop();
    let t0: number | null = null;
    const loop = (now: number) => {
      if (t0 == null) t0 = now;
      const p = Math.min(1, (now - t0) / BURST_MS);
      setBurst({ x, y, color, r: 10 + 26 * p, opacity: 0.9 * (1 - p) });
      if (p < 1) rafRef.current = requestAnimationFrame(loop);
      else { rafRef.current = null; setBurst(null); }
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  // In-session consecutive-correct counter (resets on a wrong answer or on unmount).
  const [combo, setCombo] = useState(0);
  // The header's bounce, milestone banner, "+N" float, points pulse and rank-up moment (kit).
  const feedback = useScoreFeedback(combo);
  const { flashPointsGain, celebrateRankUp } = feedback;


  // Any answer (right OR wrong) counts as activity — daily streak + the "come back"
  // reminder, both once per mount (verbatim from QuizGame).
  const activityRecorded = useRef(false);
  const reminderArmed = useRef(false);
  const onAnswered = () => {
    let streakNow = dailyStreak;
    if (!activityRecorded.current) {
      activityRecorded.current = true;
      streakNow = recordQuizActivity(); // returns today's updated count
    }
    if (notificationsEnabled && !reminderArmed.current) {
      reminderArmed.current = true;
      scheduleQuizReminder(streakNow); // fire-and-forget; no-ops without permission
    }
  };



  const choose = async (spot: ZoneSpot) => {
    if (!scenario || chosen !== null) return;
    setChosen(spot.key);
    const correct = spot.key === scenario.answer;
    const [cx, cy] = regionCenter(spot.region);
    fireBurst(cx, cy, correct ? TEAL : RED);
    if (correct) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Canonical award block (QuizGame, verbatim): base by the SCENARIO's tier (what
      // was actually answered — the pool may be a fallback mix), plus the capped
      // pre-increment combo bonus. Wrong answers award nothing.
      const comboBonus = Math.min(combo, COMBO_BONUS_CAP);
      const gained = QUIZ_POINTS[scenario.level] + comboBonus;
      const beforeRank = getRank(points).name;
      const afterRank = getRank(points + gained).name;
      awardPoints(gained);
      flashPointsGain(gained, comboBonus > 0);
      if (beforeRank !== afterRank) celebrateRankUp(afterRank);
      setCombo(c => c + 1);
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setCombo(0); clearHappyMoment();
    }
    onAnswered();
  };

  const next = () => {
    stopLoop();
    setBurst(null);
    setChosen(null);
    setExplainLevel(level);
    if (idx + 1 >= order.length) {
      setOrder(shuffle(pool.map((_, i) => i))); // exhausted → re-deal
      setIdx(0);
    } else {
      setIdx(idx + 1);
    }
  };

  // ── the tappable spot layer (SVG children of the surface) ─────────────────
  // THREE passes, bottom to top: the scenario's context MARKS (ball/players — the
  // orienting scene, never interactive), then ALL oversized transparent hit targets,
  // then ALL visible markers (both pressable — the two-circle pattern from Where's
  // the Play). The pass split matters: a neighbor's oversized hit disc must never sit
  // ABOVE another spot's visible marker, or a precise tap could resolve to the wrong
  // spot — and the context marks must sit UNDER both so the amber rings stay
  // unmistakably the interactive layer. Judged: the answer region turns teal (revealed
  // even on a miss), the wrong tap turns red, other decoys dim. No SMIL pulse (doesn't
  // port to react-native-svg).
  const surface: ZoneSurface | null = zoneSport ? SURFACE_FOR_SPORT[zoneSport] : null;
  const judged = chosen !== null;
  const hitNodes: ReactNode[] = [];
  const visNodes: ReactNode[] = [];
  if (scenario) {
    scenario.spots.forEach(spot => {
      const isAnswer = spot.key === scenario.answer;
      const isChosen = spot.key === chosen;
      const color = !judged ? AMBER : isAnswer ? TEAL : isChosen ? RED : AMBER;
      const fillOpacity = !judged ? 0.12 : isAnswer ? 0.2 : isChosen ? 0.18 : 0.05;
      const ringOpacity = !judged ? 1 : isAnswer || isChosen ? 1 : 0.25;
      const onPress = judged ? undefined : () => { void choose(spot); };
      const r: ZoneRegion = spot.region;
      if (r.kind === 'circle') {
        if (!judged) {
          hitNodes.push(
            <Circle key={`hit-${spot.key}`} cx={r.cx} cy={r.cy} r={Math.max(r.r + 10, HIT_R)} fill="transparent" onPress={onPress} />,
          );
        }
        visNodes.push(
          <Circle
            key={`vis-${spot.key}`} cx={r.cx} cy={r.cy} r={r.r}
            fill={color} fillOpacity={fillOpacity}
            stroke={color} strokeWidth={2.5} strokeOpacity={ringOpacity}
            onPress={onPress}
          />,
        );
      } else {
        if (!judged) {
          hitNodes.push(
            <Rect
              key={`hit-${spot.key}`} x={r.x - RECT_HIT_PAD} y={r.y - RECT_HIT_PAD}
              width={r.w + RECT_HIT_PAD * 2} height={r.h + RECT_HIT_PAD * 2}
              fill="transparent" onPress={onPress}
            />,
          );
        }
        visNodes.push(
          <Rect
            key={`vis-${spot.key}`} x={r.x} y={r.y} width={r.w} height={r.h} rx={8}
            fill={color} fillOpacity={fillOpacity}
            stroke={color} strokeWidth={2.5} strokeOpacity={ringOpacity} strokeDasharray="7 5"
            onPress={onPress}
          />,
        );
      }
    });
  }
  const contextNodes: ReactNode[] =
    scenario?.marks && surface ? markNodes(scenario.marks, surface) : [];
  const spotNodes: ReactNode[] = [...contextNodes, ...hitNodes, ...visNodes];
  if (burst) {
    spotNodes.push(
      <Circle key="burst" cx={burst.x} cy={burst.y} r={burst.r} fill="none" stroke={burst.color} strokeWidth={3.5} opacity={burst.opacity} />,
    );
  }

  // ── the surface (one FieldEngine renderer per sport — the swappable art layer) ──
  let art: ReactNode = null;
  if (surface === 'football') {
    // Engine LOS is drawn ABOVE the overlay by default; spots must sit on top of it, so
    // draw the LOS ourselves as the FIRST overlay element (the documented showLos={false}
    // pattern from FieldEngine) — via the engine's shared LosMarker so the label stays
    // aligned ON the line (one source of truth with Box Count's field).
    art = (
      <FootballField
        players={[]}
        showLos={false}
        overlay={
          <>
            <LosMarker />
            {spotNodes}
          </>
        }
      />
    );
  } else if (surface === 'soccer') {
    art = <SoccerPitch>{spotNodes}</SoccerPitch>;
  } else if (surface === 'baseball') {
    art = <BaseballDiamond>{spotNodes}</BaseballDiamond>;
  } else if (surface === 'basketball') {
    art = <BasketballCourt>{spotNodes}</BasketballCourt>;
  } else if (surface === 'hockey') {
    art = <HockeyRink>{spotNodes}</HockeyRink>;
  } else if (surface === 'tennis') {
    art = <TennisCourt>{spotNodes}</TennisCourt>;
  } else if (surface === 'cricket') {
    art = <CricketGround>{spotNodes}</CricketGround>;
  } else if (surface === 'golf') {
    // A scenario that authors its own pin (a flag mark) suppresses the engine's painted
    // pin, so the hole shows exactly one flag — at the position the prompt describes.
    const ownPin = !!scenario?.marks?.some(m => m.kind === 'flag');
    art = <GolfHole showPin={!ownPin}>{spotNodes}</GolfHole>;
  } else if (surface === 'rugby') {
    art = <RugbyPitch>{spotNodes}</RugbyPitch>;
  }


  return (
    <View style={styles.root}>
      <GameScoreHeader fx={feedback} combo={combo} idle='Tap the spot on the field!' sport={sportKeys[0]} />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {!scenario || !art ? (
          // Dead path (every category maps to a bank + surface) — guarded anyway,
          // because a blank game reads as a broken app.
          <StateCard icon="locate" body="No field scenarios for this sport yet. Try another category." />
        ) : (
          <>
            <Prompt>{scenario.prompt}</Prompt>

            {art}

            <T variant="small" tone="secondary" style={styles.hint}>
              {judged
                ? (chosen === scenario.answer ? 'Nailed it, the green zone is the spot.' : 'The green zone shows the right spot.')
                : 'Tap one of the highlighted zones.'}
            </T>

            {/* The teaching beat: correct/incorrect tag + tier chip + the spot,
                re-explained at any of the four depths via the difficulty tabs. */}
            <VerdictCard
              visible={judged}
              correct={chosen === scenario.answer}
              tagText={chosen === scenario.answer ? '✓ CORRECT' : '✗ NOT QUITE'}
              modeText={TIER_LABEL[scenario.level]}
              title={scenario.title}
              level={explainLevel}
              onSelectLevel={setExplainLevel}
              body={scenario.exp[explainLevel]}
            />
            <View style={styles.nextRow}>
              <NextButton visible={judged} label="Next spot →" onPress={next} variant="filled" />
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: t.background },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 48 },
  hint: { marginTop: 10 },
  nextRow: { marginTop: 14, alignItems: 'flex-start' },
});
