// Unit cases for the PURE scoring plays parser (lib/scoringPlays.ts). No network / React.
//   npx tsx scripts/test-scoringplays.mjs
// The fixtures are trimmed copies of real ESPN game summaries checked on 2026-11-28:
// NFL Bears at Lions 2026-11-26 (event 401873081), NHL Maple Leafs at Bruins 2026-11-27
// (401892795), MLB Brewers at Rays 2026-10-28 (401908046).
import { parseScoringPlays, scoringPeriodLabel, flattenSummaryPlays, SCORING_PLAYS_SPORTS } from '../lib/scoringPlays.ts';

let pass = 0, fail = 0;
const check = (name, cond) => { if (cond) pass++; else fail++; console.log(`  ${cond ? 'PASS' : 'FAIL'} - ${name}`); };

const header = (home, away) => ({
  competitions: [{ competitors: [
    { homeAway: 'home', team: { id: home.id, abbreviation: home.abbr, displayName: home.name, logos: [{ href: `logo-${home.abbr}` }] } },
    { homeAway: 'away', team: { id: away.id, abbreviation: away.abbr, displayName: away.name, logos: [{ href: `logo-${away.abbr}` }] } },
  ] }],
});
const DET = { id: '8', abbr: 'DET', name: 'Detroit Lions' }, CHI = { id: '3', abbr: 'CHI', name: 'Chicago Bears' };

console.log('=== 1. NFL: top-level scoringPlays list ===');
{
  const nflTeam = t => ({ id: t.id, abbreviation: t.abbr, displayName: t.name, logo: `logo-${t.abbr}` });
  const data = {
    header: header(DET, CHI),
    scoringPlays: [
      { id: '401873081293', text: 'Jake Bates 24 Yd Field Goal', awayScore: 0, homeScore: 3, period: { number: 1 }, clock: { displayValue: '11:28' }, team: nflTeam(DET) },
      { id: '4018730811672', text: 'Kyle Monangai 1 Yd Rush (Cairo Santos Kick)', awayScore: 10, homeScore: 10, period: { number: 2 }, clock: { displayValue: '4:07' }, team: nflTeam(CHI) },
      { id: '4018730812014', text: 'Team Safety', awayScore: 10, homeScore: 12, period: { number: 2 }, clock: { displayValue: '1:13' }, team: nflTeam(DET) },
      { id: '4018730814782', text: 'Rome Odunze 6 Yd pass from Caleb Williams (Cairo Santos Kick)', awayScore: 39, homeScore: 35, period: { number: 4 }, clock: { displayValue: '0:03' }, team: nflTeam(CHI) },
    ],
    // Drives are present too; the top-level list must win.
    drives: { previous: [{ plays: [{ id: 'x', text: 'should not be used', scoringPlay: true, homeScore: 1, awayScore: 0 }] }] },
  };
  const out = parseScoringPlays('nfl', data);
  check('4 scores', out.length === 4);
  check('newest first', out[0].id === '4018730814782' && out[3].id === '401873081293');
  check('period label "Q4 0:03"', out[0].period === 'Q4 0:03');
  check('leader first in score line', out[0].scoreLine === 'CHI 39 - DET 35' && out[3].scoreLine === 'DET 3 - CHI 0' && out[1].scoreLine === 'DET 12 - CHI 10');
  check('tie: scoring team first', out[2].scoreLine === 'CHI 10 - DET 10');
  check('team, name, logo', out[0].team === 'CHI' && out[0].teamName === 'Chicago Bears' && out[0].teamLogo === 'logo-CHI');
  check('safety is kept', out.some(p => p.text === 'Team Safety'));
  check('all flagged scoring', out.every(p => p.scoring === true));
}

console.log('=== 2. NHL: no scoringPlays list, falls back to scoring-flagged plays ===');
{
  const BOS = { id: '1', abbr: 'BOS', name: 'Boston Bruins' }, TOR = { id: '21', abbr: 'TOR', name: 'Toronto Maple Leafs' };
  const data = {
    header: header(BOS, TOR),
    plays: [
      { id: 'a', text: 'Faceoff won by Boston', period: { number: 1, displayValue: '1st' }, clock: { displayValue: '0:00' }, scoringPlay: false, homeScore: 0, awayScore: 0 },
      { id: 'b', text: 'Casey Mittelstadt Goal (9) Wrist Shot', period: { number: 1, displayValue: '1st' }, clock: { displayValue: '6:31' }, scoringPlay: true, homeScore: 1, awayScore: 0, team: { id: '1' } },
      { id: 'c', text: 'Morgan Rielly Goal (1) Wrist Shot', period: { number: 1, displayValue: '1st' }, clock: { displayValue: '16:53' }, scoringPlay: true, homeScore: 1, awayScore: 1, team: { id: '21' } },
      { id: 'd', text: 'Colton Sissons Goal (3) Snap Shot', period: { number: 3, displayValue: '3rd' }, clock: { displayValue: '7:24' }, scoringPlay: true, homeScore: 1, awayScore: 3, team: { id: '21' } },
    ],
  };
  const out = parseScoringPlays('nhl', data);
  check('3 goals, non-scoring play dropped', out.length === 3);
  check('team from header by id', out[0].team === 'TOR' && out[2].team === 'BOS' && out[0].teamName === 'Toronto Maple Leafs');
  check('logo from header', out[2].teamLogo === 'logo-BOS');
  check('period label "3rd 7:24"', out[0].period === '3rd 7:24');
  check('score line', out[0].scoreLine === 'TOR 3 - BOS 1');
  check('shootout has no clock', scoringPeriodLabel('nhl', { period: { number: 5, displayValue: 'SO' }, clock: { displayValue: '0:00' } }) === 'SO');
  check('hockey OT built when ESPN gives no label', scoringPeriodLabel('nhl', { period: { number: 4 }, clock: { displayValue: '2:10' } }) === 'OT 2:10');
}

console.log('=== 3. MLB: fallback, inning label, multi-run play ===');
{
  const TB = { id: '30', abbr: 'TB', name: 'Tampa Bay Rays' }, MIL = { id: '8', abbr: 'MIL', name: 'Milwaukee Brewers' };
  const data = {
    header: header(TB, MIL),
    plays: [
      { id: '1', text: 'Pratt singled to center, Turang scored.', period: { type: 'Top', number: 2, displayValue: '2nd Inning' }, scoringPlay: true, awayScore: 1, homeScore: 0, team: { id: '8' } },
      { id: '2', text: 'Yelich homered to right, Contreras scored.', period: { type: 'Top', number: 6, displayValue: '6th Inning' }, scoringPlay: true, awayScore: 3, homeScore: 0, team: { id: '8' } },
      { id: '3', text: 'Simpson doubled to right, Hicks scored.', period: { type: 'Bottom', number: 9, displayValue: '9th Inning' }, scoringPlay: true, awayScore: 3, homeScore: 1, team: { id: '30' } },
    ],
  };
  const out = parseScoringPlays('mlb', data);
  check('3 scoring plays', out.length === 3);
  check('inning label "Bottom 9th Inning"', out[0].period === 'Bottom 9th Inning');
  check('two-run play shows the score after it', out[1].scoreLine === 'MIL 3 - TB 0');
  check('trailing team scores: leader still first', out[0].scoreLine === 'MIL 3 - TB 1' && out[0].team === 'TB');
}

console.log('=== 4. NFL fallback through drives, team inferred from the score ===');
{
  const data = {
    header: header(DET, CHI),
    drives: {
      previous: [
        { plays: [
          { id: 'p1', text: 'J.Bates 24 yard field goal is GOOD', period: { number: 1 }, clock: { displayValue: '11:28' }, scoringPlay: true, awayScore: 0, homeScore: 3 },
          { id: 'p2', text: 'kickoff', period: { number: 1 }, clock: { displayValue: '11:28' }, scoringPlay: false, awayScore: 0, homeScore: 3 },
        ] },
        { plays: [{ id: 'p3', text: 'C.Santos 40 yard field goal is GOOD', period: { number: 2 }, clock: { displayValue: '10:52' }, scoringPlay: true, awayScore: 3, homeScore: 3 }] },
      ],
      current: { plays: [{ id: 'p4', text: 'TOUCHDOWN in overtime', period: { number: 5 }, clock: { displayValue: '3:00' }, scoringPlay: true, awayScore: 9, homeScore: 3 }] },
    },
  };
  check('flatten keeps order', flattenSummaryPlays(data).map(p => p.id).join() === 'p1,p2,p3,p4');
  const out = parseScoringPlays('nfl', data);
  check('3 scores from drives', out.length === 3);
  check('team inferred from score change', out[2].team === 'DET' && out[1].team === 'CHI' && out[0].team === 'CHI');
  check('overtime label "OT 3:00"', out[0].period === 'OT 3:00');
  check('double overtime label', scoringPeriodLabel('nfl', { period: { number: 6 } }) === '2OT');
}

console.log('=== 5. empty and odd input ===');
{
  check('no data -> []', parseScoringPlays('nfl', null).length === 0);
  check('game not started -> []', parseScoringPlays('nfl', { header: header(DET, CHI), scoringPlays: [] }).length === 0);
  const out = parseScoringPlays('nhl', { plays: [{ id: 'z', text: 'Goal', scoringPlay: true }] });
  check('no header, no scores -> row still shows, empty score line', out.length === 1 && out[0].scoreLine === '' && out[0].team === '');
  check('duplicate ids kept once', parseScoringPlays('nfl', { scoringPlays: [{ id: '1', text: 'a' }, { id: '1', text: 'a' }] }).length === 1);
  check('sports: NFL, NHL, MLB only', ['nfl', 'nhl', 'mlb'].every(s => SCORING_PLAYS_SPORTS.has(s)) && !SCORING_PLAYS_SPORTS.has('nba') && !SCORING_PLAYS_SPORTS.has('wnba') && !SCORING_PLAYS_SPORTS.has('cricket'));
}

console.log('=== 6. what the explanation is asked about ===');
{
  const data = {
    header: header(DET, CHI),
    scoringPlays: [
      { id: 'sf', text: 'Team Safety', type: { text: 'Safety' }, team: { id: '8' }, period: { number: 2 }, clock: { displayValue: '1:13' }, homeScore: 12, awayScore: 10 },
      { id: 'td', text: 'Sam LaPorta 11 Yd pass from Jared Goff (Jake Bates Kick)', type: { text: 'Passing Touchdown' }, team: { id: '8' }, period: { number: 2 }, clock: { displayValue: '0:06' }, homeScore: 19, awayScore: 10 },
    ],
    drives: { previous: [
      { description: '3 plays, -8 yards, 1:04', team: { id: '3', abbreviation: 'CHI', displayName: 'Chicago Bears' }, plays: [{ id: 'sf', text: 'Team Safety', start: { downDistanceText: '3rd & 11 at CHI 9' } }] },
      { description: '8 plays, 71 yards, 1:07', team: { id: '8', abbreviation: 'DET', displayName: 'Detroit Lions' }, plays: [{ id: 'td', text: 'J.Goff pass short middle to S.LaPorta for 11 yards, TOUCHDOWN.', start: { downDistanceText: '1st & 10 at CHI 11' } }] },
    ] },
  };
  const [td, sf] = parseScoringPlays('nfl', data);
  check('row text stays ESPN\'s short line', td.text === 'Sam LaPorta 11 Yd pass from Jared Goff (Jake Bates Kick)');
  check('explanation is told it is a touchdown, and whose', td.explainText.includes('Passing Touchdown by the Detroit Lions (Q2 0:06).'));
  check('explanation gets the full play call', td.explainText.includes('Full play call: J.Goff pass short middle to S.LaPorta for 11 yards, TOUCHDOWN.'));
  check('explanation gets where the play began and the drive', td.explainText.includes('The play began on 1st & 10 at CHI 11.') && td.explainText.includes('It finished a drive of 8 plays, 71 yards, 1:07.'));
  check('score is marked as already counting the extra point', td.explainText.includes('with any extra point or two-point try already counted: DET 19 - CHI 10.'));
  check('a safety ends the OTHER team\'s drive', sf.explainText.includes("It ended the Chicago Bears' drive of 3 plays, -8 yards, 1:04.") && !sf.explainText.includes('It finished a drive'));
  check('no repeated full call when it equals the row text', !sf.explainText.includes('Full play call'));
  const mlb = parseScoringPlays('mlb', { header: header(DET, CHI), plays: [{ id: 'm', text: 'Simpson doubled to right, Hicks scored.', type: { text: 'Play Result' }, team: { id: '8' }, scoringPlay: true, homeScore: 1, awayScore: 0 }] })[0];
  check('baseball: empty "Play Result" label is dropped', !mlb.explainText.includes('Play Result') && mlb.explainText.includes('Scored by the Detroit Lions'));
  check('baseball: no football wording about extra points', !mlb.explainText.includes('extra point'));
  const bare = parseScoringPlays('nhl', { plays: [{ id: 'z', text: 'Goal', scoringPlay: true }] })[0];
  check('nothing known: the explanation is asked about the row text alone', bare.explainText === 'Goal.');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
