import { useState, useEffect, useMemo, useRef } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet, StatusBar, BackHandler } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, SlideInRight } from 'react-native-reanimated';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

import { Sport } from '../lib/api';
import { useAppState } from '../lib/appState';
import { UI_STRINGS } from '../lib/strings';
import { useTheme, Theme } from '../lib/theme';
import { T, Card, ScreenHeader, SPACE, RADIUS, useTabBarSpace } from '../components/ui2';
import { IconBadge } from '../components/coachesCorner/parts';
import SportStrip from '../components/SportStrip';
import GameHost from '../components/academy/GameHost';
import GameErrorBoundary from '../components/academy/GameErrorBoundary';
import RankCard from '../components/RankCard';
import StrategyTipCard from '../components/StrategyTipCard';
import FormationBrowser from '../components/FormationBrowser';
import CoachSpeakBrowser from '../components/CoachSpeakBrowser';
import StatGeekBrowser from '../components/coachesCorner/StatGeekBrowser';
import { SPORT_KEY_TO_STAT_SPORT, type StatGeekSport } from '../lib/statGeek';
import MakeTheCallGame from '../components/academy/MakeTheCallGame';
import FormationQuizGame from '../components/academy/FormationQuizGame';
import BoxCountGame from '../components/academy/BoxCountGame';
import OnsideOrOffGame from '../components/academy/OnsideOrOffGame';
import WheresThePlayGame from '../components/academy/WheresThePlayGame';
import FindTheOpenMan from '../components/academy/FindTheOpenMan';
// v1.5 field modules
import FourthDownCallGame from '../components/academy/FourthDownCallGame';
import CountLeverageGame from '../components/academy/CountLeverageGame';
import StealOrStayGame from '../components/academy/StealOrStayGame';
import PressTriggerGame from '../components/academy/PressTriggerGame';
import CounterOrKeepGame from '../components/academy/CounterOrKeepGame';
import PostsCornerOrScrumGame from '../components/academy/PostsCornerOrScrumGame';
import HelpOrStayGame from '../components/academy/HelpOrStayGame';
import ApproachOrStayGame from '../components/academy/ApproachOrStayGame';
import GoOrLayGame from '../components/academy/GoOrLayGame';
import SuckerPinGame from '../components/academy/SuckerPinGame';
import ReviewOrSaveGame from '../components/academy/ReviewOrSaveGame';
// v1.5 wave 2
import RpoGiveOrPullGame from '../components/academy/RpoGiveOrPullGame';
import MotionManOrZoneGame from '../components/academy/MotionManOrZoneGame';
import ReadTheCoverageGame from '../components/academy/ReadTheCoverageGame';
import PlayActionFreezeGame from '../components/academy/PlayActionFreezeGame';
import InfieldInOrBackGame from '../components/academy/InfieldInOrBackGame';
import TagUpGame from '../components/academy/TagUpGame';
import SwitchThePlayGame from '../components/academy/SwitchThePlayGame';
import ServeTargetGame from '../components/academy/ServeTargetGame';
import ThePinchGame from '../components/academy/ThePinchGame';
import SetTheTrapGame from '../components/academy/SetTheTrapGame';
import NumbersOutWideGame from '../components/academy/NumbersOutWideGame';
import DrawAndPassGame from '../components/academy/DrawAndPassGame';
import HowManyInGame from '../components/academy/HowManyInGame';
import WheresTheLineGame from '../components/academy/WheresTheLineGame';
import PickYourPoisonGame from '../components/academy/PickYourPoisonGame';
import TwoForOneGame from '../components/academy/TwoForOneGame';
import FoulUpThreeGame from '../components/academy/FoulUpThreeGame';
import AttackTheCloseoutGame from '../components/academy/AttackTheCloseoutGame';
import ServePlusOneGame from '../components/academy/ServePlusOneGame';
import PassOrLobGame from '../components/academy/PassOrLobGame';
import EscapeOrHeroGame from '../components/academy/EscapeOrHeroGame';
import PaceTheChaseGame from '../components/academy/PaceTheChaseGame';
import BowlOrChangeGame from '../components/academy/BowlOrChangeGame';
import JamOrDriftGame from '../components/academy/JamOrDriftGame';
import CommitOrFanGame from '../components/academy/CommitOrFanGame';
import ExitStrategyGame from '../components/academy/ExitStrategyGame';
import OneMorePhaseGame from '../components/academy/OneMorePhaseGame';
import HoldShortSideGame from '../components/academy/HoldShortSideGame';
import { coachesCornerSports, piecesForSport, CCPieceId } from '../lib/coachesCorner';
import { askForReviewIfHappy } from '../lib/reviewPrompt';
import { trackFeature } from '../lib/usage';

// The GameHost-mounted pieces, as local descriptors. GameHost doesn't read `id` (it renders
// icon/title + the Component), so the id is just a local label; `as any` at the call site keeps it off
// the Academy-only AcademyGameId union. Both Components take AcademyGameProps. ('formations' is NOT
// here — it's a visual browser, mounted with its own back bar below.)
const PIECE_GAME = {
  'make-the-call': { id: 'cc-make-the-call', title: 'Make the Call', icon: '📋', blurb: 'Judgment quiz', Component: MakeTheCallGame },
  'read-the-play': { id: 'cc-read-the-play', title: 'Read the Play', icon: '🎯', blurb: 'Name the shape / weakness', Component: FormationQuizGame },
  'box-count':     { id: 'cc-box-count', title: 'Box Count', icon: '🏈', blurb: 'Read the box, call run/pass', Component: BoxCountGame, landscape: true },
  'onside-or-off': { id: 'cc-onside-or-off', title: 'Onside or Off?', icon: '🚩', blurb: 'Judge it live, rewind like a fan', Component: OnsideOrOffGame, landscape: true },
  'wheres-the-play': { id: 'cc-wheres-the-play', title: "Where's the Play?", icon: '⚾', blurb: 'Watch the grounder, read the force', Component: WheresThePlayGame, landscape: true },
  'find-the-open-man': { id: 'cc-find-the-open-man', title: 'Find the Open Man', icon: '🎯', blurb: 'Read the coverage, hit the open receiver', Component: FindTheOpenMan, landscape: true },
  // — v1.5 —
  'fourth-down-call': { id: 'cc-fourth-down-call', title: 'Fourth Down Call', icon: '🏈', blurb: 'Go, kick, or punt — the nose decides it', Component: FourthDownCallGame, landscape: true },
  'count-leverage': { id: 'cc-count-leverage', title: 'Own the Count', icon: '⚾', blurb: "Whose count is it? Pick your pitch", Component: CountLeverageGame, landscape: true },
  'steal-or-stay': { id: 'cc-steal-or-stay', title: 'Steal or Stay?', icon: '🏃', blurb: 'Read the arm, time the jump', Component: StealOrStayGame, landscape: true },
  'press-trigger': { id: 'cc-press-trigger', title: 'Press or Drop', icon: '⚽', blurb: 'Time the trigger — cut it, trap it, or chase', Component: PressTriggerGame, landscape: true },
  'counter-or-keep': { id: 'cc-counter-or-keep', title: 'Counter or Keep?', icon: '⚡', blurb: 'The window is open for five seconds', Component: CounterOrKeepGame, landscape: true },
  'posts-corner-or-scrum': { id: 'cc-posts-corner-or-scrum', title: 'Posts, Corner, or Scrum?', icon: '🏉', blurb: "Penalty won — the captain's menu", Component: PostsCornerOrScrumGame, landscape: true },
  'help-or-stay': { id: 'cc-help-or-stay', title: 'Help or Stay?', icon: '🏀', blurb: "Tag the roller or guard the corner", Component: HelpOrStayGame, landscape: true },
  'approach-or-stay': { id: 'cc-approach-or-stay', title: 'Approach or Stay?', icon: '🎾', blurb: 'Short ball — invitation or trap?', Component: ApproachOrStayGame, landscape: true },
  'go-or-lay': { id: 'cc-go-or-lay', title: 'Go or Lay?', icon: '⛳', blurb: 'Par-5 second shot — closer is better', Component: GoOrLayGame, landscape: true },
  'sucker-pin': { id: 'cc-sucker-pin', title: 'Sucker Pin', icon: '🚩', blurb: "You don't aim a shot — you aim an oval", Component: SuckerPinGame, landscape: true },
  'review-or-save': { id: 'cc-review-or-save', title: 'Review or Save?', icon: '🏏', blurb: 'DRS: challenge the umpire, or bank it', Component: ReviewOrSaveGame, landscape: true },
  // — wave 2 —
  'rpo-give-or-pull': { id: 'cc-rpo-give-or-pull', title: 'Give or Pull?', icon: '🏈', blurb: 'RPO mesh — one defender is wrong either way', Component: RpoGiveOrPullGame, landscape: true },
  'motion-man-or-zone': { id: 'cc-motion-man-or-zone', title: 'Man or Zone?', icon: '🏃', blurb: 'Send him in motion — watch who follows', Component: MotionManOrZoneGame, landscape: true },
  'read-the-coverage': { id: 'cc-read-the-coverage', title: 'Read the Coverage', icon: '🛡️', blurb: 'Count the safeties — middle open or shut?', Component: ReadTheCoverageGame, landscape: true },
  'play-action-freeze': { id: 'cc-play-action-freeze', title: 'Play-Action Freeze', icon: '🧊', blurb: 'The fake moves the linebackers. Find the space it leaves', Component: PlayActionFreezeGame, landscape: true },
  'infield-in-or-back': { id: 'cc-infield-in-or-back', title: 'Infield In or Back?', icon: '🧤', blurb: "Cut the run, or take the outs — not both", Component: InfieldInOrBackGame, landscape: true },
  'tag-up': { id: 'cc-tag-up', title: 'Tag and Go', icon: '⏱️', blurb: 'The first touch is the starting gun', Component: TagUpGame, landscape: true },
  'switch-the-play': { id: 'cc-switch-the-play', title: 'Switch the Play', icon: '🔄', blurb: "They all slid over — where ISN'T the defense?", Component: SwitchThePlayGame, landscape: true },
  'serve-target': { id: 'cc-serve-target', title: 'Serve Target', icon: '🎾', blurb: 'Read his feet — serve the door he left open', Component: ServeTargetGame, landscape: true },
  'the-pinch': { id: 'cc-the-pinch', title: 'The Pinch', icon: '⛳', blurb: 'Safety is a yardage, not a club', Component: ThePinchGame, landscape: true },
  'set-the-trap': { id: 'cc-set-the-trap', title: 'Set the Trap', icon: '🏏', blurb: 'Move a man onto the evidence', Component: SetTheTrapGame, landscape: true },
  'numbers-out-wide': { id: 'cc-numbers-out-wide', title: 'Numbers Out Wide', icon: '🏉', blurb: 'Count shirts, then beat the slide', Component: NumbersOutWideGame, landscape: true },
  'draw-and-pass': { id: 'cc-draw-and-pass', title: 'Draw and Pass', icon: '🤾', blurb: 'Two on one — time the release', Component: DrawAndPassGame, landscape: true },
  'how-many-in': { id: 'cc-how-many-in', title: 'How Many In?', icon: '💥', blurb: 'The ruck is a market — spend wisely', Component: HowManyInGame, landscape: true },
  'wheres-the-line': { id: 'cc-wheres-the-line', title: "Where's the Line?", icon: '📏', blurb: 'Drag the offside fence, lock it in', Component: WheresTheLineGame, landscape: true },
  'pick-your-poison': { id: 'cc-pick-your-poison', title: 'Pick Your Poison', icon: '🏀', blurb: 'Drop, switch or blitz — every coverage sends a bill', Component: PickYourPoisonGame, landscape: true },
  'two-for-one': { id: 'cc-two-for-one', title: 'Two-for-One', icon: '⏱️', blurb: "Shoot early and the ball comes back", Component: TwoForOneGame, landscape: true },
  'foul-up-three': { id: 'cc-foul-up-three', title: 'Foul Up Three?', icon: '🚨', blurb: 'Two free throws can never tie you', Component: FoulUpThreeGame, landscape: true },
  'attack-the-closeout': { id: 'cc-attack-the-closeout', title: 'Attack the Closeout', icon: '🏀', blurb: 'He is running too fast to stop', Component: AttackTheCloseoutGame, landscape: true },
  'serve-plus-one': { id: 'cc-serve-plus-one', title: 'Serve +1', icon: '🎾', blurb: 'Read his recovery trail, not the ball', Component: ServePlusOneGame, landscape: true },
  'pass-or-lob': { id: 'cc-pass-or-lob', title: 'Pass or Lob?', icon: '🎾', blurb: 'His distance picks the shot; his lean picks the lane', Component: PassOrLobGame, landscape: true },
  'escape-or-hero': { id: 'cc-escape-or-hero', title: 'Escape or Hero?', icon: '🌲', blurb: 'Gap width vs shot width — the 9-of-10 rule', Component: EscapeOrHeroGame, landscape: true },
  'pace-the-chase': { id: 'cc-pace-the-chase', title: 'Pace the Chase', icon: '🏏', blurb: 'Balls or wickets — which one is scarce?', Component: PaceTheChaseGame, landscape: true },
  'bowl-or-change': { id: 'cc-bowl-or-change', title: 'Bowl or Change?', icon: '🏏', blurb: 'Figures are the past; geometry is the next over', Component: BowlOrChangeGame, landscape: true },
  // — 2026-09 rugby wave —
  'jam-or-drift': { id: 'cc-jam-or-drift', title: 'Jam or Drift?', icon: '🏉', blurb: 'Two on one — trade grass for time', Component: JamOrDriftGame, landscape: true },
  'commit-or-fan': { id: 'cc-commit-or-fan', title: 'Commit or Fan?', icon: '💥', blurb: 'The steal is a race — count the metres', Component: CommitOrFanGame, landscape: true },
  'exit-strategy': { id: 'cc-exit-strategy', title: 'Exit Strategy', icon: '🥾', blurb: "Pinned in your 22 — the 9's three doors", Component: ExitStrategyGame, landscape: true },
  'one-more-phase': { id: 'cc-one-more-phase', title: 'One More Phase?', icon: '🎯', blurb: 'Fix their 13, then cash the edge', Component: OneMorePhaseGame, landscape: true },
  'hold-short-side': { id: 'cc-hold-short-side', title: 'Hold the Short Side?', icon: '🚧', blurb: 'Why the quiet strip needs a guard', Component: HoldShortSideGame, landscape: true },
} as const;

// Explorer pieces — browse-only, portrait, no scoring. Keyed by piece id; anything listed here
// bypasses PIECE_GAME/GameHost entirely (see the mount below). Deliberately a separate table from
// PIECE_GAME rather than a flag on it, because the two have genuinely different shapes: a game takes
// AcademyGameProps and owns a verdict, an explorer takes nothing and owns a scroll view.
type ExplorerPieceId = 'formations' | 'coach-speak' | 'stat-geek';
// Component takes ONE optional prop so Stat Geek can open pre-filtered to the tile you came from.
// Formations and Coach Speak ignore it — a prop-less component is still assignable here.
const EXPLORER_PIECE: Record<ExplorerPieceId, { title: string; Component: React.ComponentType<{ initialSport?: StatGeekSport }> }> = {
  'formations':   { title: 'Formations', Component: FormationBrowser },
  'coach-speak':  { title: 'Coach Speak', Component: CoachSpeakBrowser },
  'stat-geek':    { title: 'Stat Geek', Component: StatGeekBrowser },
};
// A type predicate, not an `in` check inline: this is what lets TS narrow activePiece to the
// GAME-backed ids after the explorer branch returns, so PIECE_GAME[...] stays fully typed and a
// piece added to neither table is still a compile error rather than an undefined at runtime.
const isExplorerPiece = (id: CCPieceId): id is ExplorerPieceId => id in EXPLORER_PIECE;

// The one title for a piece: read from the table that mounts it, so the tile, the explorer bar and
// GameHost can never drift apart (1.12 typed every icon and title twice, in two tables).
const pieceTitle = (id: CCPieceId): string =>
  isExplorerPiece(id) ? EXPLORER_PIECE[id].title : PIECE_GAME[id].title;

// 2.0 tile icons. Rule 5 of docs/DESIGN-2.0.md: no emoji as icons in new UI, so the landing tiles
// and the explorer bar draw an Ionicons glyph, the same set the tab bar and the Live tab use. Sport
// balls are left out on purpose (sport icons belong to SportIcon); each glyph names the idea of the
// piece instead. The emoji in PIECE_GAME stay: GameHost (Academy's frame) still reads them.
const PIECE_ICON: Record<CCPieceId, keyof typeof Ionicons.glyphMap> = {
  'make-the-call': 'clipboard-outline',
  'formations': 'grid-outline',
  'coach-speak': 'chatbubbles-outline',
  'stat-geek': 'stats-chart-outline',
  'read-the-play': 'eye-outline',
  'box-count': 'apps-outline',
  'onside-or-off': 'flag-outline',
  'wheres-the-play': 'locate-outline',
  'find-the-open-man': 'navigate-outline',
  'fourth-down-call': 'git-branch-outline',
  'count-leverage': 'speedometer-outline',
  'steal-or-stay': 'walk-outline',
  'press-trigger': 'contract-outline',
  'counter-or-keep': 'flash-outline',
  'posts-corner-or-scrum': 'trail-sign-outline',
  'help-or-stay': 'hand-left-outline',
  'approach-or-stay': 'arrow-up-circle-outline',
  'go-or-lay': 'trending-up-outline',
  'sucker-pin': 'pin-outline',
  'review-or-save': 'tv-outline',
  'rpo-give-or-pull': 'git-compare-outline',
  'motion-man-or-zone': 'swap-horizontal-outline',
  'read-the-coverage': 'shield-outline',
  'play-action-freeze': 'snow-outline',
  'infield-in-or-back': 'resize-outline',
  'tag-up': 'stopwatch-outline',
  'switch-the-play': 'repeat-outline',
  'serve-target': 'radio-button-on-outline',
  'the-pinch': 'options-outline',
  'set-the-trap': 'magnet-outline',
  'numbers-out-wide': 'people-outline',
  'draw-and-pass': 'git-merge-outline',
  'how-many-in': 'layers-outline',
  'wheres-the-line': 'reorder-two-outline',
  'pick-your-poison': 'flask-outline',
  'two-for-one': 'timer-outline',
  'foul-up-three': 'warning-outline',
  'attack-the-closeout': 'enter-outline',
  'serve-plus-one': 'add-circle-outline',
  'pass-or-lob': 'arrow-redo-outline',
  'escape-or-hero': 'leaf-outline',
  'pace-the-chase': 'analytics-outline',
  'bowl-or-change': 'refresh-outline',
  'jam-or-drift': 'shuffle-outline',
  'commit-or-fan': 'expand-outline',
  'exit-strategy': 'exit-outline',
  'one-more-phase': 'play-forward-outline',
  'hold-short-side': 'lock-closed-outline',
};

export default function CoachesCornerScreen() {
  const { level, language } = useAppState();
  const S = UI_STRINGS[language];
  const { theme } = useTheme();
  const tabSpace = useTabBarSpace(); // room for the floating 2.0 tab bar
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const ccSports = coachesCornerSports(level);          // ALL candidates, each tagged enabled (≥ soccer always enabled)
  const [selectedSport, setSelectedSport] = useState<Sport>(ccSports.find(s => s.enabled)?.key ?? 'soccer');
  const [activePiece, setActivePiece] = useState<CCPieceId | null>(null);
  const openPiece = (p: CCPieceId) => { trackFeature(`cc.${p}`); setActivePiece(p); };
  const navigation = useNavigation<BottomTabNavigationProp<any>>();
  const activePieceRef = useRef(activePiece); useEffect(() => { activePieceRef.current = activePiece; }, [activePiece]); // read by the rating ask after its wait

  // Tap the active Coach's Corner tab while inside a piece → pop back to the landing screen (standard
  // "tap active tab = go to root"). No-op when already on the landing (state null), so a normal tab tap
  // behaves normally and switching to a DIFFERENT tab is untouched.
  useEffect(() => {
    const unsub = navigation.addListener('tabPress', (e) => {
      if (activePiece !== null) {
        e.preventDefault();
        setActivePiece(null);
      }
    });
    return unsub;
  }, [navigation, activePiece]);

  // Android back inside a piece returns to the Coach's Corner landing page (only while this tab is
  // on screen), the same rule the Live tab's Game view uses. Without it, back left the tab.
  const isFocused = useIsFocused();
  useEffect(() => {
    if (activePiece === null || !isFocused) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      const wasGame = !isExplorerPiece(activePiece);
      setActivePiece(null);
      // Leaving a game this way asks for a rating under the same rule as the on-screen back button.
      if (wasGame) askForReviewIfHappy(() => navigation.isFocused() && activePieceRef.current === null);
      return true;
    });
    return () => sub.remove();
  }, [activePiece, isFocused]);

  // (The bottom-tab-bar hide for full-screen landscape pieces now lives in GameHost, tied to the same
  // `game.landscape` flag as the orientation lock — so every landscape piece inherits it centrally.)

  // Guard: if a level change (made inside a piece) dropped the selected sport from the content list,
  // fall back to the first available — keeps the strip highlight + pieces consistent without an effect.
  // Only treat selectedSport as active if it's present AND enabled; otherwise fall back to the first
  // enabled sport — so a DISABLED (greyed) sport can never become active and open an empty pieces area.
  const activeSport: Sport = ccSports.some(s => s.key === selectedSport && s.enabled)
    ? selectedSport
    : (ccSports.find(s => s.enabled)?.key ?? 'soccer');
  const activeEntry = ccSports.find(s => s.key === activeSport);
  const pieces = piecesForSport(activeSport, level);


  // ── Full-screen piece view (mirrors AcademyScreen's activeGame early-return) ──
  if (activePiece) {
    // Explorers mount here rather than through GameHost: they're portrait, scrolling, and have no
    // call to make, so they need none of GameHost's orientation lock, tab-bar hide or verdict
    // plumbing, just a back bar. They sit inside the same error card wrapper GameHost gives the
    // game pieces, so a crash in one shows the error card instead of taking the tab down.
    if (isExplorerPiece(activePiece)) {
      const explorer = EXPLORER_PIECE[activePiece];
      const Explorer = explorer.Component;
      return (
        <Animated.View key={`cc-${activePiece}`} style={styles.root} entering={SlideInRight.duration(220)}>
          <SafeAreaView style={styles.safe} edges={['top']}>
            <StatusBar barStyle={theme.statusBar} />
            <View style={styles.topBar}>
              <TouchableOpacity
                onPress={() => setActivePiece(null)}
                style={[styles.backBtn, { backgroundColor: theme.surface, borderColor: theme.borderStrong }]}
                hitSlop={10}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel="Back to Coach's Corner">
                <Ionicons name="chevron-back" size={20} color={theme.textPrimary} />
                <T variant="small" weight="bold" tone="primary" numberOfLines={1}>Coach's Corner</T>
              </TouchableOpacity>
              <View style={styles.topTitle} accessible accessibilityRole="header" accessibilityLabel={explorer.title}>
                <Ionicons name={PIECE_ICON[activePiece]} size={18} color={theme.accentText} />
                <T variant="head" numberOfLines={1} style={{ fontSize: 22, lineHeight: 24, flexShrink: 1 }}>{explorer.title}</T>
              </View>
            </View>
            <GameErrorBoundary title={explorer.title}>
              <Explorer initialSport={SPORT_KEY_TO_STAT_SPORT[activeSport]} />
            </GameErrorBoundary>
            {/* Explorers scroll inside their own view: end it above the floating tab bar. */}
            <View style={{ height: tabSpace }} pointerEvents="none" />
          </SafeAreaView>
        </Animated.View>
      );
    }
    const game = PIECE_GAME[activePiece];
    return (
      <Animated.View key={`cc-${activePiece}`} style={styles.root} entering={SlideInRight.duration(220)}>
        <GameHost
          game={game as any}
          sportKeys={[activeSport]}
          categoryEmoji={activeEntry?.emoji}
          backLabel="Coach's Corner"
          onBack={() => { setActivePiece(null); askForReviewIfHappy(() => navigation.isFocused() && activePieceRef.current === null); }}
        />
      </Animated.View>
    );
  }

  // ── Main view: header → sport strip → rank → Today's Call → pieces → strategy tip ──
  const selectedLabel = activeEntry?.label ?? '';
  return (
    <Animated.View style={styles.root} entering={FadeIn.duration(200)}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <StatusBar barStyle={theme.statusBar} />
        <ScreenHeader section="Coach's Corner" tagline="The why behind every play." />
        <SportStrip
          items={ccSports.map(s => ({ key: s.key, emoji: s.emoji, label: s.label, disabled: !s.enabled }))}
          selectedKey={activeSport}
          onSelect={(key) => setSelectedSport(key as Sport)}
        />
        {/* Hint: when a sport is greyed out (no pieces at this level), name it + point to where it's
            available. No sport greys out with today's content, so this does not show at present. */}
        {ccSports.some(s => !s.enabled) && (
          <T variant="small" tone="muted" style={styles.ccLevelHint}>
            {`${ccSports.filter(s => !s.enabled).map(s => s.label).join(' & ')} ${S.ccMoreAtLevels}`}
          </T>
        )}
        <ScrollView style={styles.scroll} contentContainerStyle={[styles.scrollContent, { paddingBottom: 48 + tabSpace }]}>
          {/* Identity/progress: the shared rank card (global points total). */}
          <RankCard kicker="YOUR RANK" />

          {/* Today's hook: a featured card that opens Make the Call. Only when the selected sport has
              it at this level. Marker yellow: the one moment this screen wants the eye on. */}
          {pieces.includes('make-the-call') && (
            <Card
              hero
              padding={18}
              onPress={() => openPiece('make-the-call')}
              accessibilityLabel="Featured. Today's Call. One scenario, make the right call."
              style={{ borderColor: theme.marker }}>
              <T variant="eyebrow" tone="marker" style={{ marginBottom: 12 }}>Featured</T>
              <View style={styles.heroRow}>
                <IconBadge name="clipboard-outline" size={24} tone="marker" />
                <View style={{ flex: 1 }}>
                  <T variant="head" style={{ fontSize: 28, lineHeight: 29 }}>Today's Call</T>
                  <T variant="small" tone="secondary" style={{ marginTop: 3 }}>One scenario, make the right call</T>
                </View>
                <View style={[styles.playBtn, { backgroundColor: theme.accent }]}>
                  <Ionicons name="play" size={20} color={theme.onAccent} style={{ marginLeft: 3 }} />
                </View>
              </View>
            </Card>
          )}

          {/* The full menu: the pieces for this sport. */}
          <View>
            <T variant="head" style={{ marginBottom: 12 }}>
              {`${selectedLabel} · ${pieces.length} ${pieces.length === 1 ? 'way' : 'ways'} to learn`}
            </T>
            <View style={styles.pieceGrid}>
              {pieces.map(p => (
                <Card
                  key={p}
                  padding={14}
                  onPress={() => openPiece(p)}
                  accessibilityLabel={pieceTitle(p)}
                  style={styles.pieceTile}>
                  <IconBadge name={PIECE_ICON[p]} size={22} />
                  <T variant="small" weight="bold" tone="primary" numberOfLines={2} style={{ textAlign: 'center' }}>
                    {pieceTitle(p)}
                  </T>
                </Card>
              ))}
            </View>
          </View>

          {/* A teaching nugget: the strategy tip for the selected sport. */}
          <StrategyTipCard sport={activeSport} />
        </ScrollView>
      </SafeAreaView>
    </Animated.View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: t.background },
  safe: { flex: 1, backgroundColor: t.background },
  // Explorer back bar: the same back pill as the Live tab's Game view (components/live2/GameTopBar).
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: SPACE.gutter, paddingVertical: 10 },
  backBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 2, paddingLeft: 6, paddingRight: 12, height: 38,
    borderRadius: RADIUS.pill, borderWidth: 1, borderColor: 'transparent', maxWidth: 150,
  },
  topTitle: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: SPACE.gutter, paddingTop: 12, gap: SPACE.block },
  ccLevelHint: { textAlign: 'center', marginTop: 8, marginHorizontal: SPACE.gutter },
  pieceGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  pieceTile: { width: '47%', flexGrow: 1, minHeight: 112, alignItems: 'center', justifyContent: 'center', gap: 10 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  playBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
