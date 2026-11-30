// SportsWise 2.0 fixed stat definitions (docs/DESIGN-2.0.md, "2a. Data and parts").
// Every sentence here is a CLAIM Anthony reviews before it ships: docs/CLAIMS-2.0.md lists each one
// and says which came from the app's glossary (lib/glossary/football.ts, lib/glossary/basketball.ts)
// and which are new. Hockey and baseball (phase 2d) reuse lib/glossary/hockey.ts and baseball.ts;
// soccer (phase 2e) reuses lib/glossary/soccer.ts.
// Rules: plain words, one or two sentences, true in every game (no game-specific numbers, no league
// averages or outside facts), no em dashes or long dashes.
// English only for now: these are the one exception to "every visible string in every language"
// until the wording is approved and translated.
// "Why it mattered here" is never written here. The note offers a button that sends a ready-made
// question through the app's normal ask flow instead.
import type { Sport } from './api';
import type { LeaderCategory, TeamStatKey } from './gameSummary';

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

// Hockey (NHL). Glossary wording from lib/glossary/hockey.ts where it defines the term. No "he"
// or "his".
const HOCKEY_TEAM: Partial<Record<TeamStatKey, string>> = {
  shotsOnGoal: 'Shots that reached the net: each one was either stopped by the goalie or went in. Misses wide and shots blocked by a skater do not count.',
  powerPlay: 'A power play is when one team has more skaters because the other has a player in the box. The two numbers are goals scored on the power play and the power plays a team had.',
  faceoffPct: 'A faceoff is the restart where an official drops the puck between two players who battle for it. This is the share of faceoffs a team won.',
  hockeyHits: 'A hit is a legal body check: using the body to separate an opponent from the puck. This counts the hits each team made.',
  blockedShots: "Shots by the other team that a skater, not the goalie, got in front of before they reached the net.",
  penaltyMinutes: 'The total minutes of penalties called on a team. A minor penalty is two minutes and a major penalty is five.',
  giveaways: 'Times a team lost the puck to the other team through its own mistake, such as a bad pass.',
  takeaways: 'Times a team won the puck back from the other team by its own effort, such as stealing it off a stick or cutting off a pass.',
};

const HOCKEY_PLAYER: Record<string, string> = {
  G: 'Goals scored. A goal is made when the puck fully crosses the line into the net.',
  A: 'Assists: credit for helping set up a goal with a pass. Up to two players get one on each goal.',
  PTS: 'Points: goals plus assists.',
  S: 'Shots on goal: shots that reached the net, either stopped by the goalie or scored.',
  '+/-': "Plus-minus: the team's goals minus the other team's goals while this player was on the ice. Power-play goals are not counted.",
  TOI: 'Time on ice: how long this player was on the ice, in minutes and seconds.',
  SV: 'Saves: times the goalie stopped a shot from going in.',
  SA: 'Shots against: the shots on goal this goalie faced.',
  'SV%': 'Save percentage: saves divided by shots against. .900 means 9 of every 10 shots were stopped.',
};

// Baseball (MLB). Glossary wording from lib/glossary/baseball.ts where it defines the term, with
// "he" and "his" taken out and long dashes replaced.
const BASEBALL_TEAM: Partial<Record<TeamStatKey, string>> = {
  baseHits: "A hit is when a batter puts the ball in play and reaches base safely without the help of an error or a fielder's choice.",
  errors: 'An error is a defensive mistake that lets a batter or runner advance when a normal play would have gotten the out. This counts the errors a team made in the field.',
  leftOnBase: "Runners still on base when their team's half-inning ended with the third out. They got on base but did not score.",
  battingStrikeouts: "A strikeout is when the batter gets three strikes and is out. This counts how often a team's hitters struck out.",
  walks: "A walk is when a batter takes four balls and gets to go to first base for free, no hit required. This counts the walks a team's hitters drew.",
  homeRuns: 'A home run is a hit, usually over the outfield wall, that lets the batter circle all the bases and score, plus anyone already on.',
  risp: 'A runner on second or third is in scoring position, close enough to score on a single. The two numbers are hits and at-bats with a runner there.',
};

/** Batting labels (the top hitter's line). */
const BASEBALL_BATTING: Record<string, string> = {
  'H-AB': "Hits out of at-bats. An at-bat is a batter's official turn, usually ending in a hit or an out; a walk does not count as one.",
  R: 'Runs scored: times this player crossed home plate.',
  RBI: "Runs batted in: credit a batter gets for each runner the batter's play brings home to score.",
  HR: 'Home runs: hits, usually over the outfield wall, that let the batter circle all the bases and score, plus anyone already on.',
  BB: 'Walks: times the batter took four balls and went to first base for free.',
  K: 'Strikeouts: times the batter got three strikes and was out.',
};

/** Pitching labels (the starting and relief pitchers' lines). The same letters mean what the
 *  pitcher allowed. */
const BASEBALL_PITCHING: Record<string, string> = {
  IP: 'Innings pitched. Each out is a third of an inning, so 5.2 means five innings and two outs.',
  H: 'Hits allowed.',
  R: 'Runs allowed, for any reason.',
  ER: 'Earned runs: runs allowed, leaving out runs caused by errors.',
  BB: 'Walks allowed: batters sent to first base on four balls.',
  K: 'Strikeouts: batters this pitcher struck out.',
  DEC: 'Decision: W means credited with the win, L with the loss, and S with the save, which a relief pitcher gets for finishing a win under pressure, usually protecting a small lead late.',
};

// Soccer (MLS, Premier League, LaLiga, Serie A, Bundesliga, World Cup). Glossary wording from
// lib/glossary/soccer.ts where it defines the term; its red card entry has a long dash, kept here
// with a colon instead. No "he" or "his".
const SOCCER_TEAM: Partial<Record<TeamStatKey, string>> = {
  possessionPct: "Possession is when a team controls the ball and builds an attack. This is each team's share of the time on the ball, so the two numbers add up to about 100.",
  totalShots: 'A shot is an attempt to score by kicking or heading toward goal. This counts every shot, including ones that went wide, went over or were blocked.',
  shotsOnTarget: "A shot that would score if a defender or keeper didn't stop it. Wide or over doesn't count, and goals count as shots on target too.",
  corners: 'A corner kick is a restart from the corner after the defense last touched a ball over their own goal line. This counts the corners each team won.',
  fouls: 'A foul is illegal contact like tripping, pushing, or holding, giving the other team a restart. This counts the fouls each team committed.',
  offsides: 'Offside is a rule stopping attackers from waiting too far ahead before the ball is played to them. This counts how often each team was caught offside.',
  yellowCards: "A yellow card is a formal warning; two in a match means a red. This counts the yellow cards shown to each team's players.",
  redCards: "A red card is a sending-off: the player leaves and isn't replaced. This counts the red cards shown to each team's players.",
  saves: "A save is when the goalkeeper stops a shot from becoming a goal. This counts the saves each team's goalkeeper made.",
};

const SOCCER_PLAYER: Record<string, string> = {
  G: "Goals: times this player scored. A goal is when the whole ball crosses the line between the posts, under the bar.",
  MIN: "The minute of the match when each goal went in. 90'+1' means the first minute of stoppage time, the extra minutes added at a half's end for time lost to delays.",
  A: "Assists: credit for the pass that set up a teammate's goal.",
  OG: "Own goal: the ball went into this player's own team's net, so the goal counted for the other team.",
  SV: 'Saves: times this goalkeeper stopped a shot from becoming a goal.',
  GA: 'Goals against: goals the other team scored while this goalkeeper was in goal.',
};

const FOOTBALL: ReadonlySet<Sport> = new Set<Sport>(['nfl', 'cfb']);
const BASKETBALL: ReadonlySet<Sport> = new Set<Sport>(['nba', 'wnba', 'cbb']);
// The soccer league keys with game data (lib/gameSummary.ts). Kept here, not imported from
// lib/leagueGroups, so this file stays free of app imports for the tests.
const SOCCER: ReadonlySet<Sport> = new Set<Sport>(['soccer', 'epl', 'laliga', 'seriea', 'bundesliga', 'worldcup']);

/** The fixed definition of a team stat, or null when there is none for this sport. */
export function teamStatNote(sport: Sport, key: TeamStatKey): string | null {
  if (FOOTBALL.has(sport)) return FOOTBALL_TEAM[key] ?? null;
  if (BASKETBALL.has(sport)) return BASKETBALL_TEAM[key] ?? null;
  if (sport === 'nhl') return HOCKEY_TEAM[key] ?? null;
  if (sport === 'mlb') return BASEBALL_TEAM[key] ?? null;
  if (SOCCER.has(sport)) return SOCCER_TEAM[key] ?? null;
  return null;
}

/** The decoded meaning of a player stat label ("CAR"), or null. `category` is the leader's role
 *  (lib/gameSummary LeaderCategory): baseball reads pitchers' labels apart from hitters'. */
export function playerStatNote(sport: Sport, label: string, category?: LeaderCategory): string | null {
  const l = label.toUpperCase();
  if (FOOTBALL.has(sport)) return FOOTBALL_PLAYER[l] ?? null;
  if (BASKETBALL.has(sport)) return BASKETBALL_PLAYER[l] ?? null;
  if (sport === 'nhl') return HOCKEY_PLAYER[l] ?? null;
  if (sport === 'mlb') return (category === 'starter' || category === 'relief' ? BASEBALL_PITCHING : BASEBALL_BATTING)[l] ?? null;
  if (SOCCER.has(sport)) return SOCCER_PLAYER[l] ?? null;
  return null;
}

// Exported for the claims review and tests only.
export const STAT_NOTES_FOR_REVIEW = {
  footballTeam: FOOTBALL_TEAM, footballPlayer: FOOTBALL_PLAYER,
  basketballTeam: BASKETBALL_TEAM, basketballPlayer: BASKETBALL_PLAYER,
  hockeyTeam: HOCKEY_TEAM, hockeyPlayer: HOCKEY_PLAYER,
  baseballTeam: BASEBALL_TEAM, baseballBatting: BASEBALL_BATTING, baseballPitching: BASEBALL_PITCHING,
  soccerTeam: SOCCER_TEAM, soccerPlayer: SOCCER_PLAYER,
};
