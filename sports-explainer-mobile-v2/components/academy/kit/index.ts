// The 2.0 game kit: one import for every Academy game and Coach's Corner piece.
// Chrome (pills, depth tabs, explanation card, next button, answer rows, state cards, the points
// header) is the 2.0 look built from components/ui2. The field and court drawings, their palette
// (FE) and the landscape layout shell are passed through from FieldEngine unchanged.
export {
  ScenarioPills, DifficultyTabs, VerdictCard, NextButton, ResultTag,
  AnswerOption, StateCard, Prompt, TimerTrack, CallButton, ToolButton, Readout, Hint,
} from './chrome';
export type { AnswerState } from './chrome';
export { useScoreFeedback, GameScoreHeader } from './scoreHeader';
export type { ScoreFeedback } from './scoreHeader';
export { GOOD, BAD, RankBadge, RankDisc, GameIcon, hasGameIcon, MiniSportTile } from './badges';
export {
  FE, FIELD, FOOTBALL_FIELD_RATIO, FootballField, LosMarker,
  PITCH, SOCCER_PITCH_RATIO, SoccerPitch,
  DIAMOND, BASEBALL_DIAMOND_RATIO, BaseballDiamond,
  COURT, BASKETBALL_COURT_RATIO, BasketballCourt,
  RINK, HOCKEY_RINK_RATIO, HockeyRink,
  TENNIS_C, TENNIS_COURT_RATIO, TennisCourt,
  GROUND, CRICKET_GROUND_RATIO, CricketGround,
  HOLE, GOLF_HOLE_RATIO, GolfHole,
  RUGBY_P, RUGBY_PITCH_RATIO, RugbyPitch,
  LandscapeGameShell,
} from '../../FieldEngine';
export type { FieldPlayer } from '../../FieldEngine';
