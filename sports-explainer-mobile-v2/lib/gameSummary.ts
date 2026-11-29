// SportsWise 2.0 game data (docs/DESIGN-2.0.md, "2a. Data and parts"). One read of the ESPN game
// summary, the same endpoint lib/api.ts already reads for scoring plays and play-by-play, parsed by
// PURE functions into what the Game screen shows: score by period, team stats, player leaders, the
// win-chance line with its biggest swings, and how much each scoring play moved the win chance.
// No React, no React Native: scripts/test-gamesummary.mjs runs it against saved real summaries.
//
// What ESPN's summary carries for football (checked on real games, 2026-11-28):
//  - header.competitions[0]: status.type.state ('pre' | 'in' | 'post'), status.period,
//    status.displayClock; competitors[] with homeAway, score, winner, linescores[].displayValue,
//    record[] ({type 'total', summary '9-2'}), team { abbreviation, displayName, name, color,
//    alternateColor } (colours are hex without '#').
//  - gameInfo.venue.fullName, gameInfo.attendance.
//  - boxscore.teams[].statistics[] { name, displayValue }: '458', '7-14', '4-25', '29:27'.
//  - boxscore.players[].statistics[] categories passing / rushing / receiving with labels[] and
//    athletes[].stats[] in the same order.
//  - leaders[] per team: categories passingYards, rushingYards, receivingYards.
//  - winprobability[] { homeWinPercentage 0..1, playId }, oldest first. The clock for each playId
//    comes from drives.previous[].plays[] (plus drives.current while a game is live): id,
//    period.number, clock.displayValue, homeScore, awayScore. scoringPlays[] ids match.
//  - College football (cfb) has the same shape. It has no yardsPerPlay, sacksYardsLost, TGTS or
//    RTG, and its overtime periods have no running clock (every play reads 0:00).
//
// What it carries for basketball (checked 2026-11-28 on NBA 401909318 Bulls at Hornets, WNBA
// 401918311 Dream at Valkyries and men's college 401920544 Creighton at Gonzaga, won in overtime):
//  - the same header and gameInfo. Team objects have no shortDisplayName (team.name is "Bulls").
//  - boxscore.teams[].statistics[] names fieldGoalPct, threePointFieldGoalPct, freeThrowPct
//    ('50', a whole percent), totalRebounds, assists, turnovers, pointsInPaint, fastBreakPoints,
//    largestLead (plus totalTurnovers, which also counts team turnovers; not used).
//  - boxscore.players[].statistics[] is ONE category with no name: labels MIN PTS FG 3PT FT REB
//    AST TO STL BLK OREB DREB PF and, NBA and WNBA only, +/-.
//  - leaders[] per team: categories points, assists, rebounds.
//  - winprobability[] as football, but the plays are a flat plays[] (no drives), every made basket
//    has scoringPlay true, and there is no scoringPlays[]. Under a minute the clock reads '45.7'.
//  - NBA quarters are 12 minutes, WNBA 10; college plays two 20-minute halves. Overtime is 5
//    minutes in all three.
//
// What it carries for hockey (checked 2026-11-28 on NHL 401892806 Rangers at Blackhawks, 401892755
// Blackhawks at Flames won in overtime, 401892797 Utah at Predators won in a shootout):
//  - the same header and gameInfo. Linescores per period; overtime is period 4 and the shootout
//    period 5, where the shootout winner gets 1 (so the columns still add up to the final).
//    status.type.shortDetail reads "Final/OT" or "Final/SO".
//  - boxscore.teams[].statistics[] names shotsTotal (shots on goal), powerPlayGoals and
//    powerPlayOpportunities, faceoffPercent ('51.9'), hits, blockedShots, penaltyMinutes,
//    giveaways, takeaways (plus powerPlayPct, faceoffsWon, shootoutGoals, ...; not used).
//  - boxscore.players[].statistics[] categories forwards, defenses, skaters (empty) with labels
//    G A S +/- TOI ... (no points column: PTS is G + A), and goalies with SA SV SV% TOI.
//  - leaders[] per team: goals, assists, points.
//  - NO winprobability and NO scoringPlays. Plays are a flat plays[] whose clock counts UP
//    (time played in the period, "4:23"); shootout attempts all read 0:00.
//  - Regular season: three 20-minute periods, a 5-minute overtime, then a shootout.
//
// What it carries for baseball (checked 2026-11-28 on the 2026 World Series: MLB 401908046 Game 5,
// Brewers 4 at Rays 1, and 401908045 Game 4, Rays 4 Brewers 3 in 12 innings):
//  - the same header; competitors also carry hits and errors (the R H E line). One linescore
//    per inning played, extras included; a home team that did not bat in the 9th has 8.
//  - boxscore.teams[].statistics[] is GROUPED: batting / pitching / fielding, each with stats[]
//    { name, displayValue }. Team left on base and hitting with runners in scoring position are
//    in boxscore.teams[].details[] (battingDetails: teamLOB '5', teamRISP '3-8 (names...)').
//  - boxscore.players[].statistics[] categories have no name, only type: batting (H-AB AB R H RBI
//    HR BB K ...) and pitching (IP H R ER BB K HR ...), with starter true/false and, for a
//    pitcher with a decision, notes [{ type 'pitchingDecision', text 'W, 2-0' | 'S, 5' }].
//  - no leaders[]. winprobability[] has one entry per completed at-bat; its playId is the plate
//    appearance's result play in plays[] (period { type 'Top' | 'Bottom', number }, no clock).
//    No scoringPlays[]: scoring plays are the plays with scoringPlay true, and they are in the
//    win-chance list, so each score has a win-chance change.
//
// What it carries for soccer (checked 2026-11-28 on Premier League 401879226 Man Utd 0 Brentford 4,
// LaLiga 401882804 Barcelona 3 Villarreal 2 (an own goal), Serie A 401875008, Bundesliga 401884732,
// MLS 401933723 (in progress, 90'+4') and 760067 (2025 playoffs, straight to penalties), and the
// 2026 World Cup final 760517 Spain 1 Argentina 0 after extra time and 760489 Germany 1 Paraguay 1,
// Paraguay on penalties):
//  - the same header and gameInfo. status.type.name STATUS_FIRST_HALF / STATUS_SECOND_HALF while
//    running, with displayClock and shortDetail both the running minute ("35'", "90'+4'");
//    STATUS_FULL_TIME "FT", STATUS_FINAL_AET "AET", STATUS_FINAL_PEN "FT-Pens" when it is over.
//    Attendance is 0 where ESPN has none (LaLiga, Serie A, Bundesliga, MLS here).
//  - linescores: one per half. A match that went past 90 minutes has five: the two halves, the two
//    halves of extra time, then the shootout. They read 0 0 for extra time even when none was
//    played (MLS 760067), so extra time is judged from keyEvents in periods 3 and 4. The shootout
//    score is also competitors[].shootoutScore.
//  - record[] {type 'total', summary '5-5-2'} is wins, draws, losses, in league play only (empty
//    in MLS playoffs and at the World Cup). standings[] has the table; not used.
//  - boxscore.teams[].statistics[] names possessionPct ('59.2'), totalShots, shotsOnTarget,
//    wonCorners, foulsCommitted, offsides, yellowCards, redCards, saves (plus passing, crossing and
//    tackling numbers; not used).
//  - NO boxscore.players. Player numbers are in rosters[].roster[] (starter, subbedIn, position,
//    stats[] by abbreviation: G, A, OG, SV, GA, ...; SV only for goalkeepers). Goals with their
//    minute are keyEvents[] with scoringPlay true: type.type 'goal', 'goal---header',
//    'penalty---scored', 'own-goal'; clock.displayValue "19'", "90'+1'"; participants[0] the
//    scorer, [1] the assist where there is one; team is the side the goal counts for (so an own
//    goal names the other side). Shootout kicks are not in keyEvents.
//  - leaders[] categories totalShots, accuratePasses, defensiveInterventions, saves; not used.
//  - NO winprobability, NO scoringPlays.
//
// Every part returns null when its data is missing, and the screen leaves that part out.

// ESPN's summary JSON has no published types, so it is read as `any` and every field is checked.
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Sport } from './api';
import { flattenSummaryPlays } from './scoringPlays';
import type { MatchEvent } from './matchTimeline';

// ---------- exported types ----------

export type GameState = 'pre' | 'in' | 'post';
export type Side = 'home' | 'away';

export interface SummaryTeam {
  side: Side;
  id: string;
  abbr: string;
  /** "Chicago Bears" */
  name: string;
  /** "Bears" */
  shortName: string;
  /** The team's crest (a picture address), when the data has one. Drawn by the score poster. */
  logo?: string;
  /** '#RRGGBB' or null. Use components/live2/teamColor.ts before drawing it. */
  color: string | null;
  altColor: string | null;
  score: number | null;
  /** A score that is not one number (cricket's "245/6"), shown as written. Only set by
   *  headerFromGame; summary-parsed teams never have it. */
  scoreText?: string;
  /** Points in each period, overtime included. null where ESPN gave no number. */
  periods: (number | null)[];
  /** Overall record, "9-2". */
  record: string | null;
  winner: boolean;
  /** Baseball only: the H and E of the R H E line. Unset for every other sport. */
  hits?: number | null;
  errors?: number | null;
  /** Soccer only: goals in the penalty shootout. Unset when there was none. */
  shootout?: number | null;
}

export interface ScoreHeader {
  state: GameState;
  completed: boolean;
  /** ESPN's own status line ("Final", "Final/OT", "6:41 - 4th Quarter"). English. */
  statusDetail: string;
  /** ESPN's status name ("STATUS_IN_PROGRESS", "STATUS_HALFTIME", "STATUS_END_PERIOD", ...). '' when
   *  unknown (a poster built from the scoreboard). */
  statusName: string;
  period: number | null;
  clock: string | null;
  /** One label per period column: '1' '2' '3' '4' then 'OT', '2OT', ... */
  periodLabels: string[];
  away: SummaryTeam;
  home: SummaryTeam;
  venue: string | null;
  attendance: number | null;
}

export type TeamStatKey =
  // football
  | 'totalYards' | 'yardsPerPlay' | 'thirdDownEff' | 'rushingYards' | 'netPassingYards'
  | 'totalPenaltiesYards' | 'sacksYardsLost' | 'turnovers' | 'possessionTime'
  // basketball ('turnovers' is shared)
  | 'fieldGoalPct' | 'threePointFieldGoalPct' | 'freeThrowPct' | 'totalRebounds' | 'assists'
  | 'pointsInPaint' | 'fastBreakPoints' | 'largestLead'
  // hockey
  | 'shotsOnGoal' | 'powerPlay' | 'faceoffPct' | 'hockeyHits' | 'blockedShots' | 'penaltyMinutes'
  | 'giveaways' | 'takeaways'
  // baseball
  | 'baseHits' | 'errors' | 'leftOnBase' | 'battingStrikeouts' | 'walks' | 'homeRuns' | 'risp'
  // soccer
  | 'possessionPct' | 'totalShots' | 'shotsOnTarget' | 'corners' | 'fouls' | 'offsides'
  | 'yellowCards' | 'redCards' | 'saves';

export interface TeamStatRow {
  key: TeamStatKey;
  /** ESPN's English label, a fallback only. Screens show the translated label from lib/strings.ts. */
  label: string;
  /** The values exactly as ESPN shows them: '458', '7-14', '4-25', '29:27'. */
  away: string;
  home: string;
  /** Numbers for the bars (yards, a rate, seconds). */
  awayValue: number;
  homeValue: number;
  /** Fewer is better (penalties, sacks, turnovers). */
  lowerIsBetter: boolean;
}

export type LeaderCategory = 'passing' | 'rushing' | 'receiving' | 'points' | 'rebounds' | 'assists'
  // hockey ('points' is shared with basketball)
  | 'goals' | 'goalie'
  // baseball
  | 'batting' | 'starter' | 'relief'
  // soccer ('goals' and 'assists' are shared): an own goal's player, a goalkeeper
  | 'ownGoal' | 'keeper';

export interface PlayerStat {
  /** ESPN's column label: 'C/ATT', 'YDS', 'TD', 'INT', 'CAR', 'TGTS', ... */
  label: string;
  value: string;
}

export interface PlayerLeader {
  athleteId: string;
  name: string;
  shortName: string;
  position: string | null;
  side: Side;
  teamAbbr: string;
  category: LeaderCategory;
  stats: PlayerStat[];
}

export interface WinChancePoint {
  playId: string;
  /** Seconds into the game. Regulation runs 0..3600; overtime continues after it. */
  seconds: number;
  /** Home team's chance to win, 0..100, one decimal. */
  homePct: number;
  awayScore: number;
  homeScore: number;
  period: number;
  /** "8:20" as ESPN shows it. '' in baseball. */
  clock: string;
  /** Baseball only: the half of the inning. */
  half?: 'top' | 'bottom';
  /** ESPN's scoringPlay flag (every made basket in basketball). */
  scoring: boolean;
  /** ESPN's play type ("Rushing Touchdown") and play text. English data, may be empty. */
  type: string;
  text: string;
}

export interface WinChanceSwing {
  playId: string;
  /** Index of the point in WinChanceSeries.points. */
  index: number;
  seconds: number;
  period: number;
  clock: string;
  half?: 'top' | 'bottom';
  /** Home percent before and after the play. */
  before: number;
  after: number;
  /** after - before, in home percentage points. */
  delta: number;
  /** The play scored (ESPN's scoringPlay flag). */
  scoring: boolean;
  type: string;
  text: string;
}

export interface WinChanceSeries {
  points: WinChancePoint[];
  /** Up to three biggest single-play swings of at least SWING_MIN_POINTS, biggest first. */
  swings: WinChanceSwing[];
  /** Draw a dot for every score. False for basketball, where every basket scores. */
  scoreDots: boolean;
  /** Full length of the game on the x axis: regulation plus each overtime period. */
  endSeconds: number;
  /** Seconds of the last point (the latest play while a game is live). */
  lastSeconds: number;
  /** False while the game is in progress: the series stops at the latest play. */
  complete: boolean;
  /** One entry per overtime period: where it starts on the x axis and its label. */
  overtime: { period: number; startSeconds: number; label: string }[];
}

export interface ScoringChance {
  playId: string;
  seconds: number;
  period: number;
  clock: string;
  half?: 'top' | 'bottom';
  side: Side | null;
  teamAbbr: string;
  text: string;
  awayScore: number;
  homeScore: number;
  /** Home percent just before and just after the score. */
  before: number;
  after: number;
  /** How much the score moved the SCORING team's chance, in points (can be negative). */
  gain: number;
}

export interface GameSummary {
  sport: Sport;
  eventId: string;
  header: ScoreHeader | null;
  teamStats: TeamStatRow[] | null;
  leaders: PlayerLeader[] | null;
  winChance: WinChanceSeries | null;
  scoringChances: ScoringChance[] | null;
  /** Soccer only: goals, cards, substitutions and missed penalties from ESPN's key events, for the
   *  Match Timeline when the server sent none. */
  timeline?: MatchEvent[];
}

// ---------- per-sport config ----------

type ValueKind = 'number' | 'made' | 'ratio' | 'second' | 'clock';
// made:   '4-33'  -> 4   (the first number: sacks taken)
// ratio:  '7-14'  -> 0.5 (converted / faced)
// second: '4-25'  -> 25  (the second number: penalty yards)
// clock:  '29:27' -> 1767 seconds

/** One team stat row. `name` is ESPN's stat name when it differs from the key. Where it is read:
 *  by default boxscore.teams[].statistics[] (football, basketball, hockey); `group` reads the
 *  stats[] of that statistics group (baseball's 'batting', 'fielding'); `details` reads
 *  boxscore.teams[].details[].stats[] (baseball's teamLOB, teamRISP). `pair` builds the value
 *  from two stats as "a/b" (hockey's power play: goals out of chances). */
interface StatSpec {
  key: TeamStatKey;
  kind: ValueKind;
  lowerIsBetter?: boolean;
  name?: string;
  group?: string;
  details?: boolean;
  pair?: [string, string];
}

/** How a leader is chosen:
 *  - 'leaders' (default): ESPN's leaders[] category `leaderName`, top entry, line from `box`.
 *  - 'mostToi': the athlete in `box` with the most time on ice (hockey's goalie).
 *  - 'topHitter': the batter with the most hits, then RBI, HR and runs (baseball, no leaders[]).
 *  - 'starter': the starting pitcher.
 *  - 'relief': a pitcher who did not start but was credited with the win or the save.
 *  `box` lists the boxscore.players categories the line can be read from, by name, or by type
 *  where a category has no name ('' for basketball's one unnamed category). */
type LeaderPick = 'leaders' | 'mostToi' | 'topHitter' | 'starter' | 'relief';
interface LeaderSpec {
  category: LeaderCategory;
  leaderName?: string;
  box: string[];
  labels: string[];
  pick?: LeaderPick;
  /** Skip this leader when the same athlete is already shown for that team (hockey: the goals
   *  leader is usually also the points leader, with the same line). */
  dedupe?: boolean;
}

interface SportConfig {
  path: string;
  regulationPeriods: number;
  periodSeconds: number;
  /** "Q" for quarters, "H" for college basketball's halves (clock labels and the chart axis). */
  periodPrefix: string;
  /** Overtime has a running clock (NFL) or none (college, every play reads 0:00). */
  timedOvertime: boolean;
  /** The play clock counts up from 0:00 (hockey) instead of down. */
  clockUp?: boolean;
  /** Baseball: no clock. The chart is laid out by half-inning, each half equal width. */
  innings?: boolean;
  /** Soccer: halves, a running minute, extra time and penalties. Its header and players are read
   *  by their own parsers (parseSoccerHeader, parseSoccerPlayers). */
  soccer?: boolean;
  /** No scoringPlays[] list: the scoring plays are the plays flagged scoringPlay (baseball). */
  scoringFromPlays?: boolean;
  /** Fixed length of a timed overtime period. Unset: football's rule (10:00 unless a clock shows
   *  a full 15:00 period). */
  overtimeSeconds?: number;
  /** x-axis width given to an untimed overtime period. */
  untimedOvertimeSeconds: number;
  /** Dots for scores on the chart (football yes, basketball no: every basket scores). */
  scoreDots: boolean;
  /** The play text of a score reads as plain words ("Coby White makes 26-foot three point
   *  jumper"), not a clock and formation line, so it can name a turning point. */
  cleanPlayText: boolean;
  teamStats: StatSpec[];
  leaders: LeaderSpec[];
}

const FOOTBALL_STATS: StatSpec[] = [
  { key: 'totalYards', kind: 'number' },
  { key: 'yardsPerPlay', kind: 'number' },
  { key: 'thirdDownEff', kind: 'ratio' },
  { key: 'rushingYards', kind: 'number' },
  { key: 'netPassingYards', kind: 'number' },
  { key: 'totalPenaltiesYards', kind: 'second', lowerIsBetter: true },
  { key: 'sacksYardsLost', kind: 'made', lowerIsBetter: true },
  { key: 'turnovers', kind: 'number', lowerIsBetter: true },
  { key: 'possessionTime', kind: 'clock' },
];

const FOOTBALL_LEADERS: LeaderSpec[] = [
  { category: 'passing', leaderName: 'passingYards', box: ['passing'], labels: ['C/ATT', 'YDS', 'TD', 'INT', 'SACKS', 'RTG'] },
  { category: 'rushing', leaderName: 'rushingYards', box: ['rushing'], labels: ['CAR', 'YDS', 'AVG', 'TD', 'LONG'] },
  { category: 'receiving', leaderName: 'receivingYards', box: ['receiving'], labels: ['REC', 'YDS', 'TD', 'TGTS', 'LONG'] },
];

// Basketball: the allowlist in the order Anthony set (2026-11-28). Each row only shows when the
// payload has it for both teams.
const BASKETBALL_STATS: StatSpec[] = [
  { key: 'fieldGoalPct', kind: 'number' },
  { key: 'threePointFieldGoalPct', kind: 'number' },
  { key: 'freeThrowPct', kind: 'number' },
  { key: 'totalRebounds', kind: 'number' },
  { key: 'assists', kind: 'number' },
  { key: 'turnovers', kind: 'number', lowerIsBetter: true },
  { key: 'pointsInPaint', kind: 'number' },
  { key: 'fastBreakPoints', kind: 'number' },
  { key: 'largestLead', kind: 'number' },
];

// A label the payload lacks (college has no +/-) is simply left out of the line.
const BASKETBALL_LEADERS: LeaderSpec[] = [
  { category: 'points', leaderName: 'points', box: [''], labels: ['PTS', 'FG', '3PT', 'FT', 'MIN'] },
  { category: 'rebounds', leaderName: 'rebounds', box: [''], labels: ['REB', 'OREB', 'DREB', 'BLK', '+/-'] },
  { category: 'assists', leaderName: 'assists', box: [''], labels: ['AST', 'TO', 'STL', 'PTS', '+/-'] },
];

// Hockey: the allowlist in the order Anthony set (2026-11-28).
const HOCKEY_STATS: StatSpec[] = [
  { key: 'shotsOnGoal', name: 'shotsTotal', kind: 'number' },
  { key: 'powerPlay', pair: ['powerPlayGoals', 'powerPlayOpportunities'], kind: 'made' },
  { key: 'faceoffPct', name: 'faceoffPercent', kind: 'number' },
  { key: 'hockeyHits', name: 'hits', kind: 'number' },
  { key: 'blockedShots', kind: 'number' },
  { key: 'penaltyMinutes', kind: 'number', lowerIsBetter: true },
  { key: 'giveaways', kind: 'number', lowerIsBetter: true },
  { key: 'takeaways', kind: 'number' },
];

// Each team's points leader (and its goals leader when that is someone else): goals, assists,
// points (G + A, worked out here: ESPN's box has no points column), shots, plus-minus, time on
// ice. Then the goalie who played the most.
const SKATER_BOX = ['forwards', 'defenses', 'skaters'];
const SKATER_LABELS = ['G', 'A', 'PTS', 'S', '+/-', 'TOI'];
const HOCKEY_LEADERS: LeaderSpec[] = [
  { category: 'points', leaderName: 'points', box: SKATER_BOX, labels: SKATER_LABELS },
  { category: 'goals', leaderName: 'goals', box: SKATER_BOX, labels: SKATER_LABELS, dedupe: true },
  { category: 'goalie', pick: 'mostToi', box: ['goalies'], labels: ['SV', 'SA', 'SV%'] },
];

// Baseball: batting stats come from the team's batting group, errors from fielding, left on base
// and runners in scoring position from the batting details.
const BASEBALL_STATS: StatSpec[] = [
  { key: 'baseHits', name: 'hits', group: 'batting', kind: 'number' },
  { key: 'errors', group: 'fielding', kind: 'number', lowerIsBetter: true },
  { key: 'leftOnBase', name: 'teamLOB', details: true, kind: 'number' },
  { key: 'battingStrikeouts', name: 'strikeouts', group: 'batting', kind: 'number', lowerIsBetter: true },
  { key: 'walks', group: 'batting', kind: 'number' },
  { key: 'homeRuns', group: 'batting', kind: 'number' },
  { key: 'risp', name: 'teamRISP', details: true, kind: 'ratio' },
];

// DEC is the pitching decision (W, L or S) from the pitcher's notes, where ESPN gives one.
const PITCH_LABELS = ['IP', 'H', 'R', 'ER', 'BB', 'K', 'DEC'];
const BASEBALL_LEADERS: LeaderSpec[] = [
  { category: 'batting', pick: 'topHitter', box: ['batting'], labels: ['H-AB', 'R', 'RBI', 'HR', 'BB', 'K'] },
  { category: 'starter', pick: 'starter', box: ['pitching'], labels: PITCH_LABELS },
  { category: 'relief', pick: 'relief', box: ['pitching'], labels: PITCH_LABELS },
];

// Soccer: the order Anthony set (2026-11-28). Fouls, offsides and cards: fewer is better.
const SOCCER_STATS: StatSpec[] = [
  { key: 'possessionPct', kind: 'number' },
  { key: 'totalShots', kind: 'number' },
  { key: 'shotsOnTarget', kind: 'number' },
  { key: 'corners', name: 'wonCorners', kind: 'number' },
  { key: 'fouls', name: 'foulsCommitted', kind: 'number', lowerIsBetter: true },
  { key: 'offsides', kind: 'number', lowerIsBetter: true },
  { key: 'yellowCards', kind: 'number', lowerIsBetter: true },
  { key: 'redCards', kind: 'number', lowerIsBetter: true },
  { key: 'saves', kind: 'number' },
];

const FOOTBALL_BASE = {
  regulationPeriods: 4, periodSeconds: 900, periodPrefix: 'Q', scoreDots: true, cleanPlayText: false,
  teamStats: FOOTBALL_STATS, leaders: FOOTBALL_LEADERS,
} as const;
const BASKETBALL_BASE = {
  timedOvertime: true, overtimeSeconds: 300, untimedOvertimeSeconds: 0, scoreDots: false, cleanPlayText: true,
  teamStats: BASKETBALL_STATS, leaders: BASKETBALL_LEADERS,
} as const;

const SOCCER_BASE = {
  regulationPeriods: 2, periodSeconds: 2700, periodPrefix: '', timedOvertime: true, overtimeSeconds: 900,
  untimedOvertimeSeconds: 0, scoreDots: true, cleanPlayText: true, soccer: true,
  teamStats: SOCCER_STATS, leaders: [] as LeaderSpec[],
} as const;

/** Baseball has no clock: on the win-chance chart every half-inning gets this many "seconds" of
 *  width, and the at-bats inside it are spread evenly. */
export const HALF_INNING_SECONDS = 300;

const CONFIG: Partial<Record<Sport, SportConfig>> = {
  nfl: { ...FOOTBALL_BASE, path: 'football/nfl', timedOvertime: true, untimedOvertimeSeconds: 0 },
  cfb: { ...FOOTBALL_BASE, path: 'football/college-football', timedOvertime: false, untimedOvertimeSeconds: 240 },
  // Four 12-minute quarters, 5-minute overtimes.
  nba: { ...BASKETBALL_BASE, path: 'basketball/nba', regulationPeriods: 4, periodSeconds: 720, periodPrefix: 'Q' },
  // Four 10-minute quarters, 5-minute overtimes.
  wnba: { ...BASKETBALL_BASE, path: 'basketball/wnba', regulationPeriods: 4, periodSeconds: 600, periodPrefix: 'Q' },
  // Men's college: two 20-minute halves, 5-minute overtimes. Same payload shape, no +/- column.
  cbb: { ...BASKETBALL_BASE, path: 'basketball/mens-college-basketball', regulationPeriods: 2, periodSeconds: 1200, periodPrefix: 'H' },
  // Three 20-minute periods, a 5-minute overtime in the regular season (playoff overtimes are 20),
  // then a shootout. ESPN sends no win-chance series for hockey (checked 2026-11-28), so the
  // chart settings only matter if it ever does.
  nhl: {
    path: 'hockey/nhl', regulationPeriods: 3, periodSeconds: 1200, periodPrefix: 'P', timedOvertime: true,
    overtimeSeconds: 300, untimedOvertimeSeconds: 0, clockUp: true, scoreDots: true, cleanPlayText: true,
    teamStats: HOCKEY_STATS, leaders: HOCKEY_LEADERS,
  },
  // Nine innings, no clock. On the chart each inning is INNING_SECONDS wide (two halves).
  mlb: {
    path: 'baseball/mlb', regulationPeriods: 9, periodSeconds: 2 * HALF_INNING_SECONDS, periodPrefix: '',
    timedOvertime: false, untimedOvertimeSeconds: 2 * HALF_INNING_SECONDS, innings: true, scoringFromPlays: true,
    scoreDots: true, cleanPlayText: true, teamStats: BASEBALL_STATS, leaders: BASEBALL_LEADERS,
  },
  // Soccer: every league key the app reads from ESPN's site API (the leagues in lib/scoreboard.ts
  // SPORT_CONFIG). 'soccer' is MLS. The World Cup is parked until 2030 but its key stays valid.
  // Two 45-minute halves, two 15-minute halves of extra time. ESPN sends no win-chance series
  // for soccer, so the chart settings only matter if it ever does.
  soccer: { ...SOCCER_BASE, path: 'soccer/usa.1' },
  epl: { ...SOCCER_BASE, path: 'soccer/eng.1' },
  laliga: { ...SOCCER_BASE, path: 'soccer/esp.1' },
  seriea: { ...SOCCER_BASE, path: 'soccer/ita.1' },
  bundesliga: { ...SOCCER_BASE, path: 'soccer/ger.1' },
  worldcup: { ...SOCCER_BASE, path: 'soccer/fifa.world' },
};

/** What the Game flow chart and clock labels need to know about a sport. null when unsupported. */
export interface FlowConfig {
  regulationPeriods: number;
  periodSeconds: number;
  periodPrefix: string;
  timedOvertime: boolean;
  cleanPlayText: boolean;
  /** Baseball: moments are half-innings ("Top 7th"), not a period and a clock. */
  innings: boolean;
  /** Soccer: the poster reads a running minute, HT, FT, AET or FT (pens). */
  soccer: boolean;
}
export function flowConfig(sport: Sport): FlowConfig | null {
  const c = CONFIG[sport];
  return c ? {
    regulationPeriods: c.regulationPeriods, periodSeconds: c.periodSeconds, periodPrefix: c.periodPrefix,
    timedOvertime: c.timedOvertime, cleanPlayText: c.cleanPlayText, innings: !!c.innings, soccer: !!c.soccer,
  } : null;
}

/** Sports with a game summary. Everything else gets null. */
export const GAME_SUMMARY_SPORTS: ReadonlySet<Sport> = new Set(Object.keys(CONFIG) as Sport[]);

// ---------- fetch ----------

/** One read of the ESPN summary, parsed. null for an unsupported sport or when ESPN cannot be
 *  read. Never throws. */
export async function fetchGameSummary(sport: Sport, eventId: string): Promise<GameSummary | null> {
  const cfg = CONFIG[sport];
  if (!cfg || !eventId) return null;
  try {
    const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${cfg.path}/summary?event=${encodeURIComponent(eventId)}`);
    if (!res.ok) return null;
    return parseGameSummary(sport, await res.json(), eventId);
  } catch {
    return null;
  }
}

/** Parse a summary body. null for an unsupported sport or a body that is not an object. */
export function parseGameSummary(sport: Sport, data: any, eventId = ''): GameSummary | null {
  const cfg = CONFIG[sport];
  if (!cfg || !data || typeof data !== 'object') return null;
  const header = parseHeader(sport, data);
  const winChance = parseWinChance(sport, data, header);
  return {
    sport,
    eventId,
    header,
    teamStats: parseTeamStats(sport, data),
    leaders: parseLeaders(sport, data),
    winChance,
    scoringChances: parseScoringChances(sport, data, winChance, header),
    timeline: cfg.soccer ? parseSoccerTimeline(data) : undefined,
  };
}

/** ESPN's soccer key events as Match Timeline rows. Only the kinds the timeline draws: goals (own
 *  goals and penalties said so), yellow and red cards, substitutions, missed penalties. Kick-off,
 *  half-time, delays and shootout kicks are left out. The minute is the whole minute ("45'+2'" is
 *  45), as the timeline shows one number. English labels, like the server's own events. */
export function parseSoccerTimeline(data: any): MatchEvent[] {
  const out: MatchEvent[] = [];
  const events: any[] = Array.isArray(data?.keyEvents) ? data.keyEvents : [];
  for (const e of events) {
    const per = Number(e?.period?.number);
    if (e?.shootout === true || (Number.isFinite(per) && per > 4)) continue;
    const kind = String(e?.type?.type ?? e?.type?.text ?? '').toLowerCase();
    const parts: any[] = Array.isArray(e?.participants) ? e.participants : [];
    const name = (i: number): string | undefined => parts[i]?.athlete?.displayName || undefined;
    const m = /\d+/.exec(String(e?.clock?.displayValue ?? ''));
    const base = { minute: m ? Number(m[0]) : undefined, team: e?.team?.displayName || undefined, player: name(0) };
    if (e?.scoringPlay === true) {
      const own = /own/.test(kind), pen = /penalty/.test(kind);
      out.push({ ...base, type: 'Goal', detail: own ? 'own goal' : pen ? 'penalty' : name(1) ? `assist ${name(1)}` : undefined });
    } else if (/penalty/.test(kind) && /(miss|saved)/.test(kind)) {
      out.push({ ...base, type: 'Missed Penalty' });
    } else if (/red/.test(kind)) {
      out.push({ ...base, type: 'Red Card', detail: /yellow/.test(kind) ? 'second yellow' : undefined });
    } else if (/yellow/.test(kind)) {
      out.push({ ...base, type: 'Yellow Card' });
    } else if (/substitution/.test(kind)) {
      out.push({ ...base, type: 'Substitution', detail: name(1) ? `for ${name(1)}` : undefined });
    }
  }
  return out;
}

// ---------- small helpers ----------

function num(v: any): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v.trim() !== '') {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function hex(v: any): string | null {
  if (typeof v !== 'string') return null;
  const s = v.replace(/^#/, '');
  return /^[0-9a-f]{6}$/i.test(s) ? `#${s.toLowerCase()}` : null;
}

/** "8:20" -> 500. Basketball's last minute reads in seconds: "45.7" -> 45.7. null when it reads
 *  as neither. */
export function clockSeconds(clock: any): number | null {
  if (typeof clock !== 'string') return null;
  const t = clock.trim();
  const m = /^(\d{1,2}):(\d{2})(?:\.\d+)?$/.exec(t);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  const s = /^(\d{1,2}(?:\.\d+)?)$/.exec(t);
  return s ? Number(s[1]) : null;
}

/** Column label for a period: '1'..'4', then 'OT', '2OT', ... */
export function periodLabel(period: number, regulationPeriods = 4): string {
  if (period <= regulationPeriods) return String(period);
  const ot = period - regulationPeriods;
  return ot === 1 ? 'OT' : `${ot}OT`;
}

/** "Q4 8:20", "OT 3:12", "2OT" (no clock in untimed overtime). College basketball's halves use
 *  the prefix "H": "H2 4:11". */
export function clockLabel(period: number, clock: string | null, regulationPeriods = 4, timed = true, prefix = 'Q'): string {
  if (period <= regulationPeriods) return clock ? `${prefix}${period} ${clock}` : `${prefix}${period}`;
  const p = periodLabel(period, regulationPeriods);
  return timed && clock ? `${p} ${clock}` : p;
}

/** Seconds into the game for regulation: (period - 1) * 900 + (900 - clock seconds). */
export function regulationSeconds(period: number, clock: string, periodSeconds = 900): number | null {
  const c = clockSeconds(clock);
  if (c === null || period < 1) return null;
  return (period - 1) * periodSeconds + Math.max(0, periodSeconds - c);
}

function sides(data: any): { home: any; away: any } | null {
  const comps: any[] = data?.header?.competitions?.[0]?.competitors;
  if (!Array.isArray(comps)) return null;
  const home = comps.find(c => c?.homeAway === 'home');
  const away = comps.find(c => c?.homeAway === 'away');
  return home && away ? { home, away } : null;
}

// ---------- score header ----------

function team(c: any, side: Side): SummaryTeam {
  const t = c?.team || {};
  const rec: any[] = Array.isArray(c?.record) ? c.record : [];
  const total = rec.find(r => r?.type === 'total') ?? rec[0];
  return {
    side,
    id: String(t.id ?? ''),
    abbr: t.abbreviation || t.shortDisplayName || '',
    name: t.displayName || t.name || t.abbreviation || '',
    shortName: t.shortDisplayName || t.name || t.abbreviation || '',
    logo: t.logo || t.logos?.[0]?.href || undefined,
    color: hex(t.color),
    altColor: hex(t.alternateColor),
    score: num(c?.score),
    periods: (Array.isArray(c?.linescores) ? c.linescores : []).map((l: any) => num(l?.displayValue ?? l?.value)),
    record: typeof total?.summary === 'string' ? total.summary : null,
    winner: c?.winner === true,
  };
}

/** The period column labels for a summary header: '1' '2' '3' 'OT' (and hockey's 'SO'), or plain
 *  inning numbers in baseball. */
function headerPeriodLabels(sport: Sport, cfg: SportConfig, count: number, status: string): string[] {
  if (BOARD_PERIODS[sport]) return boardPeriodLabels(sport, count, status);
  return Array.from({ length: count }, (_, i) => (cfg.innings ? String(i + 1) : periodLabel(i + 1, cfg.regulationPeriods)));
}

export function parseHeader(sport: Sport, data: any): ScoreHeader | null {
  const cfg = CONFIG[sport];
  const s = sides(data);
  if (!cfg || !s) return null;
  const comp = data.header.competitions[0];
  const st = comp?.status || {};
  const type = st.type || {};
  const state: GameState = type.state === 'in' || type.state === 'post' ? type.state : 'pre';
  const away = team(s.away, 'away');
  const home = team(s.home, 'home');
  if (cfg.soccer) soccerPeriods(data, state, type, num(st.period), [[away, s.away], [home, s.home]]);
  if (cfg.innings) {
    // The R H E line. A scheduled game has none.
    for (const [t, c] of [[away, s.away], [home, s.home]] as const) {
      t.hits = state === 'pre' ? null : num(c?.hits);
      t.errors = state === 'pre' ? null : num(c?.errors);
    }
  }
  const cols = cfg.soccer ? away.periods.length
    : Math.max(away.periods.length, home.periods.length, state === 'pre' ? 0 : cfg.regulationPeriods);
  const pad = (p: (number | null)[]) => Array.from({ length: cols }, (_, i) => p[i] ?? null);
  away.periods = pad(away.periods);
  home.periods = pad(home.periods);
  const gi = data?.gameInfo || {};
  const statusDetail: string = type.shortDetail || type.detail || type.description || '';
  return {
    state,
    completed: type.completed === true || state === 'post',
    statusDetail,
    statusName: typeof type.name === 'string' ? type.name : '',
    period: num(st.period),
    clock: typeof st.displayClock === 'string' ? st.displayClock : null,
    periodLabels: cfg.soccer ? soccerPeriodLabels(cols) : headerPeriodLabels(sport, cfg, cols, statusDetail),
    away,
    home,
    venue: typeof gi?.venue?.fullName === 'string' ? gi.venue.fullName : null,
    attendance: num(gi?.attendance),
  };
}

/** Soccer's score table: first half, second half, then one extra-time column when extra time was
 *  played (its two halves added together), so the columns add up to the score. The shootout is not
 *  a column: it goes on team.shootout. Extra time counts as played when ESPN logged anything in
 *  periods 3 or 4, the status says after extra time, or the live period is 3 or 4 (ESPN's five
 *  linescores read 0 0 for extra time even when the match went straight to penalties). No
 *  linescores (before kick-off): no table. Mutates the two teams. */
function soccerPeriods(data: any, state: GameState, type: any, period: number | null, pairs: [SummaryTeam, any][]): void {
  const lines = pairs.map(([, c]) => (Array.isArray(c?.linescores) ? c.linescores : []).map((l: any) => num(l?.displayValue ?? l?.value)));
  const longest = Math.max(...lines.map(l => l.length));
  const events: any[] = Array.isArray(data?.keyEvents) ? data.keyEvents : [];
  const extra = (lines.some(l => (l[2] ?? 0) + (l[3] ?? 0) > 0))
    || events.some(e => { const p = num(e?.period?.number); return p === 3 || p === 4; })
    || type?.name === 'STATUS_FINAL_AET' || /\bAET\b/i.test(String(type?.shortDetail ?? ''))
    || (state === 'in' && period !== null && (period === 3 || period === 4));
  pairs.forEach(([t, c], i) => {
    const l = lines[i];
    if (state === 'pre' || longest === 0) { t.periods = []; return; }
    const p: (number | null)[] = [l[0] ?? null, l[1] ?? null];
    if (extra) p.push(l[2] == null && l[3] == null ? null : (l[2] ?? 0) + (l[3] ?? 0));
    t.periods = p;
    const so = num(c?.shootoutScore) ?? (l.length >= 5 ? l[4] : null);
    const shootoutStatus = type?.name === 'STATUS_FINAL_PEN' || /pen/i.test(String(type?.shortDetail ?? '')) || (state === 'in' && period === 5);
    if (so !== null && shootoutStatus) t.shootout = so;
  });
  // Only a shootout both sides have numbers for.
  if (pairs.some(([t]) => t.shootout === undefined)) pairs.forEach(([t]) => { delete t.shootout; });
}

/** '1' '2' then 'ET'. */
function soccerPeriodLabels(count: number): string[] {
  return ['1', '2', 'ET'].slice(0, Math.max(0, Math.min(3, count)));
}

// ---------- team stats ----------

function statValue(display: string, kind: ValueKind): number | null {
  const pair = /^\s*(\d+(?:\.\d+)?)\s*[-/]\s*(\d+(?:\.\d+)?)\s*$/.exec(display);
  switch (kind) {
    case 'number': return num(display);
    case 'made': return pair ? Number(pair[1]) : num(display);
    case 'second': return pair ? Number(pair[2]) : null;
    case 'ratio': return pair ? (Number(pair[2]) > 0 ? Number(pair[1]) / Number(pair[2]) : 0) : null;
    case 'clock': return clockSeconds(display);
  }
}

export function parseTeamStats(sport: Sport, data: any): TeamStatRow[] | null {
  const cfg = CONFIG[sport];
  const teams: any[] = data?.boxscore?.teams;
  if (!cfg || !Array.isArray(teams)) return null;
  const s = sides(data);
  // boxscore.teams carries homeAway; fall back to matching the header's team ids.
  const pickSide = (side: Side) => teams.find(t => t?.homeAway === side)
    ?? (s ? teams.find(t => String(t?.team?.id ?? '') === String(s[side]?.team?.id ?? '')) : undefined);
  const home = pickSide('home'), away = pickSide('away');
  if (!home || !away) return null;
  const arr = (v: any): any[] => (Array.isArray(v) ? v : []);
  const find = (t: any, spec: StatSpec, name: string): any => {
    if (spec.details) return arr(t?.details).flatMap((g: any) => arr(g?.stats)).find((x: any) => x?.name === name);
    if (spec.group) return arr(arr(t?.statistics).find((g: any) => g?.name === spec.group)?.stats).find((x: any) => x?.name === name);
    return arr(t?.statistics).find((x: any) => x?.name === name);
  };
  const display = (t: any, spec: StatSpec): { text: string; label: string } | null => {
    if (spec.pair) {
      const a = find(t, spec, spec.pair[0]), b = find(t, spec, spec.pair[1]);
      const av = num(a?.displayValue), bv = num(b?.displayValue);
      return av === null || bv === null ? null : { text: `${av}/${bv}`, label: '' };
    }
    const x = find(t, spec, spec.name ?? spec.key);
    if (typeof x?.displayValue !== 'string') return null;
    // Baseball's teamRISP reads "3-8 (Bauers 0-1, Turang 1-1, ...)": keep the team's numbers only.
    const text = x.displayValue.replace(/\s*\(.*$/s, '').trim();
    return text ? { text, label: typeof x.label === 'string' ? x.label : typeof x.displayName === 'string' ? x.displayName : '' } : null;
  };
  const rows: TeamStatRow[] = [];
  for (const spec of cfg.teamStats) {
    const a = display(away, spec), h = display(home, spec);
    if (!a || !h) continue;
    const av = statValue(a.text, spec.kind), hv = statValue(h.text, spec.kind);
    if (av === null || hv === null) continue;
    rows.push({
      key: spec.key,
      label: h.label || a.label || spec.key,
      away: a.text, home: h.text, awayValue: av, homeValue: hv,
      lowerIsBetter: !!spec.lowerIsBetter,
    });
  }
  return rows.length ? rows : null;
}

// ---------- player leaders ----------

/** One athlete's line in a boxscore.players category. */
interface BoxLine {
  id: string;
  athlete: any;
  labels: string[];
  stats: string[];
  starter: boolean;
  notes: any[];
}

/** A pitcher's decision from ESPN's notes ("W, 2-0", "L, 0-1, B, 1", "S, 5"): 'W', 'L' or 'S'.
 *  Holds and blown saves are not decisions here. null when there is none. Pure. */
export function pitchingDecision(notes: any): 'W' | 'L' | 'S' | null {
  for (const n of Array.isArray(notes) ? notes : []) {
    if (n?.type !== 'pitchingDecision' || typeof n?.text !== 'string') continue;
    const d = n.text.trim().split(/[\s,]/)[0].toUpperCase();
    if (d === 'W' || d === 'L') return d;
    if (d === 'S' || d === 'SV') return 'S';
  }
  return null;
}

function lineValue(line: BoxLine, label: string): string | undefined {
  const i = line.labels.indexOf(label);
  if (i >= 0) return line.stats[i];
  if (label === 'PTS') {
    // Hockey's box has no points column: points are goals plus assists.
    const g = num(lineValue(line, 'G')), a = num(lineValue(line, 'A'));
    return g === null || a === null ? undefined : String(g + a);
  }
  if (label === 'DEC') return pitchingDecision(line.notes) ?? undefined;
  return undefined;
}

export function parseLeaders(sport: Sport, data: any): PlayerLeader[] | null {
  const cfg = CONFIG[sport];
  const s = sides(data);
  if (!cfg || !s) return null;
  if (cfg.soccer) return parseSoccerPlayers(data, s);
  const leadersList: any[] = Array.isArray(data?.leaders) ? data.leaders : [];
  if (!leadersList.length && !cfg.leaders.some(l => l.pick && l.pick !== 'leaders')) return null;
  const sideOf = (teamId: string, abbr: string): Side | null => {
    for (const side of ['away', 'home'] as Side[]) {
      const t = s[side]?.team || {};
      if ((teamId && String(t.id ?? '') === teamId) || (abbr && t.abbreviation === abbr)) return side;
    }
    return null;
  };
  // Box score lines by team side and category (by name, and by type where it has one).
  const lines = new Map<string, BoxLine>();
  const byCat = new Map<string, BoxLine[]>();
  for (const t of Array.isArray(data?.boxscore?.players) ? data.boxscore.players : []) {
    const side = sideOf(String(t?.team?.id ?? ''), t?.team?.abbreviation ?? '');
    if (!side) continue;
    for (const cat of Array.isArray(t?.statistics) ? t.statistics : []) {
      const labels: string[] = Array.isArray(cat?.labels) ? cat.labels : [];
      const keys = [...new Set([cat?.name ?? '', ...(typeof cat?.type === 'string' && cat.type ? [cat.type] : [])])];
      for (const a of Array.isArray(cat?.athletes) ? cat.athletes : []) {
        const id = String(a?.athlete?.id ?? '');
        if (!id || !Array.isArray(a?.stats)) continue;
        const line: BoxLine = { id, athlete: a.athlete, labels, stats: a.stats, starter: a?.starter === true, notes: Array.isArray(a?.notes) ? a.notes : [] };
        for (const k of keys) {
          lines.set(`${side}|${k}|${id}`, line);
          const list = byCat.get(`${side}|${k}`) ?? [];
          list.push(line);
          byCat.set(`${side}|${k}`, list);
        }
      }
    }
  }
  const candidates = (side: Side, box: string[]): BoxLine[] => box.flatMap(b => byCat.get(`${side}|${b}`) ?? []);
  const n0 = (line: BoxLine, label: string) => num(lineValue(line, label)) ?? 0;

  const choose = (spec: LeaderSpec, side: Side): BoxLine[] => {
    const pick = spec.pick ?? 'leaders';
    if (pick === 'leaders') {
      const t = leadersList.find((x: any) => sideOf(String(x?.team?.id ?? ''), x?.team?.abbreviation ?? '') === side);
      const cat = (Array.isArray(t?.leaders) ? t.leaders : []).find((c: any) => c?.name === spec.leaderName);
      const top = Array.isArray(cat?.leaders) ? cat.leaders[0] : null;
      const id = String(top?.athlete?.id ?? '');
      if (!id) return [];
      for (const b of spec.box) {
        const line = lines.get(`${side}|${b}|${id}`);
        if (line) return [{ ...line, athlete: top.athlete }];
      }
      return [];
    }
    const list = candidates(side, spec.box);
    if (pick === 'mostToi') {
      const best = list.reduce<BoxLine | null>((m, l) => {
        const t = clockSeconds(lineValue(l, 'TOI')) ?? 0;
        return !m || t > (clockSeconds(lineValue(m, 'TOI')) ?? 0) ? l : m;
      }, null);
      return best && (clockSeconds(lineValue(best, 'TOI')) ?? 0) > 0 ? [best] : [];
    }
    if (pick === 'topHitter') {
      // Most hits, then RBI, then home runs, then runs; on a full tie the earlier batter.
      const best = list.reduce<BoxLine | null>((m, l) => {
        if (!m) return l;
        for (const k of ['H', 'RBI', 'HR', 'R']) {
          const d = n0(l, k) - n0(m, k);
          if (d) return d > 0 ? l : m;
        }
        return m;
      }, null);
      return best ? [best] : [];
    }
    if (pick === 'starter') return list.filter(l => l.starter).slice(0, 1);
    // relief: a pitcher who came on later and got the win or the save.
    return list.filter(l => !l.starter && (pitchingDecision(l.notes) === 'W' || pitchingDecision(l.notes) === 'S'));
  };

  const out: PlayerLeader[] = [];
  for (const spec of cfg.leaders) {
    for (const side of ['away', 'home'] as Side[]) {
      for (const line of choose(spec, side)) {
        if (spec.dedupe && out.some(o => o.side === side && o.athleteId === line.id)) continue;
        const stats: PlayerStat[] = [];
        for (const label of spec.labels) {
          const v = lineValue(line, label);
          if (typeof v === 'string' && v !== '' && v !== '--') stats.push({ label, value: v });
        }
        if (!stats.length) continue;
        const ath = line.athlete || {};
        out.push({
          athleteId: line.id,
          name: ath.displayName || ath.shortName || '',
          shortName: ath.shortName || ath.displayName || '',
          position: ath.position?.abbreviation || null,
          side,
          teamAbbr: s[side]?.team?.abbreviation || '',
          category: spec.category,
          stats,
        });
      }
    }
  }
  return out.length ? out : null;
}

/** Soccer's Players: each goal scorer with the minute of each goal (G, MIN, and A when the
 *  scorer also set one up) and each own goal's player (OG, MIN), in match order of their first
 *  goal; then each player who only set up goals (A); then each goalkeeper who played (SV saves,
 *  GA goals against), away then home. Goals come from
 *  keyEvents (they carry the minute), shootout kicks left out; saves and goals against from the
 *  rosters. Names, positions and sides from the rosters, falling back to the event. null when
 *  there is nothing to show (before kick-off). Pure. */
function parseSoccerPlayers(data: any, s: { home: any; away: any }): PlayerLeader[] | null {
  const arr = (v: any): any[] => (Array.isArray(v) ? v : []);
  const sideOfTeam = (id: any): Side | null => {
    const k = String(id ?? '');
    if (!k) return null;
    return String(s.home?.team?.id ?? s.home?.id ?? '') === k ? 'home' : String(s.away?.team?.id ?? s.away?.id ?? '') === k ? 'away' : null;
  };
  const roster = new Map<string, { side: Side; p: any; stats: Record<string, string> }>();
  for (const r of arr(data?.rosters)) {
    const side: Side | null = r?.homeAway === 'home' || r?.homeAway === 'away' ? r.homeAway : sideOfTeam(r?.team?.id);
    if (!side) continue;
    for (const p of arr(r?.roster)) {
      const id = String(p?.athlete?.id ?? '');
      if (!id) continue;
      const stats: Record<string, string> = {};
      for (const st of arr(p?.stats)) if (typeof st?.abbreviation === 'string' && typeof st?.displayValue === 'string') stats[st.abbreviation] = st.displayValue;
      roster.set(id, { side, p, stats });
    }
  }
  const other = (x: Side): Side => (x === 'home' ? 'away' : 'home');

  interface Line { id: string; side: Side; category: LeaderCategory; athlete: any; position: string | null; goals: string[]; own: string[]; assists: number }
  const lines = new Map<string, Line>();
  const line = (id: string, side: Side, category: LeaderCategory, fallback: any): Line => {
    const k = `${category === 'ownGoal' ? 'og' : 'pl'}|${id}`;
    let l = lines.get(k);
    if (!l) {
      const r = roster.get(id);
      const pos = r?.p?.position?.abbreviation;
      l = { id, side: r?.side ?? side, category, athlete: r?.p?.athlete ?? fallback ?? {}, position: typeof pos === 'string' && pos !== 'SUB' ? pos : null, goals: [], own: [], assists: 0 };
      lines.set(k, l);
    }
    return l;
  };
  for (const e of arr(data?.keyEvents)) {
    const per = num(e?.period?.number);
    if (e?.scoringPlay !== true || e?.shootout === true || (per !== null && per > 4)) continue;
    const parts = arr(e?.participants);
    const scorer = parts[0]?.athlete;
    const sid = String(scorer?.id ?? '');
    const forSide = sideOfTeam(e?.team?.id);
    const minute = typeof e?.clock?.displayValue === 'string' ? e.clock.displayValue.trim() : '';
    const own = /own/i.test(String(e?.type?.type ?? e?.type?.text ?? ''));
    if (sid) {
      if (own) {
        const l = line(sid, roster.get(sid)?.side ?? (forSide ? other(forSide) : 'home'), 'ownGoal', scorer);
        l.own.push(minute);
      } else if (forSide || roster.has(sid)) {
        const l = line(sid, roster.get(sid)?.side ?? forSide!, 'goals', scorer);
        l.goals.push(minute);
      }
    }
    const helper = own ? null : parts[1]?.athlete;
    const hid = String(helper?.id ?? '');
    if (hid && hid !== sid && (forSide || roster.has(hid))) {
      const existing = lines.get(`pl|${hid}`);
      const l = existing ?? line(hid, roster.get(hid)?.side ?? forSide!, 'assists', helper);
      l.assists++;
    }
  }

  const out: PlayerLeader[] = [];
  const push = (l: { id: string; side: Side; athlete: any; position: string | null }, category: LeaderCategory, stats: PlayerStat[]) => {
    if (!stats.length) return;
    const ath = l.athlete || {};
    out.push({
      athleteId: l.id,
      name: ath.displayName || ath.shortName || '',
      shortName: ath.shortName || ath.displayName || '',
      position: l.position,
      side: l.side,
      teamAbbr: s[l.side]?.team?.abbreviation || '',
      category,
      stats,
    });
  };
  const minutes = (m: string[]) => m.filter(Boolean).join(', ');
  // Scorers and own goals first, in match order; then the players who only set goals up.
  for (const l of lines.values()) {
    if (l.category === 'ownGoal') {
      push(l, 'ownGoal', [{ label: 'OG', value: String(l.own.length) }, ...(minutes(l.own) ? [{ label: 'MIN', value: minutes(l.own) }] : [])]);
    } else if (l.goals.length) {
      push(l, 'goals', [{ label: 'G', value: String(l.goals.length) }, ...(minutes(l.goals) ? [{ label: 'MIN', value: minutes(l.goals) }] : []),
        ...(l.assists ? [{ label: 'A', value: String(l.assists) }] : [])]);
    }
  }
  for (const l of lines.values()) {
    if (l.category !== 'ownGoal' && !l.goals.length && l.assists) push(l, 'assists', [{ label: 'A', value: String(l.assists) }]);
  }
  // Goalkeepers who played: the only players with a saves (SV) number.
  for (const side of ['away', 'home'] as Side[]) {
    for (const [id, r] of roster) {
      if (r.side !== side || r.stats.SV === undefined || !(r.p?.starter === true || r.p?.subbedIn === true)) continue;
      const stats: PlayerStat[] = [];
      for (const k of ['SV', 'GA']) if (r.stats[k] !== undefined && r.stats[k] !== '' && r.stats[k] !== '--') stats.push({ label: k, value: r.stats[k] });
      const pos = r.p?.position?.abbreviation;
      push({ id, side, athlete: r.p?.athlete, position: typeof pos === 'string' && pos !== 'SUB' ? pos : null }, 'keeper', stats);
    }
  }
  return out.length ? out : null;
}

// ---------- win chance ----------

/** A play must move the win chance by at least this many percentage points to be a turning
 *  point (Anthony, 2026-11-28: a blowout's "98 to 99" is noise). So a game has 0 to 3. */
export const SWING_MIN_POINTS = 8;

/** The biggest single-play swings of at least `minDelta` points, biggest first, at least `minGap`
 *  game seconds apart so two chips never point at the same moment. */
export function biggestSwings(points: WinChancePoint[], count = 3, minGap = 30, minDelta = SWING_MIN_POINTS): WinChanceSwing[] {
  const all: WinChanceSwing[] = [];
  for (let i = 1; i < points.length; i++) {
    const p = points[i], b = points[i - 1];
    const delta = Math.round((p.homePct - b.homePct) * 10) / 10;
    if (delta === 0 || Math.abs(delta) < minDelta) continue;
    all.push({
      playId: p.playId, index: i, seconds: p.seconds, period: p.period, clock: p.clock, half: p.half,
      before: b.homePct, after: p.homePct, delta, scoring: !!p.scoring, type: p.type, text: p.text,
    });
  }
  all.sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta) || x.index - y.index);
  const picked: WinChanceSwing[] = [];
  for (const s of all) {
    if (picked.length >= count) break;
    if (picked.some(p => Math.abs(p.seconds - s.seconds) < minGap)) continue;
    picked.push(s);
  }
  return picked;
}

export function parseWinChance(sport: Sport, data: any, header?: ScoreHeader | null): WinChanceSeries | null {
  const cfg = CONFIG[sport];
  const wp: any[] = data?.winprobability;
  if (!cfg || !Array.isArray(wp) || wp.length < 2) return null;
  const plays = flattenSummaryPlays(data);
  const byId = new Map<string, any>();
  plays.forEach(p => { if (p?.id != null) byId.set(String(p.id), p); });
  if (cfg.innings) return parseInningsWinChance(cfg, wp, byId, header);

  const R = cfg.regulationPeriods, P = cfg.periodSeconds;
  const regulationEnd = R * P;

  // Overtime layout: for each overtime period, its length on the x axis. A timed period is 10:00
  // (NFL regular season) unless a clock above 10:00 shows it is a full 15:00 period.
  const otPeriods = new Map<number, { length: number; ids: string[] }>();
  for (const p of plays) {
    const per = num(p?.period?.number);
    if (per === null || per <= R) continue;
    const e = otPeriods.get(per) ?? { length: 0, ids: [] };
    if (cfg.timedOvertime && cfg.overtimeSeconds) {
      e.length = cfg.overtimeSeconds;
    } else if (cfg.timedOvertime) {
      const c = clockSeconds(p?.clock?.displayValue) ?? 0;
      e.length = Math.max(e.length, c > 600 ? P : 600);
    } else {
      e.length = cfg.untimedOvertimeSeconds;
    }
    e.ids.push(String(p.id));
    otPeriods.set(per, e);
  }
  const headerPeriods = header ? header.periodLabels.length : 0;
  for (let per = R + 1; per <= headerPeriods; per++) {
    if (!otPeriods.has(per)) otPeriods.set(per, { length: cfg.timedOvertime ? (cfg.overtimeSeconds ?? 600) : cfg.untimedOvertimeSeconds, ids: [] });
  }
  const otStart = new Map<number, number>();
  let cursor = regulationEnd;
  const overtime: WinChanceSeries['overtime'] = [];
  for (const per of [...otPeriods.keys()].sort((a, b) => a - b)) {
    otStart.set(per, cursor);
    overtime.push({ period: per, startSeconds: cursor, label: periodLabel(per, R) });
    cursor += otPeriods.get(per)!.length;
  }
  const endSeconds = cursor;

  const secondsOf = (p: any): number | null => {
    const per = num(p?.period?.number);
    if (per === null || per < 1) return null;
    if (per <= R) {
      if (!cfg.clockUp) return regulationSeconds(per, p?.clock?.displayValue, P);
      const c = clockSeconds(p?.clock?.displayValue);
      return c === null ? null : (per - 1) * P + Math.min(P, c);
    }
    const ot = otPeriods.get(per);
    const start = otStart.get(per);
    if (!ot || start === undefined) return null;
    if (cfg.timedOvertime) {
      const c = clockSeconds(p?.clock?.displayValue);
      if (c === null) return null;
      return start + (cfg.clockUp ? Math.min(ot.length, c) : Math.max(0, ot.length - c));
    }
    // Untimed overtime: spread the period's plays evenly across its width, in order.
    const i = ot.ids.indexOf(String(p.id));
    return start + (ot.ids.length > 1 ? (i / (ot.ids.length - 1)) * ot.length : 0);
  };

  const points: WinChancePoint[] = [];
  for (const w of wp) {
    const p = byId.get(String(w?.playId ?? ''));
    const pct = num(w?.homeWinPercentage);
    if (!p || pct === null) continue; // ESPN's first entry can be a pre-game id with no play
    const seconds = secondsOf(p);
    if (seconds === null) continue;
    const prev = points[points.length - 1];
    points.push({
      playId: String(p.id),
      // Never let the line run backwards (a stray clock correction).
      seconds: prev ? Math.max(prev.seconds, seconds) : seconds,
      homePct: Math.round(Math.max(0, Math.min(1, pct)) * 1000) / 10,
      awayScore: num(p.awayScore) ?? prev?.awayScore ?? 0,
      homeScore: num(p.homeScore) ?? prev?.homeScore ?? 0,
      period: num(p.period?.number) ?? 0,
      clock: typeof p.clock?.displayValue === 'string' ? p.clock.displayValue : '',
      scoring: p.scoringPlay === true,
      type: typeof p.type?.text === 'string' ? p.type.text : '',
      text: typeof p.text === 'string' ? p.text : '',
    });
  }
  if (points.length < 2) return null;

  const last = points[points.length - 1];
  const complete = header ? header.state === 'post' : /end (of )?game/i.test(last.type);
  return {
    points,
    swings: biggestSwings(points),
    scoreDots: cfg.scoreDots,
    endSeconds: Math.max(endSeconds, last.seconds),
    lastSeconds: last.seconds,
    complete,
    overtime,
  };
}

/** Baseball: the chart by half-inning. Half-inning k (0 = top of the 1st) spans
 *  [k, k + 1) x HALF_INNING_SECONDS; its at-bats are spread evenly inside it, the last one at its
 *  end. While a game is live the half in progress leaves room after its latest at-bat. */
function parseInningsWinChance(cfg: SportConfig, wp: any[], byId: Map<string, any>, header?: ScoreHeader | null): WinChanceSeries | null {
  const H = HALF_INNING_SECONDS;
  const raw: { w: any; p: any; inning: number; half: 'top' | 'bottom'; k: number }[] = [];
  for (const w of wp) {
    const p = byId.get(String(w?.playId ?? ''));
    const inning = num(p?.period?.number);
    if (!p || inning === null || inning < 1 || num(w?.homeWinPercentage) === null) continue;
    const half = /^bot/i.test(String(p?.period?.type ?? '')) ? 'bottom' : 'top';
    raw.push({ w, p, inning, half, k: (inning - 1) * 2 + (half === 'bottom' ? 1 : 0) });
  }
  if (raw.length < 2) return null;
  const live = header ? header.state === 'in' : false;
  const lastK = raw[raw.length - 1].k;
  const counts = new Map<number, number>();
  raw.forEach(r => counts.set(r.k, (counts.get(r.k) ?? 0) + 1));
  const seen = new Map<number, number>();
  const points: WinChancePoint[] = [];
  for (const r of raw) {
    const n = counts.get(r.k)!;
    const i = seen.get(r.k) ?? 0;
    seen.set(r.k, i + 1);
    const frac = live && r.k === lastK ? (i + 1) / (n + 1) : (i + 1) / n;
    const prev = points[points.length - 1];
    const seconds = Math.round((r.k + frac) * H * 10) / 10;
    points.push({
      playId: String(r.p.id),
      seconds: prev ? Math.max(prev.seconds, seconds) : seconds,
      homePct: Math.round(Math.max(0, Math.min(1, num(r.w.homeWinPercentage)!)) * 1000) / 10,
      awayScore: num(r.p.awayScore) ?? prev?.awayScore ?? 0,
      homeScore: num(r.p.homeScore) ?? prev?.homeScore ?? 0,
      period: r.inning,
      clock: '',
      half: r.half,
      scoring: r.p.scoringPlay === true,
      type: typeof r.p.type?.text === 'string' ? r.p.type.text : '',
      text: typeof r.p.text === 'string' ? r.p.text : '',
    });
  }
  const R = cfg.regulationPeriods;
  const innings = Math.max(R, header ? header.periodLabels.length : 0, ...raw.map(r => r.inning));
  const overtime: WinChanceSeries['overtime'] = [];
  for (let n = R + 1; n <= innings; n++) overtime.push({ period: n, startSeconds: (n - 1) * 2 * H, label: String(n) });
  const last = points[points.length - 1];
  return {
    points,
    swings: biggestSwings(points),
    scoreDots: cfg.scoreDots,
    endSeconds: innings * 2 * H,
    lastSeconds: last.seconds,
    complete: header ? header.state === 'post' : false,
    overtime,
  };
}

// ---------- scoring plays with their win-chance change ----------

export function parseScoringChances(sport: Sport, data: any, series: WinChanceSeries | null, header?: ScoreHeader | null): ScoringChance[] | null {
  const cfg = CONFIG[sport];
  // Baseball has no scoringPlays[]: its scores are the plays flagged scoringPlay (lib/scoringPlays.ts
  // reads the same plays, so the ids match the Scoring plays list).
  const list: any[] = Array.isArray(data?.scoringPlays) && data.scoringPlays.length
    ? data.scoringPlays
    : cfg?.scoringFromPlays ? flattenSummaryPlays(data).filter((p: any) => p?.scoringPlay === true) : [];
  if (!cfg || !series || !list.length) return null;
  const idx = new Map<string, number>();
  series.points.forEach((p, i) => idx.set(p.playId, i));
  const s = sides(data);
  const out: ScoringChance[] = [];
  let prevAway = 0, prevHome = 0;
  for (const sp of list) {
    const id = String(sp?.id ?? '');
    const i = idx.get(id);
    const awayScore = num(sp?.awayScore) ?? prevAway;
    const homeScore = num(sp?.homeScore) ?? prevHome;
    if (i === undefined || i === 0) { prevAway = awayScore; prevHome = homeScore; continue; }
    const p = series.points[i];
    const before = series.points[i - 1].homePct, after = p.homePct;
    // Who scored: the play's team, else the side whose score went up.
    const abbr = sp?.team?.abbreviation || '';
    const tid = sp?.team?.id != null ? String(sp.team.id) : '';
    let side: Side | null = null;
    if (s) {
      if (abbr && s.home?.team?.abbreviation === abbr) side = 'home';
      else if (abbr && s.away?.team?.abbreviation === abbr) side = 'away';
      else if (tid && String(s.home?.team?.id ?? '') === tid) side = 'home';
      else if (tid && String(s.away?.team?.id ?? '') === tid) side = 'away';
    }
    if (!side) side = homeScore > prevHome ? 'home' : awayScore > prevAway ? 'away' : null;
    const homeGain = Math.round((after - before) * 10) / 10;
    out.push({
      playId: id, seconds: p.seconds, period: p.period, clock: p.clock, half: p.half,
      side,
      teamAbbr: abbr || (side ? (header?.[side].abbr ?? s?.[side]?.team?.abbreviation ?? '') : ''),
      text: typeof sp?.text === 'string' ? sp.text : '',
      awayScore, homeScore, before, after,
      gain: side === 'away' ? -homeGain : homeGain,
    });
    prevAway = awayScore; prevHome = homeScore;
  }
  return out.length ? out : null;
}

// ---------- 2.0 Game view helpers (phase 2b) ----------

/** The fields of a scoreboard game (lib/scoreboard.ts `Game`) the poster adapter reads. Kept as a
 *  structural type so this file does not import the scoreboard module. */
export interface BoardGameLike {
  homeTeam: string;
  awayTeam: string;
  homeTeamFull?: string;
  awayTeamFull?: string;
  homeScore: string;
  awayScore: string;
  homeRecord?: string;
  awayRecord?: string;
  status: string;
  state?: string;
  venue?: string;
  /** The app's sport key ('nhl', 'mlb', ...). Picks the period column labels. */
  sport?: string;
  /** ESPN team colours as '#rrggbb', short names ("Golden Knights") and points per period, where
   *  the scoreboard carries them (see lib/scoreboard.ts). */
  homeColor?: string;
  awayColor?: string;
  homeAltColor?: string;
  awayAltColor?: string;
  homeShort?: string;
  awayShort?: string;
  homeLinescores?: (number | null)[];
  awayLinescores?: (number | null)[];
}

function boardScore(v: string): number | null {
  const s = (v ?? '').trim();
  if (!/^\d+$/.test(s)) return null;
  return Number(s);
}

/** How the scoreboard's period columns are named, per sport. `ot` false: the columns are just
 *  numbered (baseball's extra innings are innings 10, 11, ...). Sports not listed get no table. */
const BOARD_PERIODS: Record<string, { regulation: number; ot: boolean }> = {
  nfl: { regulation: 4, ot: true }, cfb: { regulation: 4, ot: true },
  nba: { regulation: 4, ot: true }, wnba: { regulation: 4, ot: true }, cbb: { regulation: 2, ot: true },
  nhl: { regulation: 3, ot: true },
  mlb: { regulation: 9, ot: false },
};

/** Column labels for a scoreboard game's periods. NHL: period 5 of a game ESPN marks "/SO" is the
 *  shootout ("SO"), checked on 2026-11-21 finals such as 401892764. Pure. */
export function boardPeriodLabels(sport: string | undefined, count: number, status = ''): string[] {
  const cfg = sport ? BOARD_PERIODS[sport] : undefined;
  if (!cfg || count <= 0) return [];
  return Array.from({ length: count }, (_, i) => {
    const per = i + 1;
    if (!cfg.ot) return String(per);
    if (sport === 'nhl' && per === 5 && /\bSO\b|shootout/i.test(status)) return 'SO';
    return periodLabel(per, cfg.regulation);
  });
}

/** A poster header built from the game the Live screen already has, for a sport with no summary
 *  data (or before the summary has loaded). Team colours, short names and the score by period come
 *  from the scoreboard where it carries them; without them the poster leaves those parts out. Pure. */
export function headerFromGame(g: BoardGameLike): ScoreHeader {
  const state: GameState = g.state === 'in' || g.state === 'post' ? g.state : 'pre';
  const completed = state === 'post';
  const away = boardScore(g.awayScore), home = boardScore(g.homeScore);
  // Score by period: only once the game has started, for a sport with named columns, and only
  // when the scoreboard gave numbers. Padded to regulation like the summary header.
  const lines = { home: Array.isArray(g.homeLinescores) ? g.homeLinescores : [], away: Array.isArray(g.awayLinescores) ? g.awayLinescores : [] };
  const reg = g.sport ? BOARD_PERIODS[g.sport]?.regulation ?? 0 : 0;
  const played = Math.max(lines.home.length, lines.away.length);
  const cols = state === 'pre' || !reg || played === 0 ? 0 : Math.max(played, reg);
  const periodLabels = boardPeriodLabels(g.sport, cols, g.status);
  const team = (side: Side): SummaryTeam => {
    const isHome = side === 'home';
    const score = isHome ? home : away;
    const other = isHome ? away : home;
    const line = isHome ? lines.home : lines.away;
    return {
      side,
      id: '',
      abbr: isHome ? g.homeTeam : g.awayTeam,
      name: (isHome ? g.homeTeamFull : g.awayTeamFull) || (isHome ? g.homeTeam : g.awayTeam),
      shortName: (isHome ? g.homeShort : g.awayShort) || '',
      color: hex(isHome ? g.homeColor : g.awayColor),
      altColor: hex(isHome ? g.homeAltColor : g.awayAltColor),
      score: state === 'pre' ? null : score,
      scoreText: state !== 'pre' && score === null && (isHome ? g.homeScore : g.awayScore)?.trim() ? (isHome ? g.homeScore : g.awayScore).trim() : undefined,
      periods: periodLabels.length ? Array.from({ length: periodLabels.length }, (_, i) => num(line[i]) ?? null) : [],
      record: (isHome ? g.homeRecord : g.awayRecord) || null,
      winner: completed && score !== null && other !== null && score > other,
    };
  };
  return {
    state, completed, statusDetail: g.status || '', statusName: '', period: null, clock: null,
    periodLabels, away: team('away'), home: team('home'), venue: g.venue || null, attendance: null,
  };
}

/** A short name for a turning point chip, from the play's own text: the words before the first
 *  bracket, comma or full stop, cut at a word boundary to about `max` characters. Pure. */
export function shortPlayLabel(text: string, max = 28): string | null {
  const t = (text || '').replace(/\s+/g, ' ').trim();
  if (!t) return null;
  // A full stop only ends the label when a space follows, so initials ("D.Swift") survive. A full
  // stop after a one or two letter initial ("J. Fette", "Ca. Smith": ESPN's live college wording)
  // does not end it either; cutting there left the chip saying just "J".
  let end = t.length;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === '(' || c === ',' || c === ';') { end = i; break; }
    if (c === '.' && /\s/.test(t[i + 1] || '')) {
      const word = t.slice(0, i).split(' ').pop() || '';
      if (/^[A-Z][a-z]?$/.test(word)) continue;
      end = i; break;
    }
  }
  const head = t.slice(0, end).trim() || t;
  if (head.length <= max) return head;
  const cut = head.slice(0, max + 1);
  const sp = cut.lastIndexOf(' ');
  return `${(sp > 8 ? cut.slice(0, sp) : head.slice(0, max)).trim()}…`;
}

/** The words under a turning point chip. A scoring play: a short form of its scoring text (the
 *  caller's scoring-plays text, or for basketball the play's own text). Anything else: ESPN's play
 *  type ("Pass Interception Return"). Never the raw play-by-play line with its clock and formation.
 *  null when there is nothing to say (the chip then shows its clock). Pure. */
export function swingLabel(s: Pick<WinChanceSwing, 'scoring' | 'type' | 'text'>, scoringText?: string | null, cleanPlayText = false): string | null {
  if (s.scoring) {
    const src = scoringText || (cleanPlayText ? s.text : '');
    const l = src ? shortPlayLabel(src) : null;
    if (l) return l;
  }
  // Baseball's plays all have the type "Play Result", which says nothing: use the play's words.
  const t = (s.type || '').replace(/\s+/g, ' ').trim();
  if (/^play result$/i.test(t)) return cleanPlayText ? shortPlayLabel(s.text) : null;
  return t || null;
}

// ---------- poster centre label and moment labels (phase 2d) ----------

/** A live game that is in a named break or stop (halftime, end of a period, intermission, a
 *  delay), not running with a clock. ESPN names the state in status.type.name; a header without a
 *  name (built from the scoreboard) is judged by its words. Pure. */
export function isNamedBreak(h: Pick<ScoreHeader, 'statusName' | 'statusDetail'>): boolean {
  if (h.statusName) return h.statusName !== 'STATUS_IN_PROGRESS';
  return /halftime|\bend of\b|^end\b|^mid\b|intermission|delay|suspend|postpone|shootout/i.test(h.statusDetail || '');
}

/** Soccer's poster words, translated (lib/strings.ts scFullTime, scHalfTime, scAfterExtra,
 *  scAfterPens). */
export interface SoccerWords { ft: string; ht: string; aet: string; pens: string }

/** Soccer's centre label. Over: "FT", "AET" or "FT (pens)" from ESPN's status name, or its words
 *  when the header came from the scoreboard (no name). Half-time: "HT". Running: ESPN's running
 *  minute ("67'", "45'+2'"), from displayClock or the status text. Any other live state (a break
 *  before extra time, the shootout, a delay): ESPN's own status text. Pure. */
export function soccerCenterLabel(
  h: Pick<ScoreHeader, 'state' | 'completed' | 'statusName' | 'statusDetail' | 'clock'>,
  w: SoccerWords,
  fallback: string,
): string {
  const name = h.statusName || '';
  const detail = (h.statusDetail || '').trim();
  if (h.state === 'post' || h.completed) {
    if (name === 'STATUS_FINAL_PEN' || (!name && /pen/i.test(detail))) return w.pens;
    if (name === 'STATUS_FINAL_AET' || (!name && /\bAET\b|extra time/i.test(detail))) return w.aet;
    return w.ft;
  }
  if (h.state === 'in') {
    if (name === 'STATUS_HALFTIME' || (!name && /^HT$|half ?time/i.test(detail))) return w.ht;
    const minute = /^\d{1,3}'(\+\d{1,2}'?)?$/;
    // A named stop (end of 90 minutes, half-time of extra time, the shootout, a delay) is not a
    // running minute: ESPN's words instead.
    const stopped = /END|HALFTIME|SHOOTOUT|DELAY|SUSPEND|ABANDON/.test(name);
    if (h.clock && minute.test(h.clock.trim()) && !stopped) return h.clock.trim();
    return detail || fallback;
  }
  return fallback;
}

/** The words in the middle of the poster. Final: the translated "Final", keeping ESPN's marker
 *  for extra time ("Final/OT", "Final/SO", "Final/12"). Live and running: period and clock
 *  ("Q4 7:20"). Live in a named break, or baseball (no clock): ESPN's own status text ("Halftime",
 *  "End of 2nd", "Top 7th"). Otherwise `fallback` (the scoreboard's status line). Soccer, with
 *  `soccer` words passed: soccerCenterLabel. Pure. */
export function posterCenterLabel(
  h: Pick<ScoreHeader, 'state' | 'completed' | 'statusName' | 'statusDetail' | 'period' | 'clock'> | null,
  flow: FlowConfig | null,
  finalWord: string,
  fallback: string,
  soccer?: SoccerWords,
): string {
  if (!h) return fallback;
  if (flow?.soccer && soccer) return soccerCenterLabel(h, soccer, fallback);
  if (h.state === 'post' || h.completed) {
    const m = /^final\s*\/\s*(\S.*)$/i.exec((h.statusDetail || '').trim());
    return m ? `${finalWord}/${m[1]}` : finalWord;
  }
  if (h.state === 'in') {
    if (!h.period || !flow || flow.innings || isNamedBreak(h)) return h.statusDetail || fallback;
    return clockLabel(h.period, h.clock, flow.regulationPeriods, flow.timedOvertime, flow.periodPrefix);
  }
  return fallback;
}

/** "1st", "2nd", "3rd", "11th", "12th", "21st". Pure. */
export function englishOrdinal(n: number): string {
  const t = n % 100;
  if (t >= 11 && t <= 13) return `${n}th`;
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`;
}

/** A baseball moment: "Top 7th", "Bot 9th" from the translated templates (lib/strings.ts inTop
 *  and inBot; {nth} is an English ordinal, {n} the plain number). Pure. */
export function inningLabel(inning: number, half: 'top' | 'bottom' | undefined, tpl: { top: string; bottom: string }): string {
  const t = half === 'bottom' ? tpl.bottom : tpl.top;
  return t.replace('{nth}', englishOrdinal(inning)).replace('{n}', String(inning));
}
