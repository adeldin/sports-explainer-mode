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
// Every part returns null when its data is missing, and the screen leaves that part out.

// ESPN's summary JSON has no published types, so it is read as `any` and every field is checked.
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Sport } from './api';
import { flattenSummaryPlays } from './scoringPlays';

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
}

export interface ScoreHeader {
  state: GameState;
  completed: boolean;
  /** ESPN's own status line ("Final", "Final/OT", "6:41 - 4th Quarter"). English. */
  statusDetail: string;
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
  | 'pointsInPaint' | 'fastBreakPoints' | 'largestLead';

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

export type LeaderCategory = 'passing' | 'rushing' | 'receiving' | 'points' | 'rebounds' | 'assists';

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
  /** "8:20" as ESPN shows it. */
  clock: string;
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
}

// ---------- per-sport config ----------

type ValueKind = 'number' | 'made' | 'ratio' | 'second' | 'clock';
// made:   '4-33'  -> 4   (the first number: sacks taken)
// ratio:  '7-14'  -> 0.5 (converted / faced)
// second: '4-25'  -> 25  (the second number: penalty yards)
// clock:  '29:27' -> 1767 seconds

interface StatSpec { key: TeamStatKey; kind: ValueKind; lowerIsBetter?: boolean }
/** `box` is the boxscore.players category the stat line is read from ('' for basketball's one
 *  unnamed category). */
interface LeaderSpec { category: LeaderCategory; leaderName: string; box: string; labels: string[] }

interface SportConfig {
  path: string;
  regulationPeriods: number;
  periodSeconds: number;
  /** "Q" for quarters, "H" for college basketball's halves (clock labels and the chart axis). */
  periodPrefix: string;
  /** Overtime has a running clock (NFL) or none (college, every play reads 0:00). */
  timedOvertime: boolean;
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
  { category: 'passing', leaderName: 'passingYards', box: 'passing', labels: ['C/ATT', 'YDS', 'TD', 'INT', 'SACKS', 'RTG'] },
  { category: 'rushing', leaderName: 'rushingYards', box: 'rushing', labels: ['CAR', 'YDS', 'AVG', 'TD', 'LONG'] },
  { category: 'receiving', leaderName: 'receivingYards', box: 'receiving', labels: ['REC', 'YDS', 'TD', 'TGTS', 'LONG'] },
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
  { category: 'points', leaderName: 'points', box: '', labels: ['PTS', 'FG', '3PT', 'FT', 'MIN'] },
  { category: 'rebounds', leaderName: 'rebounds', box: '', labels: ['REB', 'OREB', 'DREB', 'BLK', '+/-'] },
  { category: 'assists', leaderName: 'assists', box: '', labels: ['AST', 'TO', 'STL', 'PTS', '+/-'] },
];

const FOOTBALL_BASE = {
  regulationPeriods: 4, periodSeconds: 900, periodPrefix: 'Q', scoreDots: true, cleanPlayText: false,
  teamStats: FOOTBALL_STATS, leaders: FOOTBALL_LEADERS,
} as const;
const BASKETBALL_BASE = {
  timedOvertime: true, overtimeSeconds: 300, untimedOvertimeSeconds: 0, scoreDots: false, cleanPlayText: true,
  teamStats: BASKETBALL_STATS, leaders: BASKETBALL_LEADERS,
} as const;

const CONFIG: Partial<Record<Sport, SportConfig>> = {
  nfl: { ...FOOTBALL_BASE, path: 'football/nfl', timedOvertime: true, untimedOvertimeSeconds: 0 },
  cfb: { ...FOOTBALL_BASE, path: 'football/college-football', timedOvertime: false, untimedOvertimeSeconds: 240 },
  // Four 12-minute quarters, 5-minute overtimes.
  nba: { ...BASKETBALL_BASE, path: 'basketball/nba', regulationPeriods: 4, periodSeconds: 720, periodPrefix: 'Q' },
  // Four 10-minute quarters, 5-minute overtimes.
  wnba: { ...BASKETBALL_BASE, path: 'basketball/wnba', regulationPeriods: 4, periodSeconds: 600, periodPrefix: 'Q' },
  // Men's college: two 20-minute halves, 5-minute overtimes. Same payload shape, no +/- column.
  cbb: { ...BASKETBALL_BASE, path: 'basketball/mens-college-basketball', regulationPeriods: 2, periodSeconds: 1200, periodPrefix: 'H' },
};

/** What the Game flow chart and clock labels need to know about a sport. null when unsupported. */
export interface FlowConfig {
  regulationPeriods: number;
  periodSeconds: number;
  periodPrefix: string;
  timedOvertime: boolean;
  cleanPlayText: boolean;
}
export function flowConfig(sport: Sport): FlowConfig | null {
  const c = CONFIG[sport];
  return c ? {
    regulationPeriods: c.regulationPeriods, periodSeconds: c.periodSeconds, periodPrefix: c.periodPrefix,
    timedOvertime: c.timedOvertime, cleanPlayText: c.cleanPlayText,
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
  };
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
    color: hex(t.color),
    altColor: hex(t.alternateColor),
    score: num(c?.score),
    periods: (Array.isArray(c?.linescores) ? c.linescores : []).map((l: any) => num(l?.displayValue ?? l?.value)),
    record: typeof total?.summary === 'string' ? total.summary : null,
    winner: c?.winner === true,
  };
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
  const cols = Math.max(away.periods.length, home.periods.length, state === 'pre' ? 0 : cfg.regulationPeriods);
  const pad = (p: (number | null)[]) => Array.from({ length: cols }, (_, i) => p[i] ?? null);
  away.periods = pad(away.periods);
  home.periods = pad(home.periods);
  const gi = data?.gameInfo || {};
  return {
    state,
    completed: type.completed === true || state === 'post',
    statusDetail: type.shortDetail || type.detail || type.description || '',
    period: num(st.period),
    clock: typeof st.displayClock === 'string' ? st.displayClock : null,
    periodLabels: Array.from({ length: cols }, (_, i) => periodLabel(i + 1, cfg.regulationPeriods)),
    away,
    home,
    venue: typeof gi?.venue?.fullName === 'string' ? gi.venue.fullName : null,
    attendance: num(gi?.attendance),
  };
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
  const find = (t: any, key: string) => (Array.isArray(t?.statistics) ? t.statistics : []).find((x: any) => x?.name === key);
  const rows: TeamStatRow[] = [];
  for (const spec of cfg.teamStats) {
    const a = find(away, spec.key), h = find(home, spec.key);
    const ad = typeof a?.displayValue === 'string' ? a.displayValue : null;
    const hd = typeof h?.displayValue === 'string' ? h.displayValue : null;
    if (ad === null || hd === null) continue;
    const av = statValue(ad, spec.kind), hv = statValue(hd, spec.kind);
    if (av === null || hv === null) continue;
    rows.push({
      key: spec.key,
      label: (typeof h?.label === 'string' && h.label) || (typeof a?.label === 'string' && a.label) || spec.key,
      away: ad, home: hd, awayValue: av, homeValue: hv,
      lowerIsBetter: !!spec.lowerIsBetter,
    });
  }
  return rows.length ? rows : null;
}

// ---------- player leaders ----------

export function parseLeaders(sport: Sport, data: any): PlayerLeader[] | null {
  const cfg = CONFIG[sport];
  const s = sides(data);
  if (!cfg || !s || !Array.isArray(data?.leaders)) return null;
  const sideOf = (teamId: string, abbr: string): Side | null => {
    for (const side of ['away', 'home'] as Side[]) {
      const t = s[side]?.team || {};
      if ((teamId && String(t.id ?? '') === teamId) || (abbr && t.abbreviation === abbr)) return side;
    }
    return null;
  };
  // Box score lines by team side and category, keyed by athlete id.
  const lines = new Map<string, { labels: string[]; stats: string[] }>();
  for (const t of Array.isArray(data?.boxscore?.players) ? data.boxscore.players : []) {
    const side = sideOf(String(t?.team?.id ?? ''), t?.team?.abbreviation ?? '');
    if (!side) continue;
    for (const cat of Array.isArray(t?.statistics) ? t.statistics : []) {
      const labels: string[] = Array.isArray(cat?.labels) ? cat.labels : [];
      for (const a of Array.isArray(cat?.athletes) ? cat.athletes : []) {
        const id = String(a?.athlete?.id ?? '');
        if (id && Array.isArray(a?.stats)) lines.set(`${side}|${cat?.name ?? ''}|${id}`, { labels, stats: a.stats });
      }
    }
  }
  const out: PlayerLeader[] = [];
  for (const spec of cfg.leaders) {
    for (const side of ['away', 'home'] as Side[]) {
      const t = data.leaders.find((x: any) => sideOf(String(x?.team?.id ?? ''), x?.team?.abbreviation ?? '') === side);
      const cat = (Array.isArray(t?.leaders) ? t.leaders : []).find((c: any) => c?.name === spec.leaderName);
      const top = Array.isArray(cat?.leaders) ? cat.leaders[0] : null;
      const ath = top?.athlete;
      const id = String(ath?.id ?? '');
      if (!id) continue;
      const line = lines.get(`${side}|${spec.box}|${id}`);
      const stats: PlayerStat[] = [];
      if (line) {
        for (const label of spec.labels) {
          const i = line.labels.indexOf(label);
          const v = i >= 0 ? line.stats[i] : undefined;
          if (typeof v === 'string' && v !== '' && v !== '--') stats.push({ label, value: v });
        }
      }
      if (!stats.length) continue;
      out.push({
        athleteId: id,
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
      playId: p.playId, index: i, seconds: p.seconds, period: p.period, clock: p.clock,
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
    if (per <= R) return regulationSeconds(per, p?.clock?.displayValue, P);
    const ot = otPeriods.get(per);
    const start = otStart.get(per);
    if (!ot || start === undefined) return null;
    if (cfg.timedOvertime) {
      const c = clockSeconds(p?.clock?.displayValue);
      return c === null ? null : start + Math.max(0, ot.length - c);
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

// ---------- scoring plays with their win-chance change ----------

export function parseScoringChances(sport: Sport, data: any, series: WinChanceSeries | null, header?: ScoreHeader | null): ScoringChance[] | null {
  const cfg = CONFIG[sport];
  const list: any[] = data?.scoringPlays;
  if (!cfg || !series || !Array.isArray(list) || !list.length) return null;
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
    let side: Side | null = null;
    if (s) {
      if (abbr && s.home?.team?.abbreviation === abbr) side = 'home';
      else if (abbr && s.away?.team?.abbreviation === abbr) side = 'away';
    }
    if (!side) side = homeScore > prevHome ? 'home' : awayScore > prevAway ? 'away' : null;
    const homeGain = Math.round((after - before) * 10) / 10;
    out.push({
      playId: id, seconds: p.seconds, period: p.period, clock: p.clock,
      side,
      teamAbbr: abbr || (side ? (header?.[side].abbr ?? '') : ''),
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
    if (sport === 'nhl' && per === 5 && /\bSO\b/.test(status)) return 'SO';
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
    state, completed, statusDetail: g.status || '', period: null, clock: null,
    periodLabels, away: team('away'), home: team('home'), venue: g.venue || null, attendance: null,
  };
}

/** A short name for a turning point chip, from the play's own text: the words before the first
 *  bracket, comma or full stop, cut at a word boundary to about `max` characters. Pure. */
export function shortPlayLabel(text: string, max = 28): string | null {
  const t = (text || '').replace(/\s+/g, ' ').trim();
  if (!t) return null;
  // A full stop only ends the label when a space follows, so initials ("D.Swift") survive.
  const head = t.split(/[(,;]|\.\s/)[0].trim() || t;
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
  const t = (s.type || '').replace(/\s+/g, ' ').trim();
  return t || null;
}
