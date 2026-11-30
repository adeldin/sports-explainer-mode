import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, StatusBar, RefreshControl, Animated, Alert, Image, TextInput, KeyboardAvoidingView, Keyboard, Platform, BackHandler,
} from 'react-native';
import { useIsFocused, useNavigation, type ParamListBase } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';

// Components
import EmptyState from '../components/EmptyState';
import { isSoccer } from '../lib/leagueGroups';
import { CFB_CONFERENCE_OPTIONS, CBB_CONFERENCE_OPTIONS } from '../lib/collegeConferences';
import FilterBar from '../components/FilterSheet';
import NextGameFinder from '../components/NextGameFinder';
import { fetchNextGolfEvent, NextGolfEvent } from '../lib/golfNext';
import { fetchGolfSeason, fetchGolfEventBoard, fetchGolfEventDetails, GolfEvent } from '../lib/golfSchedule';
import ShareCard from '../components/ShareCard';
import PastPlays from '../components/PastPlays';
import ScoringPlays from '../components/ScoringPlays';
import { SCORING_PLAYS_SPORTS } from '../lib/scoringPlays';
import WatchNextCard from '../components/WatchNextCard';
import PlayCard from '../components/PlayCard';
import AnswerCard, { QAItem } from '../components/live2/AnswerCard';
import RecapCard from '../components/RecapCard';
import MatchTimeline from '../components/MatchTimeline';
import CoachCard from '../components/CoachCard';
import VisionModal from '../components/VisionModal';
import SportStrip from '../components/SportStrip';
import UpdateBanner from '../components/UpdateBanner';
import DateStrip from '../components/DateStrip';
import TuneInCard, { fmtLocalShort } from '../components/TuneInCard';
import WatchOn from '../components/WatchOn';
import LockedSection from '../components/LockedSection';
import GolfLeaderboard from '../components/GolfLeaderboard';
import TennisLiveCard from '../components/TennisLiveCard';
import { RecapResponse, hasRecapContent } from '../lib/recap';
import { derivePlayKey } from '../lib/playKey';
import { useCaps, presentPaywall } from '../lib/entitlement';

// Libs
import { fetchExplanation, askQuestion, fetchRecap, fetchLeaderboard, fetchFeedback, fetchTennisLive, fetchTennisMatch, Sport, Level, Language, ExplanationResponse, Leaderboard, TennisLiveMatch } from '../lib/api';
import { useTheme, Theme } from '../lib/theme';
import { useTabBarSpace } from '../components/ui2/GlassTabBar';
import { faqsFor, seasonalAnswer } from '../lib/faqs';
import { UI_STRINGS } from '../lib/strings';
import { Game, SPORT_CONFIG, fetchScoreboard, fetchRugbyBoard, RUGBY_LEAGUES, fetchSoccerBoard, SOCCER_LEAGUES, discoverGameDays, toLocalDayString, fromLocalDayString } from '../lib/scoreboard';
import { WatchCandidate, gatherWatchCandidates, selectWatchNext, parentSport } from '../lib/watchNext';
import { SPORTS, isOffSeason, SPORT_FULL_NAME, mergeVisibleOrder, orderSports } from '../lib/sports';
import { useAppState } from '../lib/appState';
import { trackFeature } from '../lib/usage';
import { favKey, parseFavKey, isFavTeam, isFavGame, toggledFavorites } from '../lib/favorites';
// 2.0 Today and Game views (docs/DESIGN-2.0.md, "2b. Regroup LiveScreen"). Presentational parts
// only: every bit of state, fetching, refresh and free-limit logic stays in this screen.
import { derivePlayHeadline, firstSentence } from '../lib/playHeadline';
import { fetchGameSummary, GAME_SUMMARY_SPORTS, headerFromGame, swingLabel, flowConfig, posterCenterLabel, inningLabel, type GameSummary } from '../lib/gameSummary';
import { T, Card, Segments, LevelPills, Cta, TextLink, LineCounter, useSeeMore, LiveDot, ScreenHeader, SPACE, FONT } from '../components/ui2';
import { ScorePoster, GameFlow, NumbersPanel, PlayersPanel } from '../components/live2';
import TodayHero from '../components/live2/TodayHero';
import ScoreRows from '../components/live2/ScoreRows';
import GameTopBar from '../components/live2/GameTopBar';

type LiveView = 'today' | 'game';
type GameSeg = 'story' | 'numbers' | 'players';

// SPORTS now lives in ./lib/sports (shared with the onboarding picker).

// Per-sport localized display-name key (acronyms like MLB/NBA aren't here — they
// fall back to s.label in render). Keyed by Sport for the tab + picker labels.
const SPORT_NAME_KEY: Partial<Record<Sport, keyof (typeof UI_STRINGS)['en']>> = {
  soccer: 'spSoccer', worldcup: 'spWorldCup', rugby: 'spRugby',
  wnba: 'spWnba', epl: 'spPremierLeague', laliga: 'spLaLiga', mlr: 'spMlr',
};

// (follow-up chips are built per-language in render — see `followUps`)

// SPORT_CONFIG + the Game type + the scoreboard→Game[] fetch now live in
// lib/scoreboard.ts (extracted so Watch Next can reuse the same fetcher).

// Shared state now comes from AppStateProvider via useAppState(). `initialSport`
// (the onboarding pick) seeds the Live tab's local selection once on mount.
// `navigation` is the bottom-tab navigation (the Academy CTA jumps to the Academy
// tab, optionally passing the current sport so it opens the matching category).
interface LiveScreenProps {
  initialSport: Sport;
  navigation: { navigate: (name: string, params?: { sport?: Sport }) => void };
}

const GOLF_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function LiveScreen({ initialSport, navigation }: LiveScreenProps) {
  // --- Shared state (owned by AppStateProvider) ---
  const { language, level, setLevel, autoRefresh, favorites, setFavorites, orderedSports, sportVisibility, setOrderedSports } = useAppState();

  // --- 2.0: which of the two views of this screen is showing (not a navigator) ---
  const [view, setView] = useState<LiveView>('today');
  const [gameSeg, setGameSeg] = useState<GameSeg>('story');
  // The ESPN summary for the selected game (football, basketball, hockey, baseball and soccer,
  // GAME_SUMMARY_SPORTS). Read once
  // when a game is selected and again on the existing 60s refresh tick while it is live.
  const [summary, setSummary] = useState<GameSummary | null>(null);
  const summaryReqRef = useRef(0);
  const summaryRefreshRef = useRef<() => void>(() => {}); // the live re-read, called by the 60s tick
  const [gameViewId, setGameViewId] = useState<string | null>(null); // the game the Game view was opened on
  const flowTrackedRef = useRef<Set<string>>(new Set()); // game.flow.scrub: once per game per session
  const scrollRef = useRef<ScrollView>(null);
  const contentRef = useRef<View>(null);
  const askSectionRef = useRef<View>(null);
  const todayScrollY = useRef(0);
  // Where the page is scrolled to and how tall the visible page is, in either view: used to bring a
  // new answer into sight (revealAnswer).
  const scrollY = useRef(0);
  const viewportH = useRef(0);
  const answerRefs = useRef(new Map<number, View>());
  const isFocused = useIsFocused();
  const tabNav = useNavigation<BottomTabNavigationProp<ParamListBase>>();

  // --- State (Live-local) ---
  const [sport, setSport] = useState<Sport>(initialSport);
  const [learnContext, setLearnContext] = useState<string | null>(null); // tennis/golf tournament info
  const [leaderboard, setLeaderboard] = useState<Leaderboard | null>(null); // golf live leaderboard (liveFormat sports)
  const [nextGolf, setNextGolf] = useState<NextGolfEvent | null>(null);      // "Up Next" under a FINAL board
  // Golf tournament navigation. `golfEventId` null = whatever the live/most-recent board is (the
  // old, only behaviour); non-null = the user picked a specific tournament to look at.
  const [golfSeason, setGolfSeason] = useState<GolfEvent[]>([]);
  const [golfEventId, setGolfEventId] = useState<string | null>(null);
  const [pickedGolfBoard, setPickedGolfBoard] = useState<Leaderboard | null>(null);
  const [pickedGolfPreview, setPickedGolfPreview] = useState<NextGolfEvent | null>(null);
  const [tennisMatches, setTennisMatches] = useState<TennisLiveMatch[]>([]); // ESPN live singles list (liveFormat:'tennis')
  const [tennisSel, setTennisSel] = useState<string | null>(null);           // selected match espnId (null → first live)
  const [tennisEvent, setTennisEvent] = useState<string>('all');             // tournament filter ('all' | event name)
  const [tennisDetail, setTennisDetail] = useState<TennisLiveMatch | null>(null); // selected match enriched w/ RapidAPI live overlay
  const [tennisRead, setTennisRead] = useState<ExplanationResponse | null>(null); // Gate-3 situational explanation
  const [tennisFilter, setTennisFilter] = useState<'all' | 'mens' | 'womens'>('all'); // category filter (All/Men's/Women's)
  const [rugbyLeague, setRugbyLeague] = useState<string>('all'); // merged Rugby tile league filter ('all' | game.sport)
  const [soccerLeague, setSoccerLeague] = useState<string>('all'); // merged Soccer tile league filter ('all' | game.sport)
  const [collegeConf, setCollegeConf] = useState<string>('all');  // college conference filter ('all' | ESPN conference id)
  const [finderOpen, setFinderOpen] = useState(false);             // Next Game Finder modal
  const [onlyMyTeams, setOnlyMyTeams] = useState(false);           // cross-sport board filter
  const [gamesFetched, setGamesFetched] = useState(false); // true once a live-sport fetch completes

  const [result, setResult] = useState<ExplanationResponse | null>(null);
  // One-tap feedback flag — PLAY-KEYED here (NOT a useState inside PlayCard, whose remount key is
  // game-level and would keep the lightbulb lit on the next play). Reset alongside setAnswers([]) when
  // a genuinely new play arrives, so the lightbulb re-arms per play.
  const [feedbackGiven, setFeedbackGiven] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [games, setGames] = useState<Game[]>([]);
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  // Date strip: the day whose games are shown. null = today (default / live). The strip sets it;
  // threaded into fetchGames → fetchScoreboard so a chosen day refetches that day's slate.
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  // The current sport's event-model game-days (dashed YYYY-MM-DD) for the strip. Recomputed per
  // sport (MLB's game-days ≠ World Cup's). Empty for learn-mode/core sports → the strip hides.
  const [gameDays, setGameDays] = useState<string[]>([]);
  // Live Q&A (Phase 2): an ordered list, not a single slot — chip taps + free-text asks
  // each append an item that renders as a layer in the PlayCard (live/final), or inline
  // under the ask box (learn-mode, where there's no card). Per-item loading/error status.
  const [answers, setAnswers] = useState<QAItem[]>([]);
  const [askText, setAskText] = useState('');
  // Free-tier caps. capBlocked surfaces a graceful, brand-matched "keep going" state when a
  // cap is hit (NOT an error wall); the RC drop-in paywall is one tap away from there.
  const caps = useCaps();
  const [explainBlocked, setExplainBlocked] = useState(false);
  const [qaBlocked, setQaBlocked] = useState(false);
  // Post-Game Recap (premium #1) — fetched for FINAL games, replaces the PlayCard.
  const [recap, setRecap] = useState<RecapResponse | null>(null);
  const [recapLoading, setRecapLoading] = useState(false);
  const recapReqRef = useRef(0);
  // Vision "analyze the screen" (premium #2) — full-screen capture modal (locked preview for free).
  const [visionOpen, setVisionOpen] = useState(false);
  const anyLoading = answers.some(a => a.status === 'loading');
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  // Share: snapshot of the data to render into the off-screen capture card. Non-null
  // only during a capture, so the ShareCard is mounted on demand (never permanently).
  const [shareData, setShareData] = useState<{
    gameContext: string; rawPlay: string; simple: string; whyItMatters?: string; sport: string;
  } | null>(null);

  // --- FAQ (per-sport common questions) ---
  const [faqSectionOpen, setFaqSectionOpen] = useState(false); // collapsed by default
  const [activeFaq, setActiveFaq] = useState<string | null>(null);
  const [faqLoading, setFaqLoading] = useState(false);
  const [faqAnswers, setFaqAnswers] = useState<Record<string, string>>({});
  const [faqExpanded, setFaqExpanded] = useState(false);

  // Glossary tap-to-define now lives inside PlayCard (which owns its open-term state).

  // --- Watch Next (end-of-game recommendation) ---
  const [watchNext, setWatchNext] = useState<WatchCandidate | null>(null);

  // --- Theme + i18n ---
  const { theme } = useTheme();
  const tabSpace = useTabBarSpace(); // room for the floating 2.0 tab bar
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];
  // The four follow-up chips. 2.0 draws each mark with Ionicons (the old chips led with emoji);
  // the words sent as the question are the chip's own label.
  const followUps: { q: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { q: S.fuWhy, icon: 'help-circle-outline' },
    { q: S.fuRule, icon: 'book-outline' },
    { q: S.fuNew, icon: 'happy-outline' },
    { q: S.fuNext, icon: 'eye-outline' },
  ];
  // Learn Mode = explicit Learn sport (tennis/golf/cricket) OR a Live sport with no games.
  // Both show the educational state (no PLAY card; ask box + FAQ).
  //
  // `offSeason` is a CALENDAR guess and is deliberately NOT part of learnMode any more. It used to
  // be, and that made the month table authoritative over the live feed: NFL's window was Sep–Feb, so
  // an August preseason game that ESPN was actively serving could not appear at any tier of the UI.
  // The feed already answers this question exactly — no games means no games — so emptiness is now
  // derived from the fetch, and the calendar only picks the wording (see EmptyState).
  const offSeason = isOffSeason(sport);
  // Learn/Academy state: explicit Learn sport, OR a real fetch came back empty (covers both a
  // season that ended mid-window and a genuine off-season — they look identical to the fetcher).
  const learnMode = SPORT_CONFIG[sport]?.learnMode === true || (gamesFetched && games.length === 0);
  // Distinguish "season just ended" (in-window Live sport, fetched empty) from
  // off-season / explicit Learn sports — drives the EmptyState message.
  const seasonEnded = gamesFetched && games.length === 0 && !offSeason && SPORT_CONFIG[sport]?.learnMode !== true;
  // Live content in a non-game-based format (tennis matches / a live golf board). Used to suppress the
  // cross-sport WatchNext recommendation: those sports have empty `games`, so the games-only emptiness
  // check would wrongly flag them as "nothing live" and recommend another sport.
  const hasAltLiveContent =
    (SPORT_CONFIG[sport]?.liveFormat === 'tennis' && tennisMatches.length > 0) ||
    (SPORT_CONFIG[sport]?.liveFormat === 'leaderboard' && !!leaderboard?.isLive);
  // The selected game + its ESPN state. We only explain LIVE ('in') or FINAL ('post')
  // games — a scheduled ('pre') game has no play yet, so no explanation fetch and no
  // PlayCard (just the "hasn't started" state below). `state` is undefined until the
  // game is in `games`.
  // Merged Rugby tile league filter: 'all' → the full merged board; a league key → just that league's
  // games (each keeps its own .sport). No-op (returns raw `games`) for every non-rugby sport.
  const displayGames = useMemo(() => {
    let out = games;
    const sameDay = (list: Game[]) => {
      if (!selectedDate) return list;
      const day = toLocalDayString(selectedDate);
      return list.filter(g => g.startTime && toLocalDayString(new Date(g.startTime)) === day);
    };

    // Per-sport narrowing. These USED to early-return; they're branches now so the cross-sport
    // filter below can apply to every sport instead of only the last one.
    if (sport === 'cricket') {
      // Cricket: the fetch always returns the FULL board (rugby's client-filter model), so the date
      // filter lives HERE — `games` never shrinks, the date strip stays mounted, and an empty date
      // can't trip learnMode's empty-board clause (Gate 12 Bug 2). This is also the exact branch a
      // future cricket league filter (Gate 11 pills) slots into, mirroring rugbyLeague below.
      out = sameDay(out);
    } else if (sport === 'soccer') {
      // Merged Soccer tile: full-board client-filter model (same as cricket). The league chips
      // narrow leagues, sameDay narrows to a tapped strip day — the board itself never shrinks,
      // which is what keeps the date strip complete while you hop between days.
      if (soccerLeague !== 'all') out = out.filter(g => g.sport === soccerLeague);
      out = sameDay(out);
    } else if (sport === 'nationscup') {
      if (rugbyLeague !== 'all') out = out.filter(g => g.sport === rugbyLeague);
      out = sameDay(out);
    } else if (sport === 'cfb' || sport === 'cbb') {
      // College narrows by CONFERENCE, not league — the tile is one league, but a September Saturday
      // is 68 games. Matching on EITHER side is deliberate: non-conference games are the marquee ones
      // (an SEC team hosting an out-of-conference opponent), and a home-only match would hide half of
      // them from the conference their fans actually follow.
      if (collegeConf !== 'all') {
        out = out.filter(g => g.homeConferenceId === collegeConf || g.awayConferenceId === collegeConf);
      }
      // Safe either way: ESPN returns a whole WEEK for the bare college-football board and a single
      // day for a dated one, so this is a no-op when the fetch already scoped the day.
      out = sameDay(out);
    }

    // Cross-sport: "Only my teams", driven by the favourites the user has already starred on game
    // cards. Guarded on favorites.length so an empty list can never blank the board — a filter that
    // silently hides everything reads as the app being broken.
    //
    // Favorites are scoped to their league (lib/favorites.ts), so "LA" in MLS no longer matches the
    // Lakers on a merged or cross-sport board.
    if (onlyMyTeams && favorites.length) {
      out = out.filter(g => isFavGame(favorites, g));
    }
    return out;
  }, [games, sport, rugbyLeague, soccerLeague, collegeConf, selectedDate, onlyMyTeams, favorites]);
  // Every team on the current board, for the filter sheet's search field. Keyed by the league-scoped
  // favorite key ("epl:LIV"), which is what `favorite_teams` stores and what the star toggle parses
  // back, so two leagues' "LA" stay two rows. Full display names are what people actually type, so those are the
  // searchable label: "notre" has to find the Fighting Irish, not require guessing "ND".
  const boardTeams = useMemo(() => {
    const seen = new Map<string, { key: string; label: string; logo?: string }>();
    for (const g of games) {
      for (const side of [
        { abbr: g.homeTeam, full: g.homeTeamFull, logo: g.homeLogo },
        { abbr: g.awayTeam, full: g.awayTeamFull, logo: g.awayLogo },
      ]) {
        if (!side.abbr) continue;
        const key = favKey(g.sport, side.abbr);
        if (seen.has(key)) continue;
        seen.set(key, { key, label: side.full || side.abbr, logo: side.logo });
      }
    }
    return [...seen.values()].sort((a, b) => a.label.localeCompare(b.label));
  }, [games]);

  // The season list, fetched once per visit to the Golf tab. Cheap (a handful of ranged calls) and
  // it never changes mid-session, so there's no refresh path.
  useEffect(() => {
    if (sport !== 'golf') { setGolfEventId(null); setPickedGolfBoard(null); setPickedGolfPreview(null); return; }
    let cancelled = false;
    (async () => {
      const season = await fetchGolfSeason();
      if (!cancelled) setGolfSeason(season);
    })();
    return () => { cancelled = true; };
  }, [sport]);

  // Load whichever tournament was picked. A finished or in-progress event yields a board; a future
  // one has no competitors yet, so it falls back to a details preview (course, location, purse) —
  // which is the honest answer to "what's the next one" rather than an empty leaderboard.
  useEffect(() => {
    if (sport !== 'golf' || !golfEventId) { setPickedGolfBoard(null); setPickedGolfPreview(null); return; }
    const ev = golfSeason.find(e => e.id === golfEventId);
    if (!ev) return;
    let cancelled = false;
    (async () => {
      const board = await fetchGolfEventBoard(ev);
      if (cancelled) return;
      setPickedGolfBoard(board);
      if (board) { setPickedGolfPreview(null); return; }
      const d = await fetchGolfEventDetails(ev.id);
      if (!cancelled) setPickedGolfPreview({ name: ev.name, startTime: ev.start, endTime: ev.end, ...d });
    })();
    return () => { cancelled = true; };
  }, [sport, golfEventId, golfSeason]);

  // Merged-tile league filter. Rugby and Soccer both fold several leagues under one tile, and the
  // chip row / empty-league message are identical for both — so the tile-specific bits (which
  // leagues, which state) are selected here and the render below stays generic. A third merged
  // tile only needs a branch here.
  //
  // `keysOf` is what let college reuse this wholesale. Soccer and Rugby discriminate on the game's
  // LEAGUE key; college discriminates on CONFERENCE, and a game belongs to two of them. Returning a
  // LIST of keys per game covers both cases, so the derivation, the empty-state and the fallback
  // effect below are shared rather than forked.
  const leagueFilterAll: {
    leagues: { sportKey: string; label: string; count?: number }[];
    value: string;
    set: (v: string) => void;
    keysOf: (g: Game) => string[];
  } | null = sport === 'nationscup'
    ? { leagues: RUGBY_LEAGUES, value: rugbyLeague, set: setRugbyLeague, keysOf: g => [g.sport] }
    : sport === 'soccer'
    ? { leagues: SOCCER_LEAGUES, value: soccerLeague, set: setSoccerLeague, keysOf: g => [g.sport] }
    : sport === 'cfb' || sport === 'cbb'
    ? { leagues: sport === 'cfb' ? CFB_CONFERENCE_OPTIONS : CBB_CONFERENCE_OPTIONS,
        value: collegeConf, set: setCollegeConf,
        keysOf: g => [g.homeConferenceId, g.awayConferenceId].filter((x): x is string => !!x) }
    : null;

  // Offer only the leagues that ACTUALLY HAVE GAMES on this board, plus All.
  //
  // The static list was both a dead end and a space problem: seven leagues plus All wrapped to
  // three rows of chrome above the scores, and tapping a quiet one (MLS in August) produced "No
  // MLS games right now" — a filter whose only outcome was an empty screen. Deriving the row from
  // the board makes an empty result unreachable AND collapses the row to a line or two on a normal
  // day. Below two leagues there is nothing to filter, so the row disappears entirely.
  const leagueFilter = useMemo(() => {
    if (!leagueFilterAll) return null;
    // Chips reflect the DAY being viewed, not the whole board — now that the board holds every
    // upcoming matchday, a whole-board chip row would offer leagues with nothing on the tapped
    // day, recreating the one-tap dead end this row just stopped being.
    const day = selectedDate ? toLocalDayString(selectedDate) : null;
    const dayGames = day
      ? games.filter(g => g.startTime && toLocalDayString(new Date(g.startTime)) === day)
      : games;
    const present = new Set(dayGames.flatMap(leagueFilterAll.keysOf));
    let leagues = leagueFilterAll.leagues.filter(l => present.has(l.sportKey));
    if (leagues.length < 2) return null;
    // COUNTS, and no cap. The chip row had to be truncated to ten because 22 wrapped conferences
    // buried the scores; a scrolling sheet has no height problem, so every option is offered again
    // and ordered by how much is actually behind it. The count is the useful signal a chip never
    // had room for — "SEC 13 games" tells you whether the tap is worth making.
    const count = new Map<string, number>();
    for (const g of dayGames) for (const k of leagueFilterAll.keysOf(g)) count.set(k, (count.get(k) ?? 0) + 1);
    leagues = [...leagues]
      .map(l => ({ ...l, count: count.get(l.sportKey) ?? 0 }))
      .sort((a, b) => b.count - a.count);
    return { ...leagueFilterAll, leagues };
  }, [leagueFilterAll?.value, leagueFilterAll?.leagues, games, sport, selectedDate]);

  // If the selected league drops off the board — switch days, or a slate finishes — fall back to
  // All rather than leaving a filter pinned to something that is no longer offered.
  useEffect(() => {
    if (!leagueFilterAll || leagueFilterAll.value === 'all') return;
    // Day-aware, matching the chip row: a league can have games on the BOARD but none on the
    // tapped DAY, and its chip is hidden for that day — leaving the selection pinned to it would
    // filter the day to empty with no visible chip to un-tap. Falling back to All keeps the
    // selection inside whatever the row is actually offering.
    const day = selectedDate ? toLocalDayString(selectedDate) : null;
    const pool = day
      ? games.filter(g => g.startTime && toLocalDayString(new Date(g.startTime)) === day)
      : games;
    if (!pool.some(g => leagueFilterAll.keysOf(g).includes(leagueFilterAll.value))) leagueFilterAll.set('all');
  }, [games, leagueFilterAll?.value, selectedDate]);
  const selectedGame = displayGames.find(g => g.id === selectedGameId);
  const selectedGameState = selectedGame?.state;
  // GAME-LEVEL sport: the SELECTED game's own league key (rugby/mlr/nationscup/…), so explain/recap/
  // coach/ask/feedback route by the tapped game — not the screen/tile sport. Falls back to the screen
  // sport when no game is selected. Today (pre-merge) selectedGame.sport === sport, so this is a no-op;
  // it installs the plumbing the merged Rugby board (B3) needs. Board/tile-level calls keep `sport`.
  const selectedSport = (selectedGame?.sport as Sport | undefined) ?? sport;
  // Date strip anchors: today (labeled "TODAY" + centered) and the active day (selectedDate, or
  // today when null). Kept as local day-strings so they match the strip cells + the fetch filter.
  const todayDay = toLocalDayString(new Date());
  const selectedDay = selectedDate ? toLocalDayString(selectedDate) : todayDay;
  // Category filter (All / Men's / Women's) + tournament filter, both preserving rank-sort order.
  const filteredMatches = useMemo(() => tennisMatches.filter(m =>
    (tennisFilter === 'all' ? true
      : tennisFilter === 'mens' ? m.category === "Men's Singles"
        : m.category === "Women's Singles")
    && (tennisEvent === 'all' || m.event === tennisEvent)
  ), [tennisMatches, tennisFilter, tennisEvent]);

  // The tournaments present in the current feed. Two ATP events genuinely run at once (National
  // Bank Open + Cincinnati Open, 2026-08-10) and the flat list gave no way to tell which match
  // belonged to which — the exact complaint this answers. One event (the common case) → no chips.
  const tennisEvents = useMemo(() => {
    const seen: string[] = [];
    for (const m of tennisMatches) if (m.event && !seen.includes(m.event)) seen.push(m.event);
    return seen;
  }, [tennisMatches]);

  // If the selected tournament vanishes from the feed (it ends between polls), fall back to All
  // rather than leaving the list pinned to a chip that no longer renders.
  useEffect(() => {
    if (tennisEvent !== 'all' && !tennisEvents.includes(tennisEvent)) setTennisEvent('all');
  }, [tennisEvents, tennisEvent]);
  // Live-tennis selection: explicit pick by espnId IF it's in the filtered set, else the first filtered
  // match (so switching filter never leaves a detail card for a now-hidden match). Drives TennisLiveCard
  // + the detail/explanation fetch. Null when the filtered set is empty.
  const selectedTennisMatch = filteredMatches.find(m => m.espnId === tennisSel) || filteredMatches[0] || null;
  // A LIVE game gets the play explanation (PlayCard); a FINAL game gets the Post-Game Recap
  // (RecapCard) instead — "what happened in this play" no longer fits a finished game.
  const isLive = selectedGameState === 'in';
  const isFinal = selectedGameState === 'post';
  // Sports shown in the tab bar: ordered, minus any hidden in My Sports (missing key = visible).
  const visibleSports = orderedSports.filter(s => sportVisibility[s.key] !== false);

  // --- Refs ---
  const autoRefreshRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const shareRef = useRef<ViewShot>(null);
  // Guards the onLayout-gated capture so it fires exactly once per share session.
  const captureInProgress = useRef(false);
  // Watch Next: the gameId we've already gathered a recommendation for (so a 60s
  // refresh of a final game doesn't re-gather), + a bumpable request token so a
  // superseded gather (user switched games/sports) writes nothing.
  // A game id chosen for a sport whose board hasn't loaded yet. Held across the switch so the
  // reconciler can tell "not loaded" from "filtered away". Cleared the moment it lands, or dropped
  // if the loaded board genuinely doesn't contain it.
  const pendingSelectRef = useRef<string | null>(null);
  const watchNextForGameRef = useRef<string | null>(null);
  const watchNextReqRef = useRef(0);
  // Live Q&A: monotonic id source (no Date.now()/random), + the play identity of the
  // currently-loaded explanation so a 60s refresh of the SAME play keeps answers while a
  // genuinely new play clears them ("fresh play, fresh card").
  const qaIdRef = useRef(0);
  const lastPlayKeyRef = useRef<string>('');

  // --- Animations ---
  const fadeIn = () => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  };

  // --- Logic Functions ---
  // `isCancelled` lets the calling effect discard this response if the user has since
  // switched sport/context (see the effects below). Defaults to never-cancelled so
  // non-effect callers (pull-to-refresh, auto-refresh) behave exactly as before.
  const fetchGames = useCallback(async (isCancelled: () => boolean = () => false) => {
    const cfg = SPORT_CONFIG[sport];
    // Learn Mode (explicit tennis/golf/cricket): no head-to-head games by definition, so
    // tennis/golf fetch the current tournament for the card instead; cricket has no card.
    //
    // Off-season Live sports used to be routed here too, which meant they never reached the
    // scoreboard fetch at all. They now take the normal games path and simply come back empty,
    // which re-enters learn mode through learnMode's empty-fetch clause — same destination when
    // there really is nothing on, but a live slate can now overrule the calendar.
    if (cfg.learnMode) {
      setGames([]);
      setSelectedGameId(null);
      setResult(null);
      setLearnContext(null);
      setLeaderboard(null);
      setTennisMatches([]);
      if (cfg.learnMode && cfg.espnSport && cfg.league) {
        try {
          const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${cfg.espnSport}/${cfg.league}/scoreboard`);
          const data = await res.json();
          if (isCancelled()) return; // superseded by a newer sport switch — don't commit
          const ev = data?.events?.[0];
          if (ev) {
            if (sport === 'golf') {
              const comp = ev.competitions?.[0];
              const sorted = (comp?.competitors || []).slice().sort((a: any, b: any) => (a.order ?? 999) - (b.order ?? 999));
              const leader = sorted[0];
              setLearnContext(leader?.athlete?.displayName ? `${ev.name} · ${leader.athlete.displayName} (${leader.score})` : ev.name);
            } else {
              setLearnContext(ev.status?.type?.shortDetail ? `${ev.name} · ${ev.status.type.shortDetail}` : ev.name);
            }
          }
        } catch { /* leave null → EmptyState shows "no tournaments this week" */ }
      }
      // liveFormat sports (golf): fetch the live leaderboard alongside the thin ESPN context. Best-
      // effort — fetchLeaderboard returns null on any failure / no live tournament, so the render
      // falls through to the existing ESPN tournament line (additive upgrade, never a regression).
      if (cfg.liveFormat === 'leaderboard') {
        const board = await fetchLeaderboard();
        if (isCancelled()) return;
        setLeaderboard(board);
        // A FINISHED board raises exactly one question — "when's the next one?" — so answer it.
        // Two cheap ESPN calls, only made in the final state; a live board never pays them.
        if (board && !board.isLive) {
          const nx = await fetchNextGolfEvent();
          if (isCancelled()) return;
          setNextGolf(nx);
        } else {
          setNextGolf(null);
        }
      }
      // liveFormat:'tennis' — fetch live matches from /api/tennis-live. Best-effort: fetchTennisLive
      // returns { matches: [] } on any failure OR when the backend TENNIS_LIVE flag is off, so the
      // render falls through to today's exact learn-mode tennis view (additive upgrade, never a
      // regression). Poll cadence is the shared 60s auto-refresh (fetchGames) — no tighter poll.
      if (cfg.liveFormat === 'tennis') {
        const { matches } = await fetchTennisLive();
        if (isCancelled()) return;
        setTennisMatches(matches.filter(m => m.isLive));
      }
      // A real fetch completed (even if there are no head-to-head games): mark fetched so
      // the Live Now trigger's `noLiveContent` (gamesFetched && games.length === 0) can fire
      // on offseason AND learn-mode sports. Set after the cancellation-guarded learn fetch.
      setGamesFetched(true);
      return;
    }
    setLearnContext(null);
    setLeaderboard(null);
    setTennisMatches([]);
    try {
      // The 'nationscup' tile is the combined "Rugby" tile → merged board across all five rugby
      // leagues (each game keeps its own .sport). fetchRugbyBoard ignores date (Gate D's concern).
      const parsed = sport === 'nationscup'
        ? await fetchRugbyBoard(isCancelled, selectedDate ?? undefined)
        // The 'soccer' tile is the combined Soccer board (MLS + EPL + La Liga + World Cup), each
        // game keeping its own .sport. fetchScoreboard('soccer') still means MLS alone and is what
        // the per-league fan-out inside fetchSoccerBoard calls, so there is no recursion here.
        // Soccer deliberately does NOT forward the selected date. The date strip is DERIVED from
        // this board's startTimes, so a server-side day fetch shrank the board to one day and the
        // strip collapsed to [Today, that day] — the other future dates vanished until you went
        // back to Today. Cricket's model is the fix: always fetch the full board, filter by day
        // client-side in displayGames, and the strip stays mounted across date taps.
        : sport === 'soccer'
        ? await fetchSoccerBoard(isCancelled)
        : await fetchScoreboard(sport, isCancelled, selectedDate ?? undefined);
      // Favorites-first ordering is a LiveScreen preference (depends on `favorites`),
      // so it stays here rather than in the shared fetcher.
      const sorted = [...parsed].sort((a, b) => {
        const aFav = isFavGame(favorites, a);
        const bFav = isFavGame(favorites, b);
        if ((a.isLive && aFav) && !(b.isLive && bFav)) return -1;
        if (!(a.isLive && aFav) && (b.isLive && bFav)) return 1;
        if (a.isLive && !b.isLive) return -1;
        if (!a.isLive && b.isLive) return 1;
        if (aFav && !bFav) return -1;
        if (!aFav && bFav) return 1;
        return 0;
      });
      if (isCancelled()) return; // superseded by a newer sport switch — discard this response
      setGames(sorted);
      setGamesFetched(true); // a real fetch completed — empty now means season ended / no games
      if (sorted.length > 0 && !selectedGameId) {
        const live = sorted.find((g) => g.isLive);
        setSelectedGameId(live?.id || sorted[0].id);
      }
    } catch (e) {
      console.error('Games fetch error:', e);
    }
  }, [sport, selectedGameId, favorites, selectedDate]);

  // `isCancelled` (first arg) lets the calling effect discard a superseded response.
  // Defaults to never-cancelled so the refresh callers below behave as before.
  const handleFetch = useCallback(async (isCancelled: () => boolean = () => false, isRefresh = false) => {
    if (!selectedGameId) return;
    // LIVE ONLY — enforced HERE rather than only at the call site, because two callers bypass the
    // effect that used to be the single gate: the 60s auto-refresh interval and pull-to-refresh.
    // Either one, fired while a SCHEDULED game was selected, asked the backend to explain a match
    // that had not kicked off — and the model duly produced a confident narrative about a play that
    // never happened ("Arsenal likely altered their shape… producing the key play", on a fixture 11
    // days away). For an app whose entire promise is not inventing things, that is the worst
    // possible bug, so the guard belongs at the choke point where every path must pass.
    if (!isLive) return;
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const data = await fetchExplanation(selectedSport, level, selectedGameId, language);
      if (isCancelled()) return; // superseded — don't commit a stale explanation
      // The play's identity. Answers are NOT cleared when it changes: each remembers the play it
      // was asked about (QAItem.playKey) and stays under the ask box for the rest of the game.
      // (They used to be wiped by every new play, so an answer could vanish while it was being
      // read, and one still loading never showed at all although it had used up a free question.)
      const playKey = derivePlayKey(data.rawPlay, data.playType);
      // Free-tier daily cap. Enforced HERE (post-fetch) because the per-(gameId,playKey)
      // unit needs playKey to tell a re-read (free) from a genuinely new play. The 60s
      // auto-refresh (isRefresh) and re-reads don't consume. On block: don't commit the
      // result — show the graceful "keep going" state instead (the paywall is one tap away).
      const allowed = caps.recordExplanation(selectedGameId, playKey, isRefresh);
      if (!allowed) {
        setExplainBlocked(true);
        setResult(null);
        return;
      }
      setExplainBlocked(false);
      if (playKey !== lastPlayKeyRef.current) {
        setFeedbackGiven(false);   // re-arm the "I learned something" lightbulb for the new play
        lastPlayKeyRef.current = playKey;
      }
      setResult(data);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      fadeIn();
    } catch (e) {
      if (isCancelled()) return; // superseded — don't land a stale error either
      console.error(e);
    } finally {
      // Clear loading/refreshing UNCONDITIONALLY. The isCancelled guards above already
      // prevent stale DATA from landing; loading is owned by the effect/context (see
      // the explanation effect's !selectedGameId branch), so a fetch always clearing
      // its own spinner here can't strand it — even when cancelled.
      setLoading(false);
      setRefreshing(false);
      // (cap state handled above — see the recordExplanation gate)
    }
  }, [sport, selectedSport, level, selectedGameId, language, isLive, caps.recordExplanation]);

  const handleSportChange = async (s: Sport) => {
    if (s === sport) return;
    trackFeature(`sport.${s}`);
    await Haptics.selectionAsync();
    setSport(s);
    setSelectedGameId(null);
    setRugbyLeague('all'); // reset the merged-Rugby league filter — never carried across tiles
    setSelectedDate(null); // reset the date strip to today — a chosen day is per-sport, never carried across
    setResult(null);
    setGames([]);
    setLoading(false); // start the switch from a clean loading state (no stranded skeleton)
    setGamesFetched(false); // new sport — don't flash Academy until its fetch resolves
    setView('today'); // 2.0: a sport switch always lands on Today
  };

  // Open a Watch Next recommendation. A cross-sport (discovery) jump reuses
  // handleSportChange — the SAME reset path the race-condition + stale-ask fixes rely
  // on (clears result/games/loading and the [sport,level,language] effect clears the
  // ask answer) — so discovery can't reintroduce a stale-state bug. Same-sport just
  // reselects. Either way setSelectedGameId drives the explanation fetch.
  const openWatchNext = (rec: WatchCandidate) => {
    trackFeature('live.watch-next');
    setWatchNext(null);
    if (rec.sport !== sport) {
      // Record the intent BEFORE switching. handleSportChange clears `games`, and the selection
      // reconciler below treats "selected game not on the board" as "it was filtered away" and
      // replaces it with the board's default. Across a sport switch the board is merely EMPTY, not
      // filtered — which is how tapping a Live Now card for JAX @ NO landed on LAR @ KC instead.
      pendingSelectRef.current = rec.gameId;
      handleSportChange(rec.sport); // async; fire-and-forget — state updates queue
    } else {
      Haptics.selectionAsync();
    }
    setSelectedGameId(rec.gameId);
  };

  // If My Sports (Settings tab) hides the currently-selected sport, switch to the
  // first visible one. orderedSports/sportVisibility flow in as props from App.
  useEffect(() => {
    if (sportVisibility[sport] === false) {
      const firstVisible = orderedSports.find(s => sportVisibility[s.key] !== false);
      if (firstVisible) handleSportChange(firstVisible.key);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sportVisibility, orderedSports]);

  // Free-text ask box. EVERY answer shows beneath the box, in the order asked: that is where the
  // user's attention is, whether they typed or tapped one of the four follow-up buttons.
  // Routes through handleAsk (context-less when no play).
  const renderAskBox = (placeholder: string) => (
    <>
      <View style={styles.askRow}>
        <TextInput
          style={styles.askInput}
          value={askText}
          onChangeText={setAskText}
          placeholder={placeholder}
          placeholderTextColor={theme.placeholderText}
          returnKeyType="send"
          onSubmitEditing={handleAsk}
          editable={!anyLoading}
          blurOnSubmit
        />
        <TouchableOpacity
          style={[styles.askSend, (!askText.trim() || anyLoading) && styles.askSendDisabled]}
          onPress={handleAsk}
          disabled={!askText.trim() || anyLoading}>
          <Ionicons name="arrow-up" size={22} color={!askText.trim() || anyLoading ? theme.textMuted : theme.onAccent} />
        </TouchableOpacity>
      </View>
      {answers.map(a => (
        <AnswerCard
          key={a.id}
          ref={el => { if (el) answerRefs.current.set(a.id, el); else answerRefs.current.delete(a.id); }}
          item={a}
          currentPlayKey={lastPlayKeyRef.current}
          sport={sport}
          language={language}
        />
      ))}
    </>
  );

  const toggleFavorite = async (teamSport: string, teamAbbr: string) => {
    if (!isFavTeam(favorites, teamSport, teamAbbr)) trackFeature('live.favorite-team');
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newFavs = toggledFavorites(favorites, teamSport, teamAbbr);
    // Persistence is handled by AppStateProvider's auto-persist effect (single
    // source of truth for favorites) — just update shared state here.
    setFavorites(newFavs);
  };

  // Step 1 of the share flow: snapshot the CURRENT result into shareData, which
  // mounts the off-screen ShareCard (populated with real content, not placeholders).
  // The actual capture is deferred to onShareCardLayout, once the card has laid out.
  // One-tap "I learned something" — fire once per play (feedbackGiven gates re-taps; it resets per
  // playKey in handleFetch). Fire-and-forget: fetchFeedback never throws / never blocks the UI.
  const handleFeedback = () => {
    if (feedbackGiven) return;
    setFeedbackGiven(true);
    fetchFeedback({
      sport: selectedSport, level, language,
      gameId: selectedGameId,
      playKey: lastPlayKeyRef.current,
      playType: result?.playType ?? result?.rawPlay ?? '',
      gameContext: result?.gameContext ?? '',
      helpful: true,
    });
  };

  const handleShare = async () => {
    if (!result || shareData) return; // ignore taps while a capture is already in flight
    trackFeature('live.share');
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    captureInProgress.current = false;
    setShareData({
      gameContext: result.gameContext || 'Live Game',
      rawPlay: result.rawPlay || result.playType || 'Latest Play',
      simple: result.simple,
      whyItMatters: result.whyItMatters,
      sport,
    });
  };

  // Step 2: fired by the ShareCard's onLayout — the view has confirmed it's laid
  // out, so it's safe to rasterize. One extra frame lets the paint settle, then we
  // capture, unmount the card, and hand the image to the share sheet.
  const onShareCardLayout = () => {
    if (captureInProgress.current) return; // onLayout can fire more than once
    captureInProgress.current = true;
    requestAnimationFrame(async () => {
      try {
        if (!shareRef.current) throw new Error('ShareCard ref missing');
        const uri = await (shareRef.current as any).capture();
        setShareData(null); // unmount the off-screen card now that we have the image
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: S.share });
      } catch (e) {
        console.error('Share failed:', e);
        setShareData(null);
      } finally {
        captureInProgress.current = false;
      }
    });
  };

  // Brings one answer into sight when it is not comfortably on screen already (below the fold,
  // under the floating tab bar, or far away because the question came from the Numbers panel).
  const revealAnswer = (id: number) => {
    setTimeout(() => {
      const card = answerRefs.current.get(id), content = contentRef.current;
      if (!card || !content) return;
      card.measureLayout(content, (_x, y) => {
        const visible = viewportH.current - tabSpace; // the tab bar floats over the bottom
        if (visible <= 0) return;
        const top = y - scrollY.current;
        if (top >= 0 && top <= visible * 0.5) return; // already in the top half: leave the page alone
        scrollRef.current?.scrollTo({ y: Math.max(0, y - visible * 0.3), animated: true });
      }, () => {});
    }, 250);
  };
  const scrollToAskSection = () => {
    setTimeout(() => {
      const box = askSectionRef.current, content = contentRef.current;
      if (!box || !content) return;
      box.measureLayout(content, (_x, y) => scrollRef.current?.scrollTo({ y: Math.max(0, y - 12), animated: true }), () => {});
    }, 150);
  };

  const handleFollowUp = async (question: string, source: 'chip' | 'ask') => {
    // Asked already for this play: show that answer, do not fetch (and count) it a second time.
    // A failed one is cleared so the same question can be tried again. The same question about a
    // LATER play is a new question.
    const playKey = lastPlayKeyRef.current;
    const same = answers.find(a => (a.playKey ?? '') === playKey
      && a.question.trim().toLowerCase() === question.trim().toLowerCase());
    if (same && same.status !== 'error') {
      Haptics.selectionAsync();
      revealAnswer(same.id);
      return;
    }
    // Per-game Q&A cap — gated BEFORE the fetch, and ONLY for real games (a live/final
    // selectedGameId). Learn-mode / gameless asks (selectedGameId null) stay ungated.
    // Counts chip + typed equally (both arrive here). On block: graceful "keep going" row,
    // no fetch.
    if (selectedGameId && !caps.recordQA(selectedGameId)) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      setQaBlocked(true);
      scrollToAskSection(); // the "keep going" row replaces the ask box there
      return;
    }
    trackFeature(source === 'chip' ? 'live.chip' : 'live.ask');
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const id = ++qaIdRef.current;
    const about = result ? derivePlayHeadline(result.rawPlay || result.playType, result.simple, S.playHeadlineFallback) : undefined;
    // The thread keeps the last eight, so a long game cannot grow it without end.
    setAnswers(prev => [...prev.filter(a => a.id !== same?.id), { id, question, answer: null, status: 'loading' as const, source, playKey, about }].slice(-8));
    revealAnswer(id);
    try {
      // Play-grounded when an explanation is loaded; context-less otherwise (gameless
      // states — off-season, or rugby/MLR with no games) so general questions like
      // "how long is a rugby match?" still get a sport+level answer, like Academy/FAQ.
      const context = result ? `${result.simple} ${result.whyItMatters || ''}` : '';
      const answer = await askQuestion(question, selectedSport, level, context, language);
      setAnswers(prev => prev.map(a => (a.id === id ? { ...a, answer, status: 'done' } : a)));
    } catch {
      setAnswers(prev => prev.map(a => (a.id === id ? { ...a, answer: S.answerError, status: 'error' } : a)));
    }
  };

  const handleAsk = async () => {
    const q = askText.trim();
    if (!q || anyLoading) return;
    Keyboard.dismiss();
    setAskText('');
    await handleFollowUp(q, 'ask'); // same context-grounded path as the buttons; the answer shows under the box
  };

  // FAQ rows ask without play context — the questions are self-contained, and
  // sport/level/language still drive a correct, level-appropriate answer.
  const toggleFaq = async (question: string) => {
    await Haptics.selectionAsync();
    if (activeFaq === question) { setActiveFaq(null); return; }
    trackFeature('live.faq');
    setActiveFaq(question);
    if (faqAnswers[question]) return; // already cached
    // Seasonal entries carry a checked English answer: show it at once in English,
    // or pass it as context so other languages translate facts instead of recalling them.
    const written = seasonalAnswer(question, sport);
    if (written && language === 'en') { setFaqAnswers(prev => ({ ...prev, [question]: written })); return; }
    setFaqLoading(true);
    try {
      const answer = await askQuestion(question, sport, level, written ?? '', language);
      setFaqAnswers(prev => ({ ...prev, [question]: answer }));
    } catch {
      setFaqAnswers(prev => ({ ...prev, [question]: S.answerError }));
    } finally {
      setFaqLoading(false);
    }
  };

// --- Effects ---
  // Each fetch owns a cancellation flag: if sport/context changes before the response
  // lands, the cleanup flips `cancelled` true and the resolved fetch bails before any
  // setState — so a slow earlier-sport response can't overwrite the current state.
  useEffect(() => {
    let cancelled = false;
    fetchGames(() => cancelled);
    return () => { cancelled = true; };
  }, [sport, favorites, selectedDate]);

  // Merged tiles (Rugby, Soccer): keep the selection valid within the active league filter. When the
  // filter narrows past the current pick (or the league is empty), re-select the first live-preferred
  // visible game, or clear. A no-op on single-league tiles (displayGames === games).
  useEffect(() => {
    // Runs for EVERY sport now: "Only my teams" can filter the selected game off any board, not
    // just a merged tile. Still inert when nothing narrows the list, since the guard below exits
    // as soon as the selection is present.
    if (selectedGameId && displayGames.some(g => g.id === selectedGameId)) {
      pendingSelectRef.current = null; // the pick landed
      return;
    }
    // A cross-sport pick is in flight. Until the new board has actually FETCHED, "absent" means
    // "not loaded yet" — overriding here is what silently redirected Watch Next taps to whatever
    // game happened to be first. Once the board is in, an absent pick is genuinely gone (finished,
    // or filtered off), so drop the intent and fall through to the normal default.
    if (pendingSelectRef.current) {
      if (!gamesFetched) return;
      pendingSelectRef.current = null;
    }
    const live = displayGames.find(g => g.isLive);
    setSelectedGameId(displayGames.length ? (live?.id ?? displayGames[0].id) : null);
  }, [displayGames, sport, selectedGameId, gamesFetched]);

  // Date strip: compute the current sport's event-model game-days (prev/today/next, gap-skipping).
  // Per-sport (recomputed on switch); head-to-head site sports only. Today is always injected as
  // the home anchor so there's a "TODAY" cell to return to even on an off/rest day.
  useEffect(() => {
    let cancelled = false;
    const cfg = SPORT_CONFIG[sport];
    // Merged tiles derive their days from the board instead (effect below): discoverGameDays can
    // only see ONE league, so on a merged tile it would advertise MLS's / URC's game-days as if
    // they were the whole tile's.
    if (sport === 'nationscup' || sport === 'soccer') return;
    if (!cfg || cfg.learnMode || cfg.core) { setGameDays([]); return; }
    (async () => {
      const disc = await discoverGameDays(sport);
      if (cancelled) return;
      const set = new Set(disc.gameDays);
      set.add(toLocalDayString(new Date()));
      setGameDays(Array.from(set).sort());
    })();
    return () => { cancelled = true; };
  }, [sport]);

  // Merged tiles (Rugby, Soccer) + Cricket: derive the date strip's game-days from the board's OWN
  // startTimes (discoverGameDays can't serve core/Zyla/cricket leagues — it needs ESPN
  // espnSport/league — and on a merged tile it would only ever see one of the leagues).
  // Recomputes as the board changes; always includes today so there's a "TODAY" cell to return to.
  // Other sports are unaffected (guarded above + here).
  useEffect(() => {
    if (sport !== 'nationscup' && sport !== 'cricket' && sport !== 'soccer') return;
    const days = Array.from(new Set(
      games.filter(g => g.startTime).map(g => toLocalDayString(new Date(g.startTime!)))
    ));
    if (!days.includes(todayDay)) days.push(todayDay);
    setGameDays(days.sort());
  }, [sport, games, todayDay]);

  // Tap a strip day → show that day's games. Reset the selected game so the new day auto-selects
  // its first/live game (→ recap for a past final, countdown for a future 'pre', PlayCard for live).
  // Today is canonicalized to null so it uses the live "bare today" fetch path.
  const handleDaySelect = async (day: string) => {
    if (day === selectedDay) return;
    await Haptics.selectionAsync();
    setSelectedGameId(null);
    setSelectedDate(day === todayDay ? null : fromLocalDayString(day));
  };
  useEffect(() => {
    // Only LIVE games have a play to explain (PlayCard). FINAL games take the recap path
    // below; pre/no-selection → no fetch, and clear any prior result so a stale PlayCard
    // from the previous (live) game/sport can't linger.
    // Fresh context (game / level / language / state) → clear live Q&A so a prior game's
    // answers can't linger under a new card. The 60s same-play refresh does NOT pass through
    // this effect (it calls handleFetch directly), so its persistence is governed solely by
    // handleFetch's playKey gate.
    setAnswers([]);
    // Fresh context → clear the cap-blocked states too (the Q&A counter itself resets
    // per-game in caps.ts; this just drops the UI flags so a new game/play starts clean).
    setExplainBlocked(false); setQaBlocked(false);
    if (!selectedGameId || !isLive) { setResult(null); setLoading(false); return; }
    let cancelled = false;
    handleFetch(() => cancelled);
    return () => { cancelled = true; };
  }, [selectedGameId, level, language, isLive]);

  // Buying Pro must lift the cap cards NOW, not at the next context change. The flags above only
  // reset inside the effect, whose deps deliberately exclude isPro — so after an in-view purchase
  // the explain card stayed capped until the 60s poll rescued it (never, with auto-refresh off),
  // and the Q&A block had no rescue at all: asks are user-initiated, so "out of questions" simply
  // stayed on screen after the user had paid to remove it. A paying user watching nothing change
  // is the worst first minute a subscription can have.
  //
  // A dedicated effect rather than adding isPro to the main deps: the main effect clears the
  // play's Q&A thread on every run, and wiping the user's answers as a side effect of PAYING would
  // be exactly the wrong thank-you. This lifts the flags, refetches the explanation if the game is
  // live, and touches nothing else. (The recap path already handles the flip via its own deps.)
  useEffect(() => {
    if (!caps.isPro) return;
    if (!explainBlocked && !qaBlocked) return;
    setExplainBlocked(false);
    setQaBlocked(false);
    if (selectedGameId && isLive) handleFetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fires only on the isPro flip; the
    // flags/ids are read at flip time on purpose, not tracked.
  }, [caps.isPro]);
  // Live-tennis detail (RapidAPI live overlay) + situational read (Gate-3). Self-contained / ADDITIVE:
  // independent of the PlayCard/handleFetch path (tennis stays learnMode → no caps, no PlayCard). When
  // a match is selected, lazy-fetch THAT match enriched (server/currentGame/timeline in ESPN
  // orientation) and the situational explanation. Best-effort: any failure leaves the plain ESPN card
  // intact (overlay/read stay null). Re-runs only on match/level/language change (no extra poll).
  //
  // KNOWN GAP (G3): the explain call still keys off rawId/first-live RapidAPI match (Gate-3 backend),
  // NOT the selected espnId — so with multiple concurrent live matches the situational read MAY
  // describe a different match than the one selected. Acceptable for G3 (cards/flags focus); revisit
  // by passing the ESPN player names to the explain branch if the read shows the wrong match.
  useEffect(() => {
    const espnId = selectedTennisMatch?.espnId;
    if (!espnId) { setTennisDetail(null); setTennisRead(null); return; }
    let cancelled = false;
    setTennisDetail(null); // clear the previous match's overlay so it can't linger under the new card
    (async () => {
      try {
        const detail = await fetchTennisMatch(espnId);
        if (!cancelled) setTennisDetail(detail);
      } catch { if (!cancelled) setTennisDetail(null); }
      try {
        // Pass category (+ names) so the Gate-3 read uses correct pronouns on women's matches and
        // can avoid fabricating shot detail at a fresh 0-0 start.
        const data = await fetchExplanation(sport, level, espnId, language, undefined, {
          tennisHome: selectedTennisMatch?.home,
          tennisAway: selectedTennisMatch?.away,
          tennisCategory: selectedTennisMatch?.category,
          tennisSets: selectedTennisMatch?.sets,            // ESPN set scores ground the read w/o RapidAPI
          tennisStatusDetail: selectedTennisMatch?.statusDetail,
        });
        if (!cancelled) setTennisRead(data);
      } catch { if (!cancelled) setTennisRead(null); }
    })();
    return () => { cancelled = true; };
  }, [selectedTennisMatch?.espnId, sport, level, language]);
  // Post-Game Recap (premium #1) — fetch for FINAL games (replaces the explanation). Mirrors
  // the explanation effect's cancellation + fresh-context reset; refetches on sport/game/level/
  // language AND on isPro (so buying Pro mid-view upgrades the teaser → full recap). Recap does
  // NOT touch the daily explanation cap — final games never call handleFetch/recordExplanation.
  useEffect(() => {
    if (!selectedGameId || !isFinal) { setRecap(null); setRecapLoading(false); return; }
    const req = ++recapReqRef.current;
    const cancelled = () => req !== recapReqRef.current;
    setRecap(null); setRecapLoading(true);
    (async () => {
      try {
        const r = await fetchRecap(selectedSport, selectedGameId, level, language, caps.isPro);
        if (cancelled()) return;
        setRecap(r);
        trackFeature('live.recap');
      } catch (e) {
        if (cancelled()) return;
        console.error('Recap fetch error:', e);
        setRecap({ score: '', story: '', turningPoint: '', keyPerformance: '', whyItMattered: '', articleLink: '' });
      } finally {
        if (!cancelled()) setRecapLoading(false);
      }
    })();
    return () => { recapReqRef.current++; };
  }, [selectedGameId, sport, selectedSport, level, language, isFinal, caps.isPro]);
  // Cached FAQ answers are specific to sport/level/language — reset when they change.
  useEffect(() => {
    setActiveFaq(null); setFaqAnswers({}); setFaqExpanded(false);
    // Ask/follow-up answers are sport+level+language-specific — clear them here too so
    // a previous sport's answer can't linger under the new sport's ask box. (Gameless
    // switches never run handleFetch, the only other place these reset.) Also drop the
    // tracked play identity — a new sport has no prior play.
    setAnswers([]); setAskText(''); lastPlayKeyRef.current = '';
  }, [sport, level, language]);
  // FAQ default-open is derived from STATE, not pinned: open by default in learn-mode/
  // no-games (it's the primary content there) but still collapsible, closed by default in
  // game states. Keyed on [sport, learnMode] so the default re-applies on sport switch AND
  // catches the async-settle case (URC: learnMode flips true only after the empty fetch
  // lands). A genuine mid-session learnMode flip re-applies the default — intended, since
  // the screen's nature changed. Within a settled sport, neither dep changes, so the user's
  // manual toggle persists.
  useEffect(() => { setFaqSectionOpen(learnMode); }, [sport, learnMode]);
  // (Glossary open-state + PlayCard layer state reset via PlayCard's context `key`
  // below — keyed on sport|game|level|language — so no separate effect is needed.)

  // Dual-trigger Watch Next / Live Now. One effect, one pick. The trigger + its params
  // are derived from the current state and folded into a composite dedup key so each
  // distinct context gathers exactly once (the ref guards re-gather on the 60s refresh —
  // no new polling loop):
  //   A)  final game selected                     → "Watch Next" (👀): same-sport allowed; exclude only the finished game.
  //   B1) scheduled game + sport HAS a live game   → "Watch Next": point at the same-sport live game.
  //   B2) scheduled game + NO live in sport        → "Live Now" (🔴): exclude the whole sport (cross-sport).
  //   B3) no games / off-season                    → "Live Now": exclude the whole sport (cross-sport).
  // No trigger active (a live/explainable game) → clear the card. The request token makes
  // a superseded gather (user switched games/sports) a no-op (cancellation-safe).
  useEffect(() => {
    const selGame = games.find(g => g.id === selectedGameId);
    const state = selGame?.state;
    const hasLiveInSport = games.some(g => g.state === 'in');
    // Tennis/golf have empty `games` but their OWN live content — don't treat them as "nothing live".
    const noLiveContent = gamesFetched && games.length === 0 && !hasAltLiveContent;

    let key: string | null = null;
    let excludeCurrentSport = false;
    let excludeGameId = '';
    if (selGame && state === 'post') {
      key = `post:${selectedGameId}`; excludeGameId = selectedGameId!;            // A
    } else if (selGame && state === 'pre' && hasLiveInSport) {
      key = `pre-live:${selectedGameId}`; excludeGameId = selectedGameId!;        // B1
    } else if (selGame && state === 'pre') {
      key = `pre:${selectedGameId}`; excludeCurrentSport = true;                  // B2
    } else if (noLiveContent) {
      key = `empty:${sport}`; excludeCurrentSport = true;                         // B3
    }

    if (!key) {
      watchNextForGameRef.current = null;
      setWatchNext(null);
      return;
    }
    if (watchNextForGameRef.current === key) return; // already handled this context
    watchNextForGameRef.current = key;
    const req = ++watchNextReqRef.current;
    const cancelled = () => req !== watchNextReqRef.current;
    (async () => {
      const candidates = await gatherWatchCandidates(cancelled);
      if (cancelled()) return;
      const pick = selectWatchNext(candidates, sport, excludeGameId, Date.now(), excludeCurrentSport);
      if (cancelled()) return;
      setWatchNext(pick); // pick may be null → no card (correct empty state)
    })();
  }, [games, selectedGameId, sport, gamesFetched, hasAltLiveContent]);

  useEffect(() => {
    // Only poll the live "today" view — a past/future day (selectedDate set) is static, so polling
    // it is pointless and would also re-run fetchGames against a non-today slate.
    if (autoRefresh && !selectedDate) {
      autoRefreshRef.current = setInterval(() => { fetchGames(); handleFetch(() => false, true); summaryRefreshRef.current(); }, 60000);
    }
    return () => { if (autoRefreshRef.current) clearInterval(autoRefreshRef.current); };
  }, [autoRefresh, sport, level, selectedGameId, language, selectedDate]);

  // --- 2.0 Game view data: the ESPN summary for the selected game ---
  // Read when a game is selected (football, basketball, NHL, MLB and the ESPN soccer leagues:
  // GAME_SUMMARY_SPORTS; selectedSport is the game's own league key, so the merged Soccer tile
  // reads each match from its league). A superseded read (the
  // user picked another game) writes nothing. Every other sport builds its poster from the game
  // object above (headerFromGame), so nothing is fetched for them.
  const summarySupported = GAME_SUMMARY_SPORTS.has(selectedSport);
  useEffect(() => {
    // No clearing here: `gs` below only ever uses a summary whose eventId is this game's.
    const req = ++summaryReqRef.current;
    if (!selectedGameId || !summarySupported) return;
    fetchGameSummary(selectedSport, selectedGameId).then(s => {
      if (req === summaryReqRef.current) setSummary(s);
    });
  }, [selectedGameId, selectedSport, summarySupported]);
  // The re-read on the screen's existing 60s tick (and pull to refresh), only while the game is
  // live. Held in a ref so the interval above always calls the current game's version. A failed
  // re-read keeps the last good summary on screen.
  useEffect(() => {
    summaryRefreshRef.current = () => {
      if (!selectedGameId || !summarySupported || !isLive) return;
      const req = summaryReqRef.current;
      fetchGameSummary(selectedSport, selectedGameId).then(s => {
        if (s && req === summaryReqRef.current) setSummary(s);
      });
    };
  }, [selectedGameId, selectedSport, summarySupported, isLive]);
  // Only a summary for THIS game is ever used.
  const gs = summary && summary.eventId === selectedGameId ? summary : null;

  // --- 2.0 view changes ---
  const openGame = () => {
    if (!selectedGameId) return;
    trackFeature('game.open');
    setGameViewId(selectedGameId);
    setView('game');
    requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: 0, animated: false }));
  };
  const goToday = () => {
    setView('today');
    const y = todayScrollY.current;
    requestAnimationFrame(() => scrollRef.current?.scrollTo({ y, animated: false }));
  };
  // A different game becoming selected (a day tap, a filter, a suggestion card) always lands on
  // Today, where the new game is the hero; the segments start again on Story. Done during render
  // (React's "adjust state when a value changes" pattern) so no frame shows the wrong game.
  const [prevSelectedId, setPrevSelectedId] = useState(selectedGameId);
  if (prevSelectedId !== selectedGameId) {
    setPrevSelectedId(selectedGameId);
    setGameSeg('story');
    if (view === 'game' && selectedGameId !== gameViewId) setView('today');
  }
  const inGame = view === 'game' && !!selectedGame;
  const inGameRef = useRef(inGame);
  useEffect(() => { inGameRef.current = inGame; }, [inGame]);
  // Android back from the Game view returns to Today (only while the Live tab is on screen).
  useEffect(() => {
    if (!inGame || !isFocused) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { goToday(); return true; });
    return () => sub.remove();
  }, [inGame, isFocused]);
  // A tap on the already active Live tab returns to Today (the same rule Academy and Coach's
  // Corner use). A tap from another tab only switches tabs, as before.
  useEffect(() => {
    const unsub = tabNav.addListener('tabPress', (e) => {
      if (inGameRef.current && tabNav.isFocused()) {
        e.preventDefault();
        goToday();
      }
    });
    return unsub;
  }, [tabNav]);

  // Numbers: "Ask why it mattered here" sends the question through the SAME path a typed question
  // takes (handleFollowUp with source 'ask'), so level, language, the question limit and where the
  // answer lands (under the ask box) are unchanged; handleFollowUp scrolls the answer into view.
  const handleNumbersAsk = (question: string) => {
    if (anyLoading) return;
    trackFeature('game.numbers.ask');
    handleFollowUp(question, 'ask');
  };
  const handleFlowScrub = () => {
    if (!selectedGameId || flowTrackedRef.current.has(selectedGameId)) return;
    flowTrackedRef.current.add(selectedGameId);
    trackFeature('game.flow.scrub');
  };

  // Game star: exactly the game card's old rule. A favourite already on the game is removed with no
  // question; otherwise the box asks which of the two teams to follow.
  const onGameStar = (id: string) => {
    const game = games.find(g => g.id === id);
    if (!game) return;
    const homeIsFav = isFavTeam(favorites, game.sport, game.homeTeam);
    const awayIsFav = isFavTeam(favorites, game.sport, game.awayTeam);
    if (homeIsFav || awayIsFav) {
      toggleFavorite(game.sport, homeIsFav ? game.homeTeam : game.awayTeam);
      return;
    }
    Alert.alert(
      S.favTitle,
      S.favMsg,
      [
        { text: game.awayTeam, onPress: () => toggleFavorite(game.sport, game.awayTeam) },
        { text: game.homeTeam, onPress: () => toggleFavorite(game.sport, game.homeTeam) },
        { text: S.cancel, style: 'cancel' },
      ]
    );
  };

  // Daily free-explanation cap hit. PRO is the primary ask (filled brand button, first); the
  // still-free teaching surfaces (Academy + Coach's Corner, NOT cap-gated) sit below as orange
  // text-links. Rendered in the Today hero AND in the Game view's play slot, so a capped free user
  // meets it wherever they look. `bare` drops the card frame when it sits inside the hero.
  const renderExplainCap = (bare = false) => {
    const capBody = (
    <>
      <View style={styles.capTitleRow}>
        <Ionicons name="checkmark-done-circle" size={22} color={theme.accentText} />
        <T variant="title" style={{ flex: 1, fontSize: 19, lineHeight: 24 }}>{S.capExplainTitle.replace('{n}', String(caps.DAILY_FREE))}</T>
      </View>
      <T variant="small" tone="secondary" style={{ lineHeight: 20 }}>{S.capExplainBody}</T>
      {/* Locked play sections: mirror PlayCard (THE PLAY / WHY IT MATTERS / THE RULE) +
          CoachCard's hardcoded "COACH'S READ" eyebrow. Static skeleton bars via the shared
          <LockedSection>; NO real content, NO generation (this branch never fetches). */}
      <LockedSection label={S.thePlay} />
      <LockedSection label={S.whyItMatters} />
      <LockedSection label={S.theRule} />
      <LockedSection label="COACH'S READ" />
      {/* PRIMARY: Pro (the conversion ask), reusing the existing paywall trigger. */}
      <Cta size="lg" label={S.capCta} icon="arrow-forward" onPress={presentPaywall} haptic={false} style={{ marginTop: 18 }} />
      {/* SECONDARY: still-free teaching surfaces, as text-links (the tab bar's own icons). */}
      <TextLink
        icon="school"
        label={S.capAcademyCta}
        onPress={async () => { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); navigation.navigate('Academy', { sport }); }}
        style={{ marginTop: 8 }}
      />
      <TextLink
        icon="clipboard"
        label={S.capCoachCta}
        onPress={async () => { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); navigation.navigate("Coach's Corner"); }}
        style={{ paddingTop: 2 }}
      />
    </>
    );
    return bare ? <View>{capBody}</View> : <Card style={styles.gameBlock}>{capBody}</Card>;
  };

  // Common Questions: the same block in both views (bottom of Today, and above GAME INFO on a game).
  const renderFaq = () => (
    <View style={styles.faqSection}>
      <TouchableOpacity style={styles.faqHeadingRow} onPress={() => setFaqSectionOpen(v => !v)} activeOpacity={0.7}>
        <T variant="body" weight="bold" style={{ flex: 1 }}>{faqsFor(sport).label[language]}</T>
        <Ionicons name={faqSectionOpen ? 'chevron-down' : 'chevron-forward'} size={17} color={theme.textSecondary} />
      </TouchableOpacity>
      {faqSectionOpen && (
        <>
          {(faqExpanded ? faqsFor(sport).questions : faqsFor(sport).questions.slice(0, 4)).map(q => {
            const text = q[language] || q.en;
            return (
              <View key={q.en} style={styles.faqItem}>
                <TouchableOpacity style={styles.faqRow} onPress={() => toggleFaq(text)} activeOpacity={0.7}>
                  <T variant="small" weight="semi" tone="secondary" style={styles.faqQ}>{text}</T>
                  <Ionicons name={activeFaq === text ? 'remove' : 'add'} size={18} color={theme.accentText} />
                </TouchableOpacity>
                {activeFaq === text && (
                  <View style={styles.faqAnswerBox}>
                    {faqAnswers[text]
                      ? <T variant="small" tone="primary" style={{ lineHeight: 21 }}>{faqAnswers[text]}</T>
                      : <T variant="small" tone="muted" style={{ fontStyle: 'italic' }}>{S.thinking}</T>}
                  </View>
                )}
              </View>
            );
          })}
          {faqsFor(sport).questions.length > 4 && (
            <TouchableOpacity onPress={() => setFaqExpanded(v => !v)} style={styles.faqMoreBtn}>
              <T variant="small" weight="bold" tone="accent">
                {faqExpanded ? S.showLess : `${S.showMore} (${faqsFor(sport).questions.length - 4})`}
              </T>
            </TouchableOpacity>
          )}
        </>
      )}
    </View>
  );

  // Learn mode (explicit tennis/golf/cricket, or a sport with no games): Academy button, the line,
  // and the free "Ask anything about (sport)" card.
  const renderLearnBlock = () => (
    <View style={styles.learnBlock}>
      <TouchableOpacity
        style={styles.learnCtaPill}
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          navigation.navigate('Academy', { sport });
        }}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={S.capAcademyCta}>
        <Ionicons name="school" size={18} color={theme.accentText} />
        <T variant="body" weight="bold" tone="accent" style={{ flexShrink: 1, textAlign: 'center' }}>{S.capAcademyCta}</T>
        <Ionicons name="chevron-forward" size={17} color={theme.accentText} />
      </TouchableOpacity>
      <T variant="small" tone="secondary" style={styles.learnExplainer}>{learnContext ? S.learnModeFollowAlong : S.learnModeExplainer}</T>
      <Card>
        <T variant="body" weight="bold" style={styles.learnPrompt}>
          {S.askLearnPlaceholder.replace('{sport}', S[SPORT_FULL_NAME[sport]]).replace('…', '')}
        </T>
        {renderAskBox(S.askLearnPlaceholder.replace('{sport}', S[SPORT_FULL_NAME[sport]]))}
      </Card>
    </View>
  );

  // The suggestion card in its "not a scheduled game" placement (final game, or no games).
  const renderWatchNextMain = () => (watchNext && selectedGameState !== 'pre' && !hasAltLiveContent ? (
    <WatchNextCard
      rec={watchNext}
      isDiscovery={parentSport(watchNext.sport) !== parentSport(sport)}
      variant={selectedGameState === 'post' ? 'watch-next' : 'live-now'}
      language={language}
      onOpen={() => openWatchNext(watchNext)}
    />
  ) : null);
  // ...and in its scheduled-game placement, under the Up Next card.
  const renderWatchNextPre = () => (watchNext && !hasAltLiveContent ? (
    <WatchNextCard
      rec={watchNext}
      isDiscovery={parentSport(watchNext.sport) !== parentSport(sport)}
      variant={games.some(g => g.state === 'in') ? 'watch-next' : 'live-now'}
      language={language}
      onOpen={() => openWatchNext(watchNext)}
    />
  ) : null);

  // A game that has not started shows its start in the PHONE's local time, built from the start date
  // the same way the UP NEXT card does (ESPN's ready-made detail, "11/29 - 1:00 PM EST", is Eastern).
  // Live and finished games keep their own status.
  const preStatus = (g: Game) => (g.state === 'pre' && g.startTime ? fmtLocalShort(g.startTime, selectedDay) : g.status);

  // --- Game view pieces ---
  const posterHeader = selectedGame ? (gs?.header ?? headerFromGame(selectedGame)) : null;
  // Period maths for the chart and clock labels: football, basketball, hockey, baseball (lib/gameSummary.ts).
  const flowCfg = flowConfig(selectedSport);
  const flow = flowCfg ?? { regulationPeriods: 4, periodSeconds: 900, periodPrefix: 'Q', timedOvertime: true, cleanPlayText: false, innings: false, soccer: false };
  // The poster's centre words. The scoreboard decides live or final; the summary header gives the
  // period, clock and ESPN's status (a break such as "Halftime" or "End of 2nd" shows those words,
  // not a stopped clock) when it is in the same state, else the scoreboard's own status line does.
  const boardState = isLive ? 'in' : isFinal ? 'post' : 'pre';
  const centerSrc = !selectedGame ? null
    : gs?.header && gs.header.state === boardState ? gs.header
    : { ...headerFromGame(selectedGame), state: boardState as 'pre' | 'in' | 'post', completed: isFinal };
  // Soccer reads the way its fans expect: a running minute (67'), HT, FT, AET or FT (pens).
  const soccerWords = { ft: S.scFullTime, ht: S.scHalfTime, aet: S.scAfterExtra, pens: S.scAfterPens };
  const posterCenter = !selectedGame ? ''
    : boardState === 'pre' ? preStatus(selectedGame)
    : (posterCenterLabel(centerSrc, flowCfg, S.gvFinal, selectedGame.status, soccerWords) || (isLive ? S.gvLive : ''));
  // Baseball moments read "Top 7th" (translated); every other sport uses period and clock.
  const momentLabel = flow.innings
    ? (period: number, _clock: string, half?: 'top' | 'bottom') => inningLabel(period, half, { top: S.inTop, bottom: S.inBot })
    : undefined;
  const scoreText = useMemo(() => new Map((gs?.scoringChances ?? []).map(s => [s.playId, s.text])), [gs]);
  const winChances = useMemo(
    () => (gs?.scoringChances?.length ? new Map(gs.scoringChances.map(s => [s.playId, { teamAbbr: s.teamAbbr, gain: s.gain }])) : undefined),
    [gs],
  );
  const PBP_SPORTS = sport === 'mlb' || sport === 'nfl' || sport === 'nhl' || sport === 'nba' || sport === 'wnba' || sport === 'cricket';
  // Story = the existing lists, by state, exactly as they rendered before (own keys, own counts).
  const hasStory = isLive
    ? SCORING_PLAYS_SPORTS.has(sport) || PBP_SPORTS || isSoccer(sport)
    : SCORING_PLAYS_SPORTS.has(sport) || sport === 'cricket';
  const hasNumbers = !!(gs?.teamStats?.length && gs.header);
  const hasPlayers = !!(gs?.leaders?.length && gs.header);
  const segOptions: { key: GameSeg; label: string }[] = [
    ...(hasStory ? [{ key: 'story' as const, label: S.gvStory }] : []),
    ...(hasNumbers ? [{ key: 'numbers' as const, label: S.gvNumbers }] : []),
    ...(hasPlayers ? [{ key: 'players' as const, label: S.gvPlayers }] : []),
  ];
  const seg: GameSeg | undefined = segOptions.some(o => o.key === gameSeg) ? gameSeg : segOptions[0]?.key;

  const renderGameFlow = () => (gs?.winChance && gs.header ? (
    <GameFlow
      key={`flow-${selectedGameId}-${isLive ? 'live' : 'final'}`}
      series={gs.winChance}
      away={gs.header.away}
      home={gs.header.home}
      language={language}
      maxSeconds={isLive ? gs.winChance.lastSeconds : undefined}
      momentText={p => (scoreText.has(p.playId) ? { title: scoreText.get(p.playId) } : null)}
      turnLabel={s => swingLabel(s, scoreText.get(s.playId), flow.cleanPlayText)}
      regulationPeriods={flow.regulationPeriods}
      periodSeconds={flow.periodSeconds}
      periodPrefix={flow.periodPrefix}
      timedOvertime={flow.timedOvertime}
      momentLabel={momentLabel}
      onScrub={handleFlowScrub}
      style={styles.gameBlock}
    />
  ) : null);

  // Story, Numbers and Players behind Segments. A sport with no summary data shows only Story and
  // no segment control. Story's lists stay MOUNTED while another segment shows (hidden, not
  // removed), so their open rows, loaded lists and counts survive a segment switch.
  const renderSegments = () => {
    if (!segOptions.length || !selectedGameId) return null;
    const story = isLive ? (
      <>
        {/* Scoring plays (RND-58): every score of the game, which Play-by-Play's 50-play
            window loses by the second half. NFL, NHL and MLB only. */}
        {SCORING_PLAYS_SPORTS.has(sport) && (
          <ScoringPlays
            key={`scoring-${sport}-${selectedGameId}-${language}-${level}`}
            sport={sport}
            gameId={selectedGameId}
            level={level}
            language={language}
            live
            winChances={winChances}
          />
        )}
        {PBP_SPORTS && (
          <PastPlays
            key={`${sport}-${selectedGameId}-${language}-${level}`}
            sport={sport}
            gameId={selectedGameId}
            level={level}
            language={language}
          />
        )}
        {/* Soccer Match Timeline (Highlightly events from the explain response). Soccer-only;
            renders the no-events state intentionally when the match is early/goalless. Free. */}
        {isSoccer(sport) && result && (
          <MatchTimeline
            // The server's events when it sent any; otherwise ESPN's key events from the game
            // summary. (Seen 2026-11-29: the server sent none for a Premier League match with a
            // goal, two cards and a substitution, and the card read "No key events yet".)
            events={result.events?.length ? result.events : (gs?.timeline ?? [])}
            language={language}
            teams={selectedGame ? {
              home: { name: selectedGame.homeTeamFull ?? selectedGame.homeTeam, logo: selectedGame.homeLogo },
              away: { name: selectedGame.awayTeamFull ?? selectedGame.awayTeam, logo: selectedGame.awayLogo },
            } : undefined}
          />
        )}
      </>
    ) : (
      <>
        {/* Every score of a finished NFL, NHL or MLB game, under the recap (RND-58). */}
        {SCORING_PLAYS_SPORTS.has(sport) && (
          <ScoringPlays
            key={`final-${sport}-${selectedGameId}-${language}-${level}`}
            sport={sport}
            gameId={selectedGameId}
            level={level}
            language={language}
            live={false}
            winChances={winChances}
          />
        )}
        {/* Cricket replay: a finished match is the PRODUCT surface for delivery-by-delivery
            teaching (Cricsheet is post-match), so the tappable Play-by-Play list renders
            under the recap for cricket finals only. */}
        {sport === 'cricket' && (
          <PastPlays
            key={`replay-${sport}-${selectedGameId}-${language}-${level}`}
            sport={sport}
            gameId={selectedGameId}
            level={level}
            language={language}
          />
        )}
      </>
    );
    return (
      <>
        {segOptions.length > 1 && (
          <Segments
            accessibilityLabel={S.gvSections}
            value={seg!}
            onChange={setGameSeg}
            options={segOptions}
            style={styles.gameBlock}
          />
        )}
        {hasStory && <View style={seg !== 'story' ? styles.hidden : undefined}>{story}</View>}
        {seg === 'numbers' && gs?.teamStats && gs.header && (
          <NumbersPanel
            stats={gs.teamStats}
            away={gs.header.away}
            home={gs.header.home}
            sport={selectedSport}
            language={language}
            note={isLive ? S.gvNumbersLive : undefined}
            // The ask button only where an ask box exists (a live game with its play loaded).
            onAsk={isLive && result ? handleNumbersAsk : undefined}
            onNoteOpen={() => trackFeature('game.numbers.note')}
            style={styles.gameBlock}
          />
        )}
        {seg === 'players' && gs?.leaders && gs.header && (
          <PlayersPanel
            leaders={gs.leaders}
            away={gs.header.away}
            home={gs.header.home}
            sport={selectedSport}
            language={language}
            note={isLive ? S.gvPlayersLive : undefined}
            onDecode={() => trackFeature('game.players.decode')}
            style={styles.gameBlock}
          />
        )}
      </>
    );
  };

  // Analyze-the-screen (premium #2): always available, in the Today header and in the Game view's
  // top bar; opens the capture modal (locked preview for free, full flow for Pro).
  const visionButton = (
    <TouchableOpacity
      style={styles.visionBtn}
      onPress={() => { trackFeature('live.vision'); Haptics.selectionAsync(); setVisionOpen(true); }}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityRole="button"
      accessibilityLabel={S.visionTitle}>
      <Ionicons name="camera-outline" size={20} color={theme.textPrimary} />
    </TouchableOpacity>
  );

  // The Today hero for the selected game. Scheduled: the existing Up Next card plus the button.
  // Live: the play's headline and plain explanation (the text THE PLAY card opens with), the level
  // pills (the same setLevel Settings uses, so the same reload and reset follow), or the daily
  // limit card when capped. Finished: the first sentence of the recap once it has loaded.
  const heroPlay = result ? derivePlayHeadline(result.rawPlay || result.playType, result.simple, S.playHeadlineFallback) : '';
  const heroMore = useSeeMore(`${selectedGameId}|${heroPlay}|${result?.simple ?? ''}`, { head: 3, body: 4 });
  const renderHero = () => {
    if (!selectedGame) return null;
    if (selectedGameState === 'pre') {
      return (
        <>
          <TuneInCard game={selectedGame} language={language} />
          <View style={styles.heroOpenRow}>
            <Cta label={S.gvOpenGame} icon="arrow-forward" onPress={openGame} />
          </View>
        </>
      );
    }
    let body: React.ReactNode = null;
    if (isLive) {
      body = (
        <>
          {loading && !result ? (
            <View>
              <View style={[styles.skeletonLine, { width: '60%', height: 20 }]} />
              <View style={[styles.skeletonLine, { width: '90%', height: 14, marginTop: 12 }]} />
            </View>
          ) : explainBlocked ? (
            renderExplainCap(true)
          ) : result ? (
            <>
              <T variant="eyebrow">{S.thePlay}</T>
              {/* The play and its explanation fold to a few lines; "Show more" opens both (Anthony,
                  2026-11-29: not massive paragraphs, but nothing cut off for good either). */}
              <View>
                <T variant="title" numberOfLines={heroMore.lines('head')}>{heroPlay}</T>
                <LineCounter variant="title" text={heroPlay} onCount={heroMore.counter('head')} />
              </View>
              <View>
                <T variant="body" numberOfLines={heroMore.lines('body')}>{result.simple}</T>
                <LineCounter variant="body" text={result.simple} onCount={heroMore.counter('body')} />
              </View>
              {heroMore.overflow && (
                <TextLink label={heroMore.open ? S.showLess : S.showMore} onPress={() => { Haptics.selectionAsync(); heroMore.toggle(); }}
                  chevron={false} align="start" style={{ paddingVertical: 4 }} />
              )}
            </>
          ) : null}
          <LevelPills value={level} onChange={setLevel} language={language} />
        </>
      );
    } else if (isFinal) {
      body = recapLoading && !recap ? (
        <View style={[styles.skeletonLine, { width: '85%', height: 14 }]} />
      ) : recap && hasRecapContent(recap) && recap.story ? (
        <T variant="body">{firstSentence(recap.story)}</T>
      ) : null;
    }
    return (
      <TodayHero game={selectedGame} language={language} onOpen={openGame}>
        {body}
      </TodayHero>
    );
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle={theme.statusBar} />

      {/* Off-screen share-capture layer: rendered on-screen at full opacity so the
          renderer genuinely paints it, but sits BEHIND the opaque SafeAreaView so the
          user never sees it. Mounted only while sharing; capture is gated on onLayout. */}
      {shareData && (
        <View style={styles.captureLayer} pointerEvents="none">
          <ViewShot
            ref={shareRef}
            options={{ format: 'png', quality: 1.0 }}
            onLayout={onShareCardLayout}>
            {/* collapsable={false} keeps Android from flattening the captured
                subtree out of the native view tree, which would blank the image. */}
            <View collapsable={false}>
              <ShareCard
                gameContext={shareData.gameContext}
                rawPlay={shareData.rawPlay}
                simple={shareData.simple}
                whyItMatters={shareData.whyItMatters}
                sport={shareData.sport}
              />
            </View>
          </ViewShot>
        </View>
      )}

      <SafeAreaView style={styles.safe}>
        {/* 2.0 Game view top bar: back to Today, the matchup, and the camera button. */}
        {inGame && (
          <GameTopBar
            onBack={goToday}
            language={language}
            eyebrow={selectedGame ? `${selectedGame.awayTeam} · ${selectedGame.homeTeam}` : undefined}
            right={visionButton}
          />
        )}

        {/* Today's top: kept MOUNTED in the Game view (only hidden) so the update banner, the sport
            strip and the date strip keep their own state and never re-run on a view switch. */}
        {/* Hidden by folding to zero height, NOT display none. With display none the strip's
            drag-to-reorder grid measures itself as zero wide; if the list of sports changes while
            a game is open (My Sports turns off the sport being viewed), it comes back visible but
            with a zero-size tap area, and on iPhone no sport could be tapped until a restart. */}
        <View
          style={inGame ? styles.folded : undefined}
          pointerEvents={inGame ? 'none' : 'auto'}
          accessibilityElementsHidden={inGame}
          importantForAccessibility={inGame ? 'no-hide-descendants' : 'auto'}>
          {/* Header */}
          <ScreenHeader tagline="Watch and ask why." right={visionButton} />

          {/* "Update available" nudge: renders nothing unless this install is behind the store. */}
          <UpdateBanner S={S} />

          {/* Sport Tabs — visible sports in saved order (customize in Settings › My Sports). */}
          <SportStrip
            items={visibleSports.map(s => ({ key: s.key, emoji: s.emoji, label: SPORT_NAME_KEY[s.key] ? S[SPORT_NAME_KEY[s.key]!] : s.label }))}
            selectedKey={sport}
            onSelect={(key) => handleSportChange(key as Sport)}
            marginBottom={10}
            // RND-66: hold a sport to drag it. Only visible sports are in the strip, so the new
            // order is merged back with hidden sports kept in their slots. Same saved order as
            // Settings > My Sports. Changing the order touches nothing else (no refetch).
            onReorder={(keys) => {
              setOrderedSports(orderSports(mergeVisibleOrder(orderedSports.map(s => s.key), keys, k => sportVisibility[k] !== false)));
              trackFeature('sports.reorder.live');
            }}
          />

          {/* Event-model date strip — the current sport's game-days (prev/today/next, gap-skipping).
              Hidden for learn-mode/core sports (empty gameDays) and when today is the ONLY cell
              (length 1 = nothing to navigate to → a lone "TODAY" chip adds no value). */}
          {gameDays.length > 1 && (
            <DateStrip
              days={gameDays}
              selectedDay={selectedDay}
              todayDay={todayDay}
              onSelect={handleDaySelect}
              marginBottom={10}
            />
          )}
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 40 + tabSpace }]}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={64}
          onScroll={e => {
            scrollY.current = e.nativeEvent.contentOffset.y;
            if (!inGameRef.current) todayScrollY.current = e.nativeEvent.contentOffset.y;
          }}
          onLayout={e => { viewportH.current = e.nativeEvent.layout.height; }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={async () => {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                summaryRefreshRef.current();
                await fetchGames();
                await handleFetch(() => false, true);
              }}
              tintColor={theme.textSecondary}
            />
          }>
         <View ref={contentRef} collapsable={false}>
         {!inGame ? (
          <>
          {/* Merged-tile league filter (Rugby, Soccer). ALL leagues shown even when empty, so the
              row is a stable map of what the tile covers; selecting an empty league shows a "no
              games" message below rather than silently showing the combined board. */}
          {/* ONE filter control, not a chip row. See components/FilterSheet.tsx for why: a chip
              row's height scales with the number of options, so it worked at three leagues and
              collapsed at 22 conferences. The bar is one row regardless, and the sheet it opens is
              the only place with room for a search field — which is what makes "when does Notre
              Dame play" answerable at all. Team search narrows to whoever is on THIS board; the
              cross-sport version lives in the Next Games finder. */}
          {/* Both filter bars sit inside the 16 gutter like every other block (the bar itself has no
              side margin, so on its own it ran edge to edge). */}
          {leagueFilter && (
            <View style={styles.filterGutter}>
            <FilterBar
              title={sport === 'cfb' || sport === 'cbb' ? 'Conference' : 'League'}
              allLabel={S.tennisFilterAll}
              value={leagueFilter.value}
              options={leagueFilter.leagues.map(l => ({ key: l.sportKey as string, label: l.label, count: l.count }))}
              onChange={(k) => leagueFilter.set(k)}
              searchPlaceholder={sport === 'cfb' || sport === 'cbb' ? 'Search conferences or teams' : 'Search leagues or teams'}
              teams={boardTeams}
              teamsTitle="Follow a team"
              starredKeys={new Set(boardTeams.filter(t => {
                const p = parseFavKey(t.key);
                return !!p && isFavTeam(favorites, p.sport, p.abbr);
              }).map(t => t.key))}
              onToggleStar={(k) => { const p = parseFavKey(k); if (p) toggleFavorite(p.sport, p.abbr); }}
              toggleRow={favorites.length > 0 && games.length > 0
                ? { label: 'Only my teams', value: onlyMyTeams, onChange: setOnlyMyTeams }
                : undefined}
            />
            </View>
          )}

          {/* Golf tournament picker — the SAME bar every other sport uses, pointed at the season.
              Golf had no way to look anywhere but at the live-or-most-recent board, which made the
              tab answer "what's on now" and nothing else. A tournament is a named week-long event
              people remember, so the list is searchable: typing "masters" beats scrolling 49 rows.
              Dates ride in the hint column where team sports show a game count. */}
          {sport === 'golf' && golfSeason.length > 1 && (
            <View style={styles.filterGutter}>
            <FilterBar
              title="Tournament"
              allLabel={leaderboard?.isLive ? 'Playing now' : 'Most recent'}
              value={golfEventId ?? 'all'}
              options={golfSeason.map(e => ({
                key: e.id,
                label: e.name,
                hint: `${GOLF_MONTHS[new Date(e.start).getMonth()]} ${new Date(e.start).getDate()}`
                  + (e.state === 'in' ? ' · live' : ''),
              }))}
              onChange={(k) => setGolfEventId(k === 'all' ? null : k)}
              searchPlaceholder="Search tournaments"
            />
            </View>
          )}

          {/* "Only my teams" — one toggle, not a team picker. It reads the favourites already
              starred on game cards, so there's no second list to curate and no 130-club checklist.
              Hidden entirely when nothing is favourited: a control that can only ever blank the
              board is worse than no control.
              STANDALONE ONLY when there's no filter bar to live inside. On merged/college tiles the
              same toggle rides in the bar's right slot, so rendering it here too would double it. */}
          {!leagueFilter && favorites.length > 0 && games.length > 0 && (
            <View style={styles.myTeamsRow}>
              <TouchableOpacity
                onPress={async () => { await Haptics.selectionAsync(); setOnlyMyTeams(v => !v); }}
                style={[styles.myTeamsChip, onlyMyTeams && styles.tFilterChipActive]}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityState={{ selected: onlyMyTeams }}>
                <Ionicons name={onlyMyTeams ? 'star' : 'star-outline'} size={14} color={onlyMyTeams ? '#ffffff' : theme.textSecondary} />
                <T variant="small" weight="bold" style={[styles.tFilterChipText, onlyMyTeams && styles.tFilterChipTextActive]}>
                  Only my teams
                </T>
              </TouchableOpacity>
            </View>
          )}

          {/* 2.0 Today: the selected game as the hero, then the day's games as score rows. A tap on
              a row selects it (the hero follows), exactly as a card tap did; a tap on the row that
              is already selected, or on the hero's button, opens the Game view. */}
          {displayGames.length > 0 ? (
            <>
              {selectedGame && renderHero()}
              <ScoreRows
                games={displayGames}
                selectedId={selectedGameId}
                isFavorite={g => isFavGame(favorites, g)}
                onPress={async (g) => {
                  await Haptics.selectionAsync();
                  if (g.id === selectedGameId) openGame();
                  else setSelectedGameId(g.id);
                }}
                onToggleFavorite={g => onGameStar(g.id)}
                language={language}
                statusText={preStatus}
              />
            </>
          ) : onlyMyTeams && games.length > 0 ? (
            // Emptiness caused by the TEAM filter, not by the schedule. Say which, and offer the
            // way out — otherwise this reads as "no games today" while a full slate sits behind
            // a toggle the user may have forgotten is on.
            <View style={styles.rugbyEmptyLeague}>
              <T variant="body" weight="semi" tone="secondary" style={{ textAlign: 'center' }}>None of your teams are playing here.</T>
              <TextLink label="Show all games" onPress={async () => { await Haptics.selectionAsync(); setOnlyMyTeams(false); }} style={{ marginTop: 2 }} />
            </View>
          ) : leagueFilter && leagueFilter.value !== 'all' ? (
            // Merged tile, a specific league selected with no games in-window → "no games".
            // `noLeagueGames` already carries a {league} placeholder in all ten locales, so this
            // reads correctly for Soccer without a single new translation.
            <View style={styles.rugbyEmptyLeague}>
              <T variant="body" weight="semi" tone="secondary" style={{ textAlign: 'center' }}>
                {S.noLeagueGames.replace('{league}', leagueFilter.leagues.find(l => l.sportKey === leagueFilter.value)?.label ?? '')}
              </T>
            </View>
          ) : SPORT_CONFIG[sport]?.liveFormat === 'tennis' && tennisMatches.length > 0 ? (
            // Live tennis — an arm of the in-ScrollView score slot (page scrolls as ONE, so the
            // Ask/FAQ blocks below are reachable). Order: (1) inline filter, (2) bounded scrollable
            // match-list card, (3) the selected match's TennisLiveCard in NORMAL flow (page scroll
            // handles it — NOT independently scrollable).
            <>
              {/* Tournament filter — its OWN wrapped row, only when two or more events are live at
                  once (National Bank Open + Cincinnati was the motivating day). Sits above the
                  category row; the common single-tournament case renders nothing. */}
              {tennisEvents.length >= 2 && (
                <View style={styles.tFilterWrap}>
                  {[{ key: 'all', label: S.tennisFilterAll }, ...tennisEvents.map(e => ({ key: e, label: e }))].map(opt => (
                    <TouchableOpacity
                      key={opt.key}
                      onPress={async () => { await Haptics.selectionAsync(); setTennisEvent(opt.key); }}
                      style={[styles.tFilterChip, tennisEvent === opt.key && styles.tFilterChipActive]}
                      activeOpacity={0.8}>
                      <T variant="small" weight="bold" style={[styles.tFilterChipText, tennisEvent === opt.key && styles.tFilterChipTextActive]}>
                        {opt.label}
                      </T>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
              {/* Filter row — All / Men's / Women's (inline; scrolls with the page) */}
              <View style={styles.tFilterRow}>
                {(['all', 'mens', 'womens'] as const).map(f => (
                  <TouchableOpacity
                    key={f}
                    onPress={async () => { await Haptics.selectionAsync(); setTennisFilter(f); }}
                    style={[styles.tFilterChip, tennisFilter === f && styles.tFilterChipActive]}
                    activeOpacity={0.8}>
                    <T variant="small" weight="bold" style={[styles.tFilterChipText, tennisFilter === f && styles.tFilterChipTextActive]}>
                      {f === 'all' ? S.tennisFilterAll : f === 'mens' ? S.tennisFilterMens : S.tennisFilterWomens}
                    </T>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Match list — a BOUNDED card that scrolls INTERNALLY (nestedScrollEnabled) so the list
                  stays compact while the page scrolls around it. tMatchCard JSX unchanged. */}
              <View style={styles.tListCard}>
                <ScrollView nestedScrollEnabled showsVerticalScrollIndicator contentContainerStyle={{ paddingVertical: 8 }}>
                  {filteredMatches.map((item) => {
                    const sel = selectedTennisMatch?.espnId === item.espnId;
                    const lastIdx = item.sets.length - 1;
                    // Lead the caption with the tournament whenever the list spans more than one —
                    // "Cincinnati Open · Round 2 · Court 3" answers the question the flat list couldn't.
                    // The event name is ALWAYS shown, not only when it's filterable. It used to be
                    // gated on there being 2+ tournaments, on the reasoning that a single-tournament
                    // board makes it redundant — which had it exactly backwards: with one tournament
                    // there is no filter row either, so nothing on screen said which tournament this
                    // was. "Round 2 · Court 3" of WHAT. The feed carries it; show it.
                    const caption = [item.event, item.round, item.court]
                      .filter(Boolean).join(' · ');
                    // serve only known for the SELECTED match (its overlay is in tennisDetail.live)
                    const server = sel ? tennisDetail?.live?.server : undefined;
                    const renderSide = (side: 'home' | 'away') => (
                      <View style={styles.tTeamRow}>
                        <View style={styles.tTeamLeft}>
                          {server === side ? <View style={styles.tServeDot} /> : <View style={styles.tServeDotSpacer} />}
                          {(side === 'home' ? item.homeFlag : item.awayFlag)
                            ? <Image source={{ uri: side === 'home' ? item.homeFlag : item.awayFlag }} style={styles.tFlag} resizeMode="contain" />
                            : <View style={styles.tFlagSpacer} />}
                          {(side === 'home' ? item.homeSeed : item.awaySeed) != null &&
                            <T variant="small" tone="muted" weight="bold" style={styles.tSeed}>({side === 'home' ? item.homeSeed : item.awaySeed})</T>}
                          <T variant="body" weight="bold" style={styles.tTeamName} numberOfLines={1}>{side === 'home' ? item.home : item.away}</T>
                        </View>
                        <View style={styles.tSetScores}>
                          {item.sets.map((s, i) => (
                            <T key={i} variant="head" tabular tone={i === lastIdx ? 'primary' : 'secondary'} style={styles.tSetCell}>
                              {side === 'home' ? s.home : s.away}
                            </T>
                          ))}
                        </View>
                      </View>
                    );
                    return (
                      <TouchableOpacity
                        key={item.espnId}
                        onPress={async () => { await Haptics.selectionAsync(); setTennisSel(item.espnId); }}
                        style={[styles.tMatchCard, sel && styles.tMatchCardSel]}
                        activeOpacity={0.85}>
                        <View style={styles.tTopRow}>
                          <View style={styles.tLiveBadge}>
                            <LiveDot size={6} />
                            <T variant="eyebrow" tone="live" style={styles.tLiveText}>LIVE</T>
                            {!!item.statusDetail && <T variant="eyebrow" tone="muted" style={styles.tStatusDetail}>· {item.statusDetail}</T>}
                          </View>
                          {!!item.category && <T variant="small" tone="muted" weight="semi" style={styles.tLeague} numberOfLines={1}>{item.category}</T>}
                        </View>
                        {!!caption && <T variant="small" tone="muted" weight="semi" style={styles.tCaption} numberOfLines={1}>{caption}</T>}
                        <View style={styles.tMatchup}>
                          {renderSide('home')}
                          {renderSide('away')}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Full-width hairline — a section break between the list and the detail card */}
              <View style={styles.tListDivider} />

              {/* Eyebrow label — shows only when a match is selected (so it never sits above an empty read) */}
              {selectedTennisMatch && (
                <T variant="eyebrow" tone="accent" style={styles.tCurrentSelLabel}>{S.currentSelection}</T>
              )}

              {/* Selected-match detail — NORMAL flow (the page scroll handles it; not independently scrollable) */}
              {selectedTennisMatch && (
                <TennisLiveCard
                  match={selectedTennisMatch}
                  live={tennisDetail?.live ?? null}
                  read={tennisRead ? { simple: tennisRead.simple, whyItMatters: tennisRead.whyItMatters } : null}
                  labels={{ serving: S.tennisServing, breakPoint: S.tennisBreakPoint, gamePoint: S.tennisGamePoint }}
                />
              )}
            </>
          ) : SPORT_CONFIG[sport]?.liveFormat === 'leaderboard' && (pickedGolfBoard || (!golfEventId && leaderboard)) ? (
            // A picked tournament wins over the live board; with nothing picked this is exactly the
            // old behaviour. `nextEvent` is suppressed while looking at the past — an "Up Next" card
            // under a leaderboard from March is a non-sequitur.
            <GolfLeaderboard
              board={(pickedGolfBoard ?? leaderboard)!}
              nextEvent={golfEventId ? null : nextGolf}
            />
          ) : SPORT_CONFIG[sport]?.liveFormat === 'leaderboard' && pickedGolfPreview ? (
            // A future tournament: no field yet, so show what IS known rather than an empty board.
            <Card style={styles.tournamentCard}>
              <View style={styles.infoRow}>
                <Ionicons name="golf" size={17} color={theme.accentText} />
                <T variant="body" weight="bold" style={{ flexShrink: 1 }}>{pickedGolfPreview.name}</T>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="calendar-outline" size={15} color={theme.textMuted} />
                <T variant="small" weight="semi" tone="secondary" style={{ flexShrink: 1 }}>
                  {new Date(pickedGolfPreview.startTime).toLocaleDateString(undefined,
                    { weekday: 'short', month: 'short', day: 'numeric' })}
                  {pickedGolfPreview.endTime
                    ? ` - ${new Date(pickedGolfPreview.endTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
                    : ''}
                </T>
              </View>
              {!!pickedGolfPreview.courseName && (
                <View style={styles.infoRow}>
                  <Ionicons name="location-outline" size={15} color={theme.textMuted} />
                  <T variant="small" weight="semi" tone="secondary" style={{ flexShrink: 1 }}>{pickedGolfPreview.courseName}
                    {pickedGolfPreview.location ? ` · ${pickedGolfPreview.location}` : ''}</T>
                </View>
              )}
              {!!pickedGolfPreview.purse && (
                <View style={styles.infoRow}>
                  <Ionicons name="cash-outline" size={15} color={theme.textMuted} />
                  <T variant="small" weight="semi" tone="secondary" style={{ flexShrink: 1 }}>{pickedGolfPreview.purse}</T>
                </View>
              )}
            </Card>
          ) : learnMode && learnContext ? (
            <Card style={styles.tournamentCard}>
              <View style={styles.infoRow}>
                <Ionicons name="trophy-outline" size={17} color={theme.accentText} />
                <T variant="body" weight="bold" style={{ flexShrink: 1 }}>{learnContext}</T>
              </View>
            </Card>
          ) : !loading ? (
            <EmptyState
              sport={sport}
              reason="no-games"
              language={language}
              seasonEnded={seasonEnded}
              // Fixture sports only. Tennis/golf/cricket run tournaments, so "the next game" isn't a
              // thing they have — EmptyState also guards this, but not offering it is the honest signal.
              onFindNextGame={SPORT_CONFIG[sport]?.learnMode ? undefined : () => { trackFeature('live.next-game-finder'); setFinderOpen(true); }}
            />
          ) : null}


          {/* Watch Next / Live Now suggestion: final game or no games; and for a scheduled game,
              the "under the Up Next card" variant (the Up Next card is the hero above). */}
          {renderWatchNextMain()}
          {selectedGame && selectedGameState === 'pre' && renderWatchNextPre()}

          {/* No game selected: learn mode (Academy button + free ask card), or the line asking
              the user to pick a game. */}
          {!selectedGame && learnMode
            ? renderLearnBlock()
            : !selectedGame && !loading && displayGames.length > 0
              ? <EmptyState sport={sport} reason="select-game" language={language} />
              : null}

          {/* Common Questions — per-sport FAQ. */}
          {renderFaq()}
          </>
         ) : selectedGame ? (
          <>
          {/* 2.0 Game view: the poster, then everything the Live page showed for this one game,
              in the same order and under the same conditions as before. */}
          {posterHeader && (
            <ScorePoster
              header={posterHeader}
              sport={selectedSport}
              centerLabel={posterCenter}
              language={language}
              marks={{
                away: { logo: selectedGame.awayLogo, flag: selectedGame.awayFlag },
                home: { logo: selectedGame.homeLogo, flag: selectedGame.homeFlag },
              }}
              style={styles.gameBlock}
            />
          )}

          {/* Watch Next for a live game, high on the page (its old place). A finished game's goes
              under the recap card instead (Anthony, 2026-11-28: recap first). */}
          {!isFinal && renderWatchNextMain()}

          {/* Where-to-watch — QUIET variant, high on the LIVE game. Live-only + guarded on
              broadcast data. */}
          {isLive && !!selectedGame.broadcasts?.length && (
            <WatchOn broadcasts={selectedGame.broadcasts} language={language} variant="quiet" />
          )}

          {isFinal ? (
            // FINAL game → Post-Game Recap (premium #1) replaces the PlayCard. Skeleton while
            // fetching, the card when it has content, a graceful "not available" when ESPN had
            // no usable data for this final game.
            <>
              {recapLoading && !recap ? (
                <View style={styles.skeleton}>
                  <View style={[styles.skeletonLine, { width: '50%', height: 24 }]} />
                  <View style={[styles.skeletonLine, { width: '90%', height: 14, marginTop: 14 }]} />
                  <View style={[styles.skeletonLine, { width: '80%', height: 14, marginTop: 8 }]} />
                </View>
              ) : recap && hasRecapContent(recap) ? (
                <RecapCard recap={recap} isPro={caps.isPro} sport={selectedSport} language={language} onUnlock={presentPaywall} />
              ) : !recapLoading ? (
                <Card style={styles.gameBlock}><T variant="small" tone="secondary">{S.recapNoData}</T></Card>
              ) : null}
              {/* The suggestion card, after the recap. */}
              {renderWatchNextMain()}
              {renderGameFlow()}
              {/* Story (scoring plays; cricket replay), Numbers, Players. */}
              {renderSegments()}
            </>
          ) : loading && !result ? (
            <View style={styles.skeleton}>
              <View style={[styles.skeletonLine, { width: '60%', height: 20 }]} />
              <View style={[styles.skeletonLine, { width: '90%', height: 14, marginTop: 12 }]} />
            </View>
          ) : explainBlocked ? (
            renderExplainCap()
          ) : result ? (
            <Animated.View style={{ opacity: fadeAnim }}>
              {/* Layered Play Card (Step D) — derived headline + core lesson + WHY
                  (open) + RULE (collapsed), glossary inside. Keyed on the play context
                  so expand/collapse + glossary state reset on game/sport/level/language. */}
              <PlayCard
                key={`${sport}|${selectedGameId}|${level}|${language}`}
                result={result}
                sport={sport}
                language={language}
                lastUpdated={lastUpdated}
                feedbackGiven={feedbackGiven}
                onFeedback={handleFeedback}
              />

              {/* Coach's Corner (premium #3) — the live strategic layer, below THE PLAY. Keyed on
                  the play context so it resets/refetches per game/level/language. Renders
                  coming-soon for thin-data sports; the Groq read fires only on Pro expand. The
                  daily-explanation cap pill now lives in this card's header (top-right). */}
              {selectedGameId && (
                <CoachCard
                  // Key on the PLAY (lastPlayKeyRef), not just the game: a genuinely new play remounts
                  // the card → resets expanded/full → refetches the FREE state line and returns to
                  // collapsed (the paid Groq read fires only on the user's next expand — bounds cost).
                  key={`coach|${selectedSport}|${selectedGameId}|${lastPlayKeyRef.current}|${level}|${language}`}
                  sport={selectedSport}
                  gameId={selectedGameId}
                  level={level}
                  language={language}
                  isPro={caps.isPro}
                  onUnlock={presentPaywall}
                  capLeft={caps.explanationsLeft === Infinity ? undefined : caps.explanationsLeft}
                />
              )}

              {/* 2.0: win chance through the game (football, basketball and baseball; only when the data exists). */}
              {renderGameFlow()}

              {/* Story (scoring plays, play-by-play, soccer's match timeline), Numbers, Players. */}
              {renderSegments()}

              <Cta tone="quiet" size="lg" icon="share-outline" label={S.share} onPress={handleShare} haptic={false} style={styles.gameBlock} />

              {/* Follow-up Chips */}
              <View style={styles.followUpSection} ref={askSectionRef} collapsable={false}>
                <T variant="body" weight="bold" style={{ marginBottom: 12 }}>{S.askFollowUp}</T>
                <View style={styles.chipsWrap}>
                  {[followUps.slice(0, 2), followUps.slice(2, 4)].map((row, i) => (
                    <View key={i} style={styles.chipRow}>
                      {row.map(({ q, icon }) => {
                        // Asked already about this play: the button keeps its highlight and a tick, and a second tap
                        // shows the answer that is there (handleFollowUp), not a second copy of it.
                        const asked = answers.find(a => a.question === q && a.status !== 'error' && (a.playKey ?? '') === lastPlayKeyRef.current);
                        const qLoading = asked?.status === 'loading';
                        return (
                          <TouchableOpacity
                            key={q}
                            style={[styles.chip, asked && styles.chipActive]}
                            onPress={() => handleFollowUp(q, 'chip')}
                            disabled={anyLoading}
                            accessibilityRole="button"
                            accessibilityState={{ selected: !!asked, busy: qLoading }}
                            accessibilityLabel={q}>
                            <Ionicons name={asked && !qLoading ? 'checkmark-circle' : icon} size={15} color={asked ? theme.accentText : theme.textSecondary} />
                            <T variant="small" tone={asked ? 'accent' : 'primary'} weight="medium" numberOfLines={1} style={{ flexShrink: 1 }}>{q}</T>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  ))}
                </View>

                {qaBlocked ? (
                  // Per-game Q&A cap hit — graceful "keep going" row in place of the ask box.
                  <View style={styles.capInline}>
                    <View style={styles.capTitleRow}>
                      <Ionicons name="chatbubbles" size={18} color={theme.accentText} />
                      <T variant="body" weight="bold" style={{ flex: 1 }}>{S.capQaTitle.replace('{n}', String(caps.QA_FREE_PER_GAME))}</T>
                    </View>
                    <T variant="small" tone="secondary" style={{ marginBottom: 14 }}>{S.capQaBody}</T>
                    <Cta size="lg" label={S.capCta} icon="arrow-forward" onPress={presentPaywall} haptic={false} />
                  </View>
                ) : (
                  <>
                    {/* Free-tier Q&A scarcity pill — amber, prominent, hidden for Pro/trial (∞). */}
                    {selectedGameId && caps.qaLeft(selectedGameId) !== Infinity && (
                      <View style={styles.capPill}>
                        <T variant="small" weight="bold" style={styles.capPillText}>{caps.qaLeft(selectedGameId) === 1 ? S.capQaLeftOne : S.capQaLeft.replace('{n}', String(caps.qaLeft(selectedGameId)))}</T>
                      </View>
                    )}
                    {/* Discovery hint — only until the first answer is present/pending under the box */}
                    {!answers.length && (
                      <T variant="small" tone="muted" style={styles.askHint}>{S.askHint}</T>
                    )}
                    {/* Free-text ask box — every answer shows beneath it */}
                    {renderAskBox(S.askPlaceholder)}
                  </>
                )}
              </View>
            </Animated.View>
          ) : selectedGameState === 'pre' ? (
            // Scheduled game — no play yet. The TuneInCard is the pre-game DETAIL card, with the
            // Watch Next / Live Now card beneath it.
            <>
              <TuneInCard game={selectedGame} language={language} />
              {renderWatchNextPre()}
            </>
          ) : learnMode ? (
            renderLearnBlock()
          ) : !loading && displayGames.length > 0
            ? <EmptyState sport={sport} reason="select-game" language={language} />
            : null}

          {/* Common Questions, as on the old single page (above GAME INFO). */}
          {renderFaq()}

          {/* Game Information — STATIC reference furniture, DEAD LAST on the page. Any selected
              LIVE game; independent of explanation state / free cap; never gated on isPro/caps. */}
          {isLive && (
            <TuneInCard game={selectedGame} language={language} variant="context" />
          )}
          </>
         ) : null}
         </View>
        </ScrollView>

        {/* Analyze-the-screen (premium #2). gameContext enriches the analysis when a game is
            selected; the modal renders a locked preview (no vision call) for free users. */}
        <VisionModal
          visible={visionOpen}
          onClose={() => setVisionOpen(false)}
          isPro={caps.isPro}
          sport={sport}
          level={level}
          language={language}
          gameContext={selectedGame ? {
            sport,
            homeTeam: selectedGame.homeTeam,
            awayTeam: selectedGame.awayTeam,
            homeScore: selectedGame.homeScore,
            awayScore: selectedGame.awayScore,
            state: selectedGame.state || '',
            status: selectedGame.status,
          } : undefined}
          onUnlock={() => { setVisionOpen(false); presentPaywall(); }}
        />
        {/* Next Game Finder — opened from the empty state. Mounted at the root so it presents over
            the whole screen rather than inside the scroll view it was launched from. */}
        <NextGameFinder
          visible={finderOpen}
          sport={sport}
          onClose={() => setFinderOpen(false)}
        />
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: t.background },
  // Opaque so it fully covers the off-screen share-capture layer beneath it.
  safe: { flex: 1, backgroundColor: t.background },
  // Full-screen layer drawn behind `safe`; centers the capture card on-screen
  // (real layout + full opacity for a reliable rasterize) but stays hidden.
  captureLayer: { ...StyleSheet.absoluteFillObject, zIndex: -1, alignItems: 'center', justifyContent: 'center' },
  visionBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: t.surface, borderWidth: 1, borderColor: t.borderStrong, alignItems: 'center', justifyContent: 'center' },
  tabsContainer: { height: 70, marginBottom: 10 },
  sportTabsContent: { paddingHorizontal: 16, gap: 8 },
  sportTab: { alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 14, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, minWidth: 64 },
  sportTabActive: { backgroundColor: t.surfaceActive, borderColor: t.accent },
  sportEmoji: { fontSize: 20 },
  sportLabel: { color: t.textSecondary, fontSize: 11, fontWeight: '700', marginTop: 2 },
  sportLabelActive: { color: t.accentText },
  gameStripContainer: { paddingHorizontal: 16, paddingVertical: 12, marginBottom: 10 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  skeleton: { padding: 20, marginHorizontal: 16, backgroundColor: t.surface, borderRadius: 16 },
  skeletonLine: { backgroundColor: t.surfaceAlt, borderRadius: 6 },
  explanationCard: { backgroundColor: t.explanationBg, borderRadius: 16, padding: 20, marginHorizontal: 16, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: t.stripe, borderWidth: 1, borderColor: t.border },
  explanationLabel: { color: t.textSecondary, fontSize: 10, fontWeight: '900', letterSpacing: 1.5, marginBottom: 10 },
  explanationHeader: { flexDirection: 'column', marginBottom: 12, gap: 4 },
  explanationText: { color: t.textPrimary, fontSize: 18, fontWeight: '600', lineHeight: 26 },
  contextTime: { color: t.textMuted, fontSize: 11 },
  playPillText: { color: t.textSecondary, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  insightCard: { backgroundColor: t.insightBg, borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: t.accent, borderWidth: 1, borderColor: t.insightBorder },
  insightLabel: { color: t.insightLabel, fontSize: 10, fontWeight: '900', letterSpacing: 1.5, marginBottom: 8 },
  insightText: { color: t.textPrimary, fontSize: 18, fontWeight: '600', lineHeight: 26 },
  ruleCard: { backgroundColor: t.ruleBg, borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: t.ruleLabel, borderWidth: 1, borderColor: t.ruleBorder },
  ruleLabel: { color: t.ruleLabel, fontSize: 10, fontWeight: '900', letterSpacing: 1.5, marginBottom: 8 },
  ruleText: { color: t.ruleText, fontSize: 15, lineHeight: 22 },
  complexityBadge: { alignSelf: 'flex-start', backgroundColor: t.warnBg, borderWidth: 1, borderColor: t.warn, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, marginBottom: 10 },
  complexityText: { color: t.warn, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  faqSection: { marginHorizontal: 16, marginTop: 4, marginBottom: 16, backgroundColor: t.surface, borderRadius: 22, borderWidth: 1, borderColor: t.border },
  faqHeadingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 14 },
  faqItem: { borderTopWidth: 1, borderTopColor: t.border },
  faqRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 13, gap: 10 },
  faqQ: { flex: 1 },
  faqAnswerBox: { paddingHorizontal: 14, paddingBottom: 14, paddingTop: 2 },
  // Glossary: clean thin SOLID underline in the accent — reads as a tappable link and
  // renders cleanly on iOS (the dotted version looked ragged, esp. under hyphenated
  // terms like "at-bat"). Inherits the surrounding text's size/weight/lineHeight;
  // only color + underline are added.
  glossaryTerm: { color: t.accent, textDecorationLine: 'underline', textDecorationStyle: 'solid' },
  // Shared definition box below the explanation cards — mirrors the section cards /
  // FAQ answer treatment (surface bg, rounded, bordered) with an accent left stripe.
  glossaryDefBox: { marginHorizontal: 16, marginBottom: 16, padding: 16, backgroundColor: t.surface, borderRadius: 16, borderWidth: 1, borderColor: t.border, borderLeftWidth: 4, borderLeftColor: t.accent },
  glossaryDefHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  glossaryDefTerm: { color: t.accentText, fontSize: 15, fontWeight: '800', flex: 1 },
  glossaryDefClose: { color: t.textMuted, fontSize: 16, fontWeight: '700', paddingHorizontal: 4 },
  glossaryDefText: { color: t.textPrimary, fontSize: 14, lineHeight: 21 },
  faqMoreBtn: { paddingVertical: 12, alignItems: 'center', borderTopWidth: 1, borderTopColor: t.border },
  // Carded to match the other sections (was a bare padded block that ran into Share above).
  followUpSection: { marginHorizontal: 16, marginBottom: 16, padding: 16, backgroundColor: t.surface, borderRadius: 22, borderWidth: 1, borderColor: t.border },
  // Off-season educational ask block
  learnBlock: { marginTop: 8, paddingHorizontal: 16 },
  learnPrompt: { textAlign: 'center', marginTop: 4 },
  // Header status chip (small).
  // Empty-state body CTA (enlarged, full-width, centered).
  learnCtaPill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, alignSelf: 'stretch', backgroundColor: t.accent + '22', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 999, borderWidth: 1, borderColor: t.accent + '55' },
  learnBadge: { alignSelf: 'flex-start', backgroundColor: t.accent, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, marginBottom: 8 },
  learnBadgeText: { color: t.onAccent, fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  learnExplainer: { textAlign: 'center', marginTop: 12, marginBottom: 12 },
  tournamentCard: { marginHorizontal: 16, marginBottom: 10, gap: 6 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },

  // Live-tennis (single-scroll page): inline filter row + a bounded internally-scrolling match-list card.
  tFilterRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 10 },
  tFilterWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, paddingVertical: 10 },
  myTeamsRow: { flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 8 },
  filterGutter: { paddingHorizontal: SPACE.gutter },
  myTeamsChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    backgroundColor: t.surface, borderWidth: 1, borderColor: t.border,
  },
  tFilterChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border },
  tFilterChipActive: { backgroundColor: t.accent, borderColor: t.accent },
  tFilterChipText: { color: t.textSecondary },
  tFilterChipTextActive: { color: '#ffffff' },
  rugbyEmptyLeague: { paddingHorizontal: 16, paddingVertical: 28, alignItems: 'center' },
  // Bounded "match list" well — subtle surfaceAlt band + hairline edges, clips its inner scroll so it
  // reads as a distinct compact list region within the page (inner tMatchCards keep their own chrome).
  // Transparent bounded list — the dark-blue tMatchCards show directly on the page bg (distinct cards,
  // not a flat band); keeps the internal scroll so the list stays compact.
  tListCard: { maxHeight: 340, overflow: 'hidden' },
  // Light-blue handle divider — section break between the match list and the detail card below.
  tListDivider: { height: StyleSheet.hairlineWidth, alignSelf: 'stretch', backgroundColor: t.border, marginTop: 8, marginBottom: 10 },
  tCurrentSelLabel: { marginBottom: 8, marginHorizontal: 16 },

  // Live-tennis match selector — VERTICAL stacked cards mirroring GameCard (topRow/matchup tokens).
  tMatchCard: { marginHorizontal: 16, marginBottom: 12, padding: 14, borderRadius: 22, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border },
  tMatchCardSel: { borderColor: t.accent, borderWidth: 2 },           // selected → accent border (GameCard pattern)
  tTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  tLiveBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tLiveText: { fontSize: 10, letterSpacing: 1 },
  tStatusDetail: { fontSize: 10, letterSpacing: 0.5, marginLeft: 2 },
  tLeague: { fontSize: 11, flex: 1, textAlign: 'right', marginLeft: 8 },
  tCaption: { fontSize: 11, marginTop: -2, marginBottom: 8 }, // round · court
  tMatchup: { gap: 6 },                                                // two teamRows, 6px gap (GameCard.matchup)
  tTeamRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tTeamLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 7, marginRight: 8 },
  tServeDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: t.accent },   // serve cue (same as TennisLiveCard)
  tServeDotSpacer: { width: 7, height: 7 },                            // keep names aligned when not serving
  tFlag: { width: 22, height: 16, borderRadius: 2 },                   // mirrors GameCard logo treatment (contain)
  tFlagSpacer: { width: 22, height: 16 },                              // reserve space when a flag is absent
  tSeed: { fontSize: 13 },      // ESPN-style "(4)" before the name
  tTeamName: { flexShrink: 1 },
  tSetScores: { flexDirection: 'row', gap: 6 },
  tSetCell: { width: 18, textAlign: 'center', fontSize: 20, lineHeight: 22 },
  // Scheduled-game "hasn't started yet" card (Bug 1) — neutral navy surface; the future
  // Live Now card can sit alongside this in the same slot.
  chipsWrap: { gap: 8 },                          // column of rows; 8px gap between the two rows
  chipRow: { flexDirection: 'row', gap: 8 },      // two chips per row, 8px gap between them
  chip: { flex: 1, flexDirection: 'row', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, alignItems: 'center', justifyContent: 'center' },
  chipActive: { backgroundColor: t.surfaceActive, borderColor: t.accent },
  askHint: { fontSize: 12, lineHeight: 16, marginTop: 12 },
  // Free-tier caps — subtle indicator + the graceful "keep going" blocked states (brand
  // navy/orange; celebratory, not error-toned). Shared orange CTA → RC drop-in paywall.
  // Scarcity pill — amber, padded, self-aligned so it hugs its content (not full-width). Static
  // for now; count-aware urgency (color shift as N→0) is banked for a later pass.
  capPill: {
    alignSelf: 'center', marginTop: 12,
    paddingVertical: 6, paddingHorizontal: 14, borderRadius: 999,
    backgroundColor: 'rgba(245,166,35,0.14)', borderWidth: 1, borderColor: 'rgba(245,166,35,0.40)',
  },
  capPillText: { color: '#F5A623', letterSpacing: 0.2 },
  // 2.0 view parts.
  hidden: { display: 'none' },
  folded: { height: 0, overflow: 'hidden', opacity: 0 },
  gameBlock: { marginHorizontal: SPACE.gutter, marginBottom: 16 },
  heroOpenRow: { marginHorizontal: 16, marginTop: -4, marginBottom: 18 },
  capTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  capInline: { marginTop: 12, padding: 14, backgroundColor: t.surfaceAlt, borderRadius: 16, borderWidth: 1, borderColor: t.border },
  askRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  askInput: { flex: 1, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, color: t.textPrimary, fontSize: 14, fontFamily: FONT.text },
  askSend: { width: 44, height: 44, borderRadius: 12, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' },
  askSendDisabled: { backgroundColor: t.surfaceAlt, borderWidth: 1, borderColor: t.border },
  thinkingRow: { marginTop: 16, alignItems: 'center' },
});