// SportsWise 2.0 fixed stat definitions (docs/DESIGN-2.0.md, "2a. Data and parts").
// Every sentence here is a CLAIM Anthony reviews before it ships: docs/CLAIMS-2.0.md lists each one
// and says which came from the app's glossary (lib/glossary/football.ts) and which are new.
// Rules: plain words, one or two sentences, true in every game (no game-specific numbers, no league
// averages or outside facts), no em dashes or long dashes.
// English only for now: these are the one exception to "every visible string in every language"
// until the wording is approved and translated.
// "Why it mattered here" is never written here. The note offers a button that sends a ready-made
// question through the app's normal ask flow instead.
import type { Sport } from './api';
import type { TeamStatKey } from './gameSummary';

const FOOTBALL_TEAM: Record<TeamStatKey, string> = {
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

const FOOTBALL: ReadonlySet<Sport> = new Set<Sport>(['nfl', 'cfb']);

/** The fixed definition of a team stat, or null when there is none for this sport. */
export function teamStatNote(sport: Sport, key: TeamStatKey): string | null {
  return FOOTBALL.has(sport) ? FOOTBALL_TEAM[key] ?? null : null;
}

/** The decoded meaning of a player stat label ("CAR"), or null. */
export function playerStatNote(sport: Sport, label: string): string | null {
  return FOOTBALL.has(sport) ? FOOTBALL_PLAYER[label.toUpperCase()] ?? null : null;
}

// Exported for the claims review and tests only.
export const STAT_NOTES_FOR_REVIEW = { footballTeam: FOOTBALL_TEAM, footballPlayer: FOOTBALL_PLAYER };
