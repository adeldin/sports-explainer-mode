// SportsWise 2.0 fixed stat definitions (docs/DESIGN-2.0.md, "2a. Data and parts").
// Every sentence here is a CLAIM Anthony reviews before it ships: docs/CLAIMS-2.0.md lists each one
// and says which came from the app's glossary (lib/glossary/football.ts, lib/glossary/basketball.ts)
// and which are new.
// Rules: plain words, one or two sentences, true in every game (no game-specific numbers, no league
// averages or outside facts), no em dashes or long dashes.
// English only for now: these are the one exception to "every visible string in every language"
// until the wording is approved and translated.
// "Why it mattered here" is never written here. The note offers a button that sends a ready-made
// question through the app's normal ask flow instead.
import type { Sport } from './api';
import type { TeamStatKey } from './gameSummary';

const FOOTBALL_TEAM: Partial<Record<TeamStatKey, string>> = {
  totalYards: 'How far a team moved the ball in total. Yards show who moved the ball. Points show who finished the job.',
  yardsPerPlay: 'Total yards divided by the number of plays. It takes away the edge of simply having the ball more often.',
  thirdDownEff: 'The offense usually gets four downs to gain 10 yards and earn a fresh set of tries, and third down is often the make-or-break one. The two numbers are how many third downs a team converted and how many it faced.',
  rushingYards: 'Yards gained by running with the ball.',
  netPassingYards: 'Yards gained through the air, minus yards lost on sacks.',
  totalPenaltiesYards: 'A rule violation that costs a team yards (and sometimes a down). The first number is how many flags, the second is the yards they cost.',
  sacksYardsLost: 'A sack is tackling the quarterback behind the line of scrimmage before he can throw. The first number is how often it happened to each team, the second is the yards it cost.',
  turnovers: 'When the offense loses the ball to the defense, usually by interception or fumble. This counts interceptions thrown and fumbles lost.',
  possessionTime: 'How long each offense had the ball. Holding it longer does not decide a game by itself.',
};

const FOOTBALL_PLAYER: Record<string, string> = {
  'C/ATT': 'Passes completed out of passes thrown.',
  YDS: 'Yards gained.',
  TD: "Touchdowns: getting the ball into the opponent's end zone, worth 6 points.",
  INT: 'Interceptions: when a defender catches a pass meant for the offense.',
  CAR: 'Carries: each one is a running attempt by a ball-carrier.',
  AVG: 'Average yards each time.',
  REC: 'Catches.',
  TGTS: 'Targets: times the ball was thrown his way.',
  TGT: 'Targets: times the ball was thrown his way.',
  LONG: 'His longest single gain.',
  SACKS: 'Times sacked, and yards lost. A sack is tackling the quarterback behind the line of scrimmage before he can throw.',
  RTG: 'Passer rating: one number that blends completions, yards, touchdowns and interceptions. The top of the scale is 158.3.',
};

// Basketball (NBA, WNBA, men's college). Words that fit both the men's and the women's game: no
// "he" or "his". The glossary's turnover entry has a long dash, so its wording is kept with a
// comma instead.
const BASKETBALL_TEAM: Partial<Record<TeamStatKey, string>> = {
  fieldGoalPct: 'A field goal is any made shot during normal play, worth 2 or 3 points, not counting free throws. This is the share of those shots that went in.',
  threePointFieldGoalPct: 'A three-pointer is a shot made from behind the long arc, worth 3 points instead of 2. This is the share of those shots that went in.',
  freeThrowPct: 'A free throw is an unguarded shot from the line after certain fouls, worth 1 point each. This is the share of free throws that went in.',
  totalRebounds: "Grabbing the ball after a missed shot, giving a fresh chance or ending the other team's. This counts rebounds at both ends of the court.",
  assists: 'A pass that directly leads to a teammate scoring.',
  turnovers: 'Losing the ball before getting a shot, for example a bad pass, a steal or a rule mistake.',
  pointsInPaint: 'Points scored in the paint, the rectangular area near the basket where many close shots and battles happen.',
  fastBreakPoints: 'Points scored on the fast break: a quick attack after a steal, rebound, or turnover, before the defense is set.',
  largestLead: 'The most points the team was ahead by at any moment of the game.',
};

const BASKETBALL_PLAYER: Record<string, string> = {
  PTS: 'Points scored, from field goals and free throws.',
  MIN: 'Minutes played.',
  FG: 'Field goals made out of shots taken. A field goal is any made shot during normal play, worth 2 or 3 points, not counting free throws.',
  '3PT': 'Three-pointers made out of those taken. A three-pointer is a shot made from behind the long arc, worth 3 points instead of 2.',
  FT: 'Free throws made out of those taken. A free throw is an unguarded shot from the line after certain fouls, worth 1 point each.',
  REB: "Rebounds: grabbing the ball after a missed shot, giving a fresh chance or ending the other team's.",
  OREB: "Offensive rebounds: grabbing a missed shot by the player's own team, which gives a fresh chance.",
  DREB: "Defensive rebounds: grabbing the other team's missed shot, which ends their chance.",
  AST: 'Assists: passes that directly lead to a teammate scoring.',
  TO: 'Turnovers: losing the ball before getting a shot, for example a bad pass, a steal or a rule mistake.',
  STL: 'Steals: times a defender legally takes the ball away from the other team.',
  BLK: 'Blocks: times a defender legally stops a shot before it reaches the basket.',
  PF: 'Personal fouls: fouls charged to an individual player for illegal contact. Too many means disqualification.',
  '+/-': "Plus-minus: the team's points minus the other team's points while this player was on the court.",
};

const FOOTBALL: ReadonlySet<Sport> = new Set<Sport>(['nfl', 'cfb']);
const BASKETBALL: ReadonlySet<Sport> = new Set<Sport>(['nba', 'wnba', 'cbb']);

/** The fixed definition of a team stat, or null when there is none for this sport. */
export function teamStatNote(sport: Sport, key: TeamStatKey): string | null {
  if (FOOTBALL.has(sport)) return FOOTBALL_TEAM[key] ?? null;
  if (BASKETBALL.has(sport)) return BASKETBALL_TEAM[key] ?? null;
  return null;
}

/** The decoded meaning of a player stat label ("CAR"), or null. */
export function playerStatNote(sport: Sport, label: string): string | null {
  if (FOOTBALL.has(sport)) return FOOTBALL_PLAYER[label.toUpperCase()] ?? null;
  if (BASKETBALL.has(sport)) return BASKETBALL_PLAYER[label.toUpperCase()] ?? null;
  return null;
}

// Exported for the claims review and tests only.
export const STAT_NOTES_FOR_REVIEW = {
  footballTeam: FOOTBALL_TEAM, footballPlayer: FOOTBALL_PLAYER,
  basketballTeam: BASKETBALL_TEAM, basketballPlayer: BASKETBALL_PLAYER,
};
