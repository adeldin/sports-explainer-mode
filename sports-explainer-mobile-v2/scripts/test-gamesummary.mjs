// Unit cases for the PURE game summary parser (lib/gameSummary.ts). No network / React.
//   npx tsx scripts/test-gamesummary.mjs
// Fixtures are trimmed copies of real ESPN game summaries fetched on 2026-11-28, keeping only the
// fields the parser reads (scripts/fixtures/):
//   summary-nfl-401873081.json         NFL Bears at Lions, 2026-11-26 (the design demo game)
//   summary-nfl-401872923-ot.json      NFL Saints at Lions, week 1, won in overtime
//   summary-cfb-401858528-3ot.json     College UCLA at Michigan, 2026-11-21, three overtimes
//   summary-nba-401909318.json         NBA Bulls at Hornets, 2026-11-25, 107-105 (phase 2c)
//   summary-cbb-401920544-ot.json      Men's college Creighton at Gonzaga, 2026-11-27, 97-89 in OT
// Phase 2d, fetched on 2026-11-28 (scripts trimmed the same way; baseball keeps only the plays the
// win-chance list and the scoring plays point at):
//   summary-nhl-401892806.json         NHL Rangers at Blackhawks, 2026-11-27, 1-2
//   summary-nhl-401892755-ot.json      NHL Blackhawks at Flames, 2026-11-21, 4-3 in overtime
//   summary-nhl-401892797-so.json      NHL Utah at Predators, 2026-11-27, 6-5 in a shootout
//   summary-mlb-401908046.json         2026 World Series Game 5, Brewers 4 at Rays 1 (the clincher)
//   summary-mlb-401908045-12inn.json   2026 World Series Game 4, Rays 4 Brewers 3 in 12 innings
//   summary-mlb-401908042.json         2026 World Series Game 1, Rays 2 at Brewers 3 (a save; the
//                                      home team did not bat in the 9th)
// Phase 2e, soccer, fetched on 2026-11-28 (trimmed to header, gameInfo, boxscore.teams, rosters
// and keyEvents):
//   summary-epl-401879226.json         Premier League, Man Utd 0 Brentford 4 (2026-11-28)
//   summary-laliga-401882804-og.json   LaLiga, Barcelona 3 Villarreal 2, with an own goal (2026-11-22)
//   summary-seriea-401875008.json      Serie A, Juventus 4 Venezia 0 (2026-11-22)
//   summary-bundesliga-401884732.json  Bundesliga, Union Berlin 1 RB Leipzig 5 (2026-11-21)
//   summary-worldcup-760517-aet.json   2026 World Cup final, Spain 1 Argentina 0 after extra time
//   summary-worldcup-760489-pens.json  2026 World Cup round of 32, Germany 1 Paraguay 1, Paraguay
//                                      won 4-3 on penalties after extra time
//   summary-mls-760067-pens.json       MLS playoffs 2025, Union 2 Fire 2, Union won 4-2 on
//                                      penalties with no extra time
//   summary-mls-401933723-live.json    MLS playoffs, Union 1 Revolution 0, IN PROGRESS at 90'+4'
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseGameSummary, parseWinChance, parseHeader, regulationSeconds, clockLabel, periodLabel,
  biggestSwings, GAME_SUMMARY_SPORTS, headerFromGame, shortPlayLabel,
  swingLabel, clockSeconds, flowConfig, boardPeriodLabels, SWING_MIN_POINTS,
  posterCenterLabel, isNamedBreak, inningLabel, englishOrdinal, pitchingDecision, HALF_INNING_SECONDS, parseSoccerTimeline } from '../lib/gameSummary.ts';
import { UI_STRINGS } from '../lib/strings.ts';
import { teamStatNote, playerStatNote, STAT_NOTES_FOR_REVIEW } from '../lib/statNotes.ts';

const here = dirname(fileURLToPath(import.meta.url));
const load = name => JSON.parse(readFileSync(join(here, 'fixtures', name), 'utf8'));

let pass = 0, fail = 0;
const check = (name, cond) => { if (cond) pass++; else fail++; console.log(`  ${cond ? 'PASS' : 'FAIL'} - ${name}`); };
const near = (a, b, tol = 1) => typeof a === 'number' && Math.abs(a - b) <= tol;

console.log('=== 1. Bears at Lions: score header ===');
const raw = load('summary-nfl-401873081.json');
const g = parseGameSummary('nfl', raw, '401873081');
{
  const h = g?.header;
  check('header parsed', !!h);
  check('final', h?.state === 'post' && h?.completed === true);
  check('away is CHI, home is DET', h?.away.abbr === 'CHI' && h?.home.abbr === 'DET');
  check('CHI by quarter 0 10 14 15 = 39', JSON.stringify(h?.away.periods) === '[0,10,14,15]' && h?.away.score === 39);
  check('DET by quarter 3 16 7 9 = 35', JSON.stringify(h?.home.periods) === '[3,16,7,9]' && h?.home.score === 35);
  check('period labels 1-4', JSON.stringify(h?.periodLabels) === '["1","2","3","4"]');
  check('records 9-2 and 8-3', h?.away.record === '9-2' && h?.home.record === '8-3');
  check('CHI won', h?.away.winner === true && h?.home.winner === false);
  check('colours with #', h?.away.color === '#0b1c3a' && h?.away.altColor === '#e64100' && h?.home.color === '#0076b6');
  check('venue and attendance', h?.venue === 'Ford Field' && h?.attendance === 64316);
  check('short names', h?.away.shortName === 'Bears' && h?.home.shortName === 'Lions');
}

console.log('=== 2. Team stats ===');
{
  const t = Object.fromEntries((g?.teamStats ?? []).map(r => [r.key, r]));
  check('nine stats in allowlist order', g?.teamStats?.length === 9 && g.teamStats[0].key === 'totalYards' && g.teamStats[8].key === 'possessionTime');
  check('total yards 458 and 549', t.totalYards?.away === '458' && t.totalYards?.home === '549' && t.totalYards?.awayValue === 458);
  check('third downs 7-14 and 4-12', t.thirdDownEff?.away === '7-14' && t.thirdDownEff?.home === '4-12');
  check('third down bars are rates', near(t.thirdDownEff?.awayValue, 0.5, 0.001) && near(t.thirdDownEff?.homeValue, 1 / 3, 0.001));
  check('yards per play 6.4 and 8.1', t.yardsPerPlay?.awayValue === 6.4 && t.yardsPerPlay?.homeValue === 8.1);
  check('penalty bars use yards (25, 70), fewer is better', t.totalPenaltiesYards?.awayValue === 25 && t.totalPenaltiesYards?.homeValue === 70 && t.totalPenaltiesYards?.lowerIsBetter);
  check('times sacked 4 and 1', t.sacksYardsLost?.away === '4-33' && t.sacksYardsLost?.awayValue === 4 && t.sacksYardsLost?.homeValue === 1);
  check('turnovers 1 and 1', t.turnovers?.awayValue === 1 && t.turnovers?.homeValue === 1 && t.turnovers?.lowerIsBetter);
  check('possession in seconds 1767 and 1833', t.possessionTime?.awayValue === 1767 && t.possessionTime?.homeValue === 1833);
  check('rushing 146/246, passing 312/303', t.rushingYards?.homeValue === 246 && t.netPassingYards?.awayValue === 312);
}

console.log('=== 3. Player leaders ===');
{
  const L = g?.leaders ?? [];
  const find = (name, cat) => L.find(l => l.name === name && l.category === cat);
  const cw = find('Caleb Williams', 'passing');
  check('six leaders (3 categories x 2 teams)', L.length === 6);
  check('Williams passing line', cw?.side === 'away' && cw?.teamAbbr === 'CHI'
    && JSON.stringify(cw?.stats) === JSON.stringify([
      { label: 'C/ATT', value: '30/44' }, { label: 'YDS', value: '345' }, { label: 'TD', value: '2' },
      { label: 'INT', value: '0' }, { label: 'SACKS', value: '4-33' }, { label: 'RTG', value: '106.7' }]));
  const gibbs = find('Jahmyr Gibbs', 'rushing');
  check('Gibbs 21 CAR, 205 YDS, 9.8 AVG, 3 TD, LONG 70', gibbs?.stats.map(s => s.value).join(' ') === '21 205 9.8 3 70');
  const asb = find('Amon-Ra St. Brown', 'receiving');
  check('St. Brown 7 REC 146 YDS 0 TD 10 TGTS 28 LONG', asb?.stats.map(s => `${s.value} ${s.label}`).join(', ') === '7 REC, 146 YDS, 0 TD, 10 TGTS, 28 LONG');
  check('order: passing away, passing home, rushing...', L[0]?.category === 'passing' && L[0]?.side === 'away' && L[1]?.side === 'home' && L[2]?.category === 'rushing');
}

console.log('=== 4. Win chance ===');
const wc = g?.winChance;
{
  check('series parsed', !!wc && wc.points.length > 150);
  check('complete, ends at 3600', wc?.complete === true && wc?.endSeconds === 3600 && wc?.lastSeconds === 3600);
  check('seconds never go backwards', wc?.points.every((p, i, a) => i === 0 || p.seconds >= a[i - 1].seconds));
  const peak = wc?.points.reduce((m, p) => (p.homePct > m.homePct ? p : m), wc.points[0]);
  check('Detroit peaks at 95.3', peak?.homePct === 95.3);
  check('...at Q4 8:20 (3100 s)', peak?.period === 4 && peak?.clock === '8:20' && peak?.seconds === 3100);
  const sw = wc?.swings ?? [];
  check('three swings', sw.length === 3);
  const last = sw.find(s => s.seconds === 3597);
  check('swings include the last play, about 47 to 0', !!last && near(last.before, 47) && near(last.after, 0));
  const int = sw.find(s => s.period === 4 && s.clock === '5:34');
  check('swings include the interception at Q4 5:34, about 82 to 65', !!int && near(int.before, 82) && near(int.after, 65) && /interception/i.test(int.type));
  const run = sw.find(s => s.period === 4 && s.clock === '8:20');
  check('swings include the 70-yard run at Q4 8:20, to about 95', !!run && near(run.after, 95));
  check('biggest first', sw[0] === last);
  check('regulationSeconds Q4 5:34 = 3266', regulationSeconds(4, '5:34') === 3266);
  check('regulationSeconds Q1 15:00 = 0', regulationSeconds(1, '15:00') === 0);
}

console.log('=== 5. Scoring plays with their win-chance change ===');
{
  const sc = g?.scoringChances ?? [];
  check('13 scoring plays', sc.length === 13);
  const lastSc = sc[12];
  check('last score: CHI, 39-35 at Q4 0:03, CHI gain about +47', lastSc?.teamAbbr === 'CHI' && lastSc?.side === 'away'
    && lastSc?.awayScore === 39 && lastSc?.homeScore === 35 && lastSc?.clock === '0:03' && near(lastSc?.gain, 47));
  const run = sc.find(s => s.clock === '8:20');
  check('Gibbs 70-yard run: DET +15 or so (80 to 95)', run?.side === 'home' && near(run?.before, 80) && near(run?.after, 95) && near(run?.gain, 15.5, 0.11));
  const safety = sc.find(s => s.clock === '1:13');
  check('safety: DET gain about +10', safety?.side === 'home' && near(safety?.gain, 9.5, 0.6));
  check('first score at 212 s', sc[0]?.seconds === 212);
}

console.log('=== 6. A game in progress (cut at Q4 7:20) ===');
{
  const cut = structuredClone(raw);
  const pts = wc.points;
  const at = pts.findIndex(p => p.period === 4 && p.clock === '7:20');
  const keep = new Set(pts.slice(0, at + 1).map(p => p.playId));
  const lastId = pts[at].playId;
  const ids = cut.winprobability.map(w => w.playId);
  cut.winprobability = cut.winprobability.slice(0, ids.indexOf(lastId) + 1);
  // Drives: keep plays up to and including the cut play.
  let done = false;
  cut.drives.previous = cut.drives.previous.map(d => {
    if (done) return null;
    const i = d.plays.findIndex(p => p.id === lastId);
    if (i >= 0) { done = true; return { plays: d.plays.slice(0, i + 1) }; }
    return d;
  }).filter(Boolean);
  const st = cut.header.competitions[0].status;
  st.type = { state: 'in', completed: false, shortDetail: '7:20 - 4th' };
  st.period = 4; st.displayClock = '7:20';
  cut.scoringPlays = cut.scoringPlays.filter(s => keep.has(s.id));
  const live = parseGameSummary('nfl', cut, '401873081');
  check('header says in progress', live?.header?.state === 'in' && live?.header?.completed === false);
  check('series not complete', live?.winChance?.complete === false);
  check('series stops at the latest play (3160 s)', live?.winChance?.lastSeconds === 3160);
  check('x axis still the full game', live?.winChance?.endSeconds === 3600);
  check('no swing after the cut', live?.winChance?.swings.every(s => s.seconds <= 3160));
  check('12 scoring plays so far', live?.scoringChances?.length === 12);
  // Without a header the series still knows it is not finished (no End of Game play).
  const noHeader = parseWinChance('nfl', cut, null);
  check('no header: not complete', noHeader?.complete === false);
  check('no header, full game: complete', parseWinChance('nfl', raw, null)?.complete === true);
  check('clock label Q4 7:20', clockLabel(4, '7:20') === 'Q4 7:20');
}

console.log('=== 7. Missing pieces ===');
{
  // Soccer joined in phase 2e; rugby, tennis, golf and cricket still have no summary.
  check('unsupported sport returns null', parseGameSummary('rugby', raw) === null && !GAME_SUMMARY_SPORTS.has('rugby') && !GAME_SUMMARY_SPORTS.has('tennis')
    && !GAME_SUMMARY_SPORTS.has('nationscup') && !GAME_SUMMARY_SPORTS.has('cricket') && !GAME_SUMMARY_SPORTS.has('golf'));
  check('not an object returns null', parseGameSummary('nfl', null) === null);
  const bare = parseGameSummary('nfl', { header: raw.header });
  check('header only: other parts null', !!bare?.header && bare.teamStats === null && bare.leaders === null && bare.winChance === null && bare.scoringChances === null);
  const noWp = structuredClone(raw); delete noWp.winprobability;
  const n = parseGameSummary('nfl', noWp);
  check('no win probability: winChance and scoringChances null, stats still there', n?.winChance === null && n?.scoringChances === null && n?.teamStats?.length === 9);
  const oneStat = structuredClone(raw);
  oneStat.boxscore.teams.forEach(t => { t.statistics = t.statistics.filter(s => s.name !== 'yardsPerPlay'); });
  check('a missing stat is left out', parseGameSummary('nfl', oneStat)?.teamStats?.length === 8);
  const pre = structuredClone(raw);
  pre.header.competitions[0].status.type = { state: 'pre', shortDetail: '11/26 - 12:30 PM EST' };
  pre.header.competitions[0].competitors.forEach(c => { delete c.linescores; delete c.score; });
  const ph = parseHeader('nfl', pre);
  check('scheduled game: no period columns, no score', ph?.state === 'pre' && ph?.periodLabels.length === 0 && ph?.home.score === null);
  check('biggestSwings on a flat line is empty', biggestSwings([
    { playId: 'a', seconds: 0, homePct: 50 }, { playId: 'b', seconds: 10, homePct: 50 }]).length === 0);
}

console.log('=== 8. NFL overtime (Saints at Lions, week 1) ===');
{
  const ot = parseGameSummary('nfl', load('summary-nfl-401872923-ot.json'));
  const w = ot?.winChance;
  check('five period columns ending OT', ot?.header?.periodLabels.join(' ') === '1 2 3 4 OT');
  check('one 10-minute overtime: axis ends at 4200', w?.overtime.length === 1 && w?.overtime[0].startSeconds === 3600 && w?.endSeconds === 4200);
  const first = w?.points.find(p => p.period === 5);
  check('first overtime play near 3600', first && first.seconds >= 3600 && first.seconds < 3620);
  check('game won at OT 1:34 (3600 + 506 = 4106)', w?.lastSeconds === 4106);
  check('complete', w?.complete === true);
  check('labels', periodLabel(5) === 'OT' && periodLabel(6) === '2OT' && clockLabel(5, '1:34') === 'OT 1:34');
}

console.log('=== 9. College, three overtimes (UCLA at Michigan) ===');
{
  const c = parseGameSummary('cfb', load('summary-cfb-401858528-3ot.json'));
  const w = c?.winChance;
  check('cfb is supported', GAME_SUMMARY_SPORTS.has('cfb') && !!c);
  check('line score 1 2 3 4 OT 2OT 3OT', c?.header?.periodLabels.join(' ') === '1 2 3 4 OT 2OT 3OT');
  check('MICH 18, UCLA 16', c?.header?.home.score === 18 && c?.header?.away.score === 16);
  check('three untimed overtimes laid out after 3600', w?.overtime.length === 3 && w.overtime[0].startSeconds === 3600 && w.endSeconds === 3600 + 3 * 240);
  check('overtime points in order and inside their periods', w?.points.filter(p => p.period > 4).every((p, i, a) =>
    (i === 0 || p.seconds >= a[i - 1].seconds) && p.seconds >= 3600 + (p.period - 5) * 240 && p.seconds <= 3600 + (p.period - 4) * 240));
  check('stats present without yardsPerPlay or sacks', c?.teamStats?.some(r => r.key === 'totalYards') && !c?.teamStats?.some(r => r.key === 'yardsPerPlay' || r.key === 'sacksYardsLost'));
  check('passing leader has no RTG column in college', c?.leaders?.find(l => l.category === 'passing')?.stats.every(s => s.label !== 'RTG'));
  // ESPN has no win-chance entry for 2 of the 9 scores here; those two are left out, not guessed.
  check('7 of 9 scoring plays have a change (2 have no win-chance entry)', c?.scoringChances?.length === 7);
  check('the winning 2-point play in 3OT moves MICH to 100', c?.scoringChances?.at(-1)?.teamAbbr === 'MICH' && c?.scoringChances?.at(-1)?.after === 100);
  check('untimed overtime clock label is just the period', clockLabel(6, '0:00', 4, false) === '2OT');
}

console.log('\n=== 2.0 Game view helpers: headerFromGame, shortPlayLabel ===');
{
  const fin = headerFromGame({ homeTeam: 'LIV', awayTeam: 'ARS', homeTeamFull: 'Liverpool', awayTeamFull: 'Arsenal', homeScore: '2', awayScore: '1', status: 'FT', state: 'post', homeRecord: '10-2-1' });
  check('final board game: state post, completed', fin.state === 'post' && fin.completed === true);
  check('scores parsed as numbers', fin.home.score === 2 && fin.away.score === 1);
  check('winner set on the home side only', fin.home.winner === true && fin.away.winner === false);
  check('no score by period table', fin.periodLabels.length === 0 && fin.home.periods.length === 0);
  check('full names and record carried', fin.home.name === 'Liverpool' && fin.home.record === '10-2-1' && fin.away.record === null);
  const pre = headerFromGame({ homeTeam: 'NYY', awayTeam: 'BOS', homeScore: '0', awayScore: '0', status: '7:05 PM', state: 'pre' });
  check('scheduled game: no scores shown, nobody won', pre.state === 'pre' && pre.home.score === null && pre.away.score === null && !pre.home.winner);
  const odd = headerFromGame({ homeTeam: 'A', awayTeam: 'B', homeScore: '', awayScore: '245/6', status: 'Live', state: 'in' });
  check('live game with a non-number score keeps it as text', odd.state === 'in' && odd.away.score === null && odd.away.scoreText === '245/6' && odd.home.scoreText === undefined);
  check('short label stops at the first bracket', shortPlayLabel('D.Swift 2 Yd Run (J.Bates Kick)') === 'D.Swift 2 Yd Run');
  check('short label of a plain sentence', shortPlayLabel('Caleb Williams Pass to DJ Moore for 22 yds') === 'Caleb Williams Pass to DJ…');
  check('short label of nothing is null', shortPlayLabel('') === null);
  check('short label keeps a spaced initial (live college wording)', shortPlayLabel('J. Fette pass to R. Harris for 70 yds, for a TD (Ca. Smith KICK)') === 'J. Fette pass to R. Harris…');
  check('short label keeps a two-letter initial', shortPlayLabel('Ca. Smith 32 yd FG GOOD') === 'Ca. Smith 32 yd FG GOOD');
  check('short label still stops at a sentence end', shortPlayLabel('Touchdown Bears. The kick is good') === 'Touchdown Bears');
}

console.log('\n=== 10. Turning points: only swings of 8 points or more, with plain labels ===');
{
  check('threshold is 8', SWING_MIN_POINTS === 8);
  const pts = (pcts) => pcts.map((homePct, i) => ({ playId: `p${i}`, seconds: i * 60, homePct, period: 1, clock: '', scoring: false, type: '', text: '' }));
  check('a blowout creeping 96 97 98 99 has no turning points', biggestSwings(pts([96, 97, 98, 99])).length === 0);
  check('a 7.9-point swing is not one', biggestSwings(pts([50, 57.9])).length === 0);
  check('an 8-point swing is one', biggestSwings(pts([50, 58])).length === 1);
  check('every NFL swing is at least 8', wc.swings.every(s => Math.abs(s.delta) >= 8));
  const sw = wc.swings;
  const td = sw.find(s => s.clock === '0:03');
  const int = sw.find(s => s.clock === '5:34');
  check('swings carry the scoring flag', td?.scoring === true && int?.scoring === false);
  const scoreText = new Map((g?.scoringChances ?? []).map(s => [s.playId, s.text]));
  check('scoring swing: short scoring text', swingLabel(td, scoreText.get(td.playId)) === 'Rome Odunze 6 Yd pass from…');
  check('other swing: ESPN play type', swingLabel(int, scoreText.get(int.playId)) === 'Pass Interception Return');
  const raw1 = { scoring: false, type: 'Rush', text: '(07:41) No Huddle-Shotgun G.Smith up the middle' };
  check('never the raw play-by-play line', swingLabel(raw1) === 'Rush');
  check('football scoring play without scoring text falls back to its type', swingLabel({ scoring: true, type: 'Passing Touchdown', text: '(0:03) (Shotgun) C.Williams pass' }) === 'Passing Touchdown');
  check('nothing to say is null', swingLabel({ scoring: false, type: '', text: 'x' }) === null);
}

console.log('\n=== 11. NBA: Bulls 107 at Hornets 105 (event 401909318) ===');
const nbaRaw = load('summary-nba-401909318.json');
const nba = parseGameSummary('nba', nbaRaw, '401909318');
{
  const h = nba?.header;
  check('nba and wnba are supported', GAME_SUMMARY_SPORTS.has('nba') && GAME_SUMMARY_SPORTS.has('wnba'));
  check('final, CHI away, CHA home', h?.state === 'post' && h?.away.abbr === 'CHI' && h?.home.abbr === 'CHA');
  check('four quarter columns', h?.periodLabels.join(' ') === '1 2 3 4');
  const sum = t => t.periods.reduce((a, b) => a + (b ?? 0), 0);
  check('CHI 21 25 27 34 sums to 107', JSON.stringify(h?.away.periods) === '[21,25,27,34]' && sum(h.away) === 107 && h.away.score === 107);
  check('CHA 23 25 23 34 sums to 105', JSON.stringify(h?.home.periods) === '[23,25,23,34]' && sum(h.home) === 105 && h.home.score === 105);
  check('records 6-12 and 4-13, CHI won', h?.away.record === '6-12' && h?.home.record === '4-13' && h?.away.winner && !h?.home.winner);
  check('venue Spectrum Center', h?.venue === 'Spectrum Center' && typeof h?.attendance === 'number');
  check('short names from team.name', h?.away.shortName === 'Bulls' && h?.home.shortName === 'Hornets');
  check('team colours', h?.away.color === '#ce1141' && h?.home.color === '#008ca8');

  const keys = (nba?.teamStats ?? []).map(r => r.key).join(' ');
  check('nine basketball stats in the set order', keys === 'fieldGoalPct threePointFieldGoalPct freeThrowPct totalRebounds assists turnovers pointsInPaint fastBreakPoints largestLead');
  const t = Object.fromEntries((nba?.teamStats ?? []).map(r => [r.key, r]));
  check('field goal % 50 and 41', t.fieldGoalPct?.away === '50' && t.fieldGoalPct?.homeValue === 41);
  check('3-point % 42 and 32', t.threePointFieldGoalPct?.awayValue === 42 && t.threePointFieldGoalPct?.homeValue === 32);
  check('free throw % 80 and 85', t.freeThrowPct?.awayValue === 80 && t.freeThrowPct?.homeValue === 85);
  check('rebounds 36 and 47', t.totalRebounds?.awayValue === 36 && t.totalRebounds?.homeValue === 47);
  check('assists 25 and 20', t.assists?.awayValue === 25 && t.assists?.homeValue === 20);
  check('turnovers 11 and 11, fewer is better', t.turnovers?.awayValue === 11 && t.turnovers?.homeValue === 11 && t.turnovers.lowerIsBetter);
  check('paint 48 and 46, fast break 9 and 14, largest lead 8 and 8', t.pointsInPaint?.awayValue === 48 && t.pointsInPaint?.homeValue === 46
    && t.fastBreakPoints?.awayValue === 9 && t.fastBreakPoints?.homeValue === 14 && t.largestLead?.awayValue === 8 && t.largestLead?.homeValue === 8);
  check('every stat parses to a number', (nba?.teamStats ?? []).every(r => Number.isFinite(r.awayValue) && Number.isFinite(r.homeValue)));

  const L = nba?.leaders ?? [];
  const find = (cat, side) => L.find(l => l.category === cat && l.side === side);
  check('six leaders (points, rebounds, assists x 2 teams)', L.length === 6);
  check('Brandon Miller 35 PTS, 13-25 FG, 4-9 3PT, 5-5 FT, 34 MIN', find('points', 'home')?.name === 'Brandon Miller'
    && find('points', 'home')?.stats.map(s => `${s.value} ${s.label}`).join(', ') === '35 PTS, 13-25 FG, 4-9 3PT, 5-5 FT, 34 MIN');
  check('Matas Buzelis leads CHI with 24 PTS', find('points', 'away')?.name === 'Matas Buzelis' && find('points', 'away')?.stats[0].value === '24');
  check('Moussa Diabate 14 REB, 8 OREB, 6 DREB', find('rebounds', 'home')?.stats.slice(0, 3).map(s => s.value).join(' ') === '14 8 6');
  check('Josh Giddey 11 REB with +/-', find('rebounds', 'away')?.name === 'Josh Giddey' && find('rebounds', 'away')?.stats.some(s => s.label === '+/-'));
  check('Tre Jones 8 AST, Coby White 6 AST', find('assists', 'away')?.stats[0].value === '8' && find('assists', 'home')?.name === 'Coby White');

  const w = nba?.winChance;
  check('win-chance series parsed', !!w && w.points.length > 400);
  check('48 minutes: axis ends at 2880, no overtime', w?.endSeconds === 2880 && w?.overtime.length === 0 && w?.lastSeconds === 2880);
  check('final: complete, ends at 0 for home (away CHI won)', w?.complete === true && w?.points.at(-1)?.homePct === 0);
  check('no score dots for basketball', w?.scoreDots === false && nba?.scoringChances === null);
  check('seconds never go backwards', w?.points.every((p, i, a) => i === 0 || p.seconds >= a[i - 1].seconds));
  check('turning points are 8 points or more', (w?.swings ?? []).length > 0 && w.swings.every(s => Math.abs(s.delta) >= 8));
  const hield = w?.swings.find(s => s.clock === '3:04');
  check('scoring swing labelled from the play text', swingLabel(hield, null, true) === 'Buddy Hield makes 25-foot…');
  const chal = w?.swings.find(s => s.clock === '1:15');
  check('non-scoring swing labelled by type, not "(01:15) [Hornets]..."', swingLabel(chal, null, true) === "Coach's Challenge (Overturned)");
  check('clock "45.7" reads as 45.7 seconds, "0.0" as 0', clockSeconds('45.7') === 45.7 && clockSeconds('0.0') === 0 && clockSeconds('8:20') === 500);
  check('NBA period maths: 4 x 720', flowConfig('nba')?.periodSeconds === 720 && flowConfig('nba')?.regulationPeriods === 4);
  check('WNBA period maths: 4 x 600', flowConfig('wnba')?.periodSeconds === 600 && flowConfig('wnba')?.regulationPeriods === 4);
  check('no header: the End Game play marks the NBA final complete', parseWinChance('nba', nbaRaw, null)?.complete === true);
}

console.log('\n=== 12. NBA overtime and WNBA lengths (synthetic plays on the real shape) ===');
{
  const mk = (sport, plays) => parseWinChance(sport, {
    plays: plays.map((p, i) => ({ id: String(i), period: { number: p[0] }, clock: { displayValue: p[1] }, homeScore: 0, awayScore: 0, type: { text: p[2] ?? '' }, text: '' })),
    winprobability: plays.map((_, i) => ({ playId: String(i), homeWinPercentage: 0.5 })),
  }, null);
  const ot = mk('nba', [[1, '12:00'], [4, '0.0'], [5, '5:00'], [5, '2:30'], [6, '5:00'], [6, '0.0', 'End Game']]);
  check('NBA: overtimes of 5 minutes after 2880', ot?.overtime.map(o => o.startSeconds).join(' ') === '2880 3180' && ot?.endSeconds === 3480);
  check('NBA: OT 2:30 is 2880 + 150', ot?.points[3].seconds === 3030);
  check('no header: "End Game" marks it complete', ot?.complete === true);
  const wn = mk('wnba', [[1, '10:00'], [2, '5:00'], [4, '0.0']]);
  check('WNBA: Q2 5:00 is 900 s, the game is 2400', wn?.points[1].seconds === 900 && wn?.endSeconds === 2400);
}

console.log('\n=== 13. Men\'s college: Creighton 97 at Gonzaga 89, overtime (event 401920544) ===');
{
  const c = parseGameSummary('cbb', load('summary-cbb-401920544-ot.json'), '401920544');
  const h = c?.header;
  check('cbb is supported', GAME_SUMMARY_SPORTS.has('cbb') && !!c);
  check('two halves and an overtime', h?.periodLabels.join(' ') === '1 2 OT');
  const sum = t => t.periods.reduce((a, b) => a + (b ?? 0), 0);
  check('CREI 34 47 16 = 97, GONZ 39 42 8 = 89', sum(h.away) === 97 && h.away.score === 97 && sum(h.home) === 89 && h.home.score === 89);
  check('nine stats', c?.teamStats?.length === 9);
  check('no +/- column in college', (c?.leaders ?? []).every(l => l.stats.every(s => s.label !== '+/-')) && c?.leaders?.length === 6);
  const w = c?.winChance;
  check('two 20-minute halves then a 5-minute overtime', w?.overtime.length === 1 && w.overtime[0].startSeconds === 2400 && w.endSeconds === 2700);
  check('ends at 0 for home (away CREI won)', w?.complete && w.points.at(-1)?.homePct === 0);
  check('halves are H1 and H2', flowConfig('cbb')?.periodPrefix === 'H' && clockLabel(2, '4:11', 2, true, 'H') === 'H2 4:11' && clockLabel(3, '1:00', 2, true, 'H') === 'OT 1:00');
}

console.log('\n=== 14. Basketball definitions (lib/statNotes.ts) ===');
{
  const nbaKeys = (nba?.teamStats ?? []).map(r => r.key);
  check('every basketball team stat has a definition', nbaKeys.every(k => !!teamStatNote('nba', k) && !!teamStatNote('wnba', k) && !!teamStatNote('cbb', k)));
  const labels = new Set((nba?.leaders ?? []).flatMap(l => l.stats.map(s => s.label)));
  check('every player label shown has a definition', [...labels].every(l => !!playerStatNote('nba', l)));
  check('football turnovers note is not the basketball one', teamStatNote('nfl', 'turnovers') !== teamStatNote('nba', 'turnovers'));
  const all = Object.values(STAT_NOTES_FOR_REVIEW).flatMap(m => Object.values(m));
  check('no em dash or long dash in any definition', all.every(t => !/[\u2012-\u2015]/.test(t)));
  const bb = [...Object.values(STAT_NOTES_FOR_REVIEW.basketballTeam), ...Object.values(STAT_NOTES_FOR_REVIEW.basketballPlayer)];
  check('basketball wording has no "he" or "his" (WNBA too)', bb.every(t => !/\b(he|his|him)\b/i.test(t)));
  check('no stat note for a sport without one', teamStatNote('epl', 'assists') === null && playerStatNote('tennis', 'PTS') === null);
  check('no basketball note leaks into hockey or baseball', teamStatNote('nhl', 'assists') === null && teamStatNote('mlb', 'fieldGoalPct') === null);
}

console.log('\n=== 15. Poster from the scoreboard game (every ESPN sport) ===');
{
  const nhl = headerFromGame({ sport: 'nhl', homeTeam: 'VGK', awayTeam: 'WPG', homeScore: '5', awayScore: '4', status: 'Final/SO', state: 'post',
    homeColor: '#344043', awayColor: '#041e42', homeShort: 'Golden Knights', awayShort: 'Jets', homeRecord: '15-7-5',
    homeLinescores: [2, 1, 1, 0, 1], awayLinescores: [2, 1, 1, 0, 0] });
  check('NHL shootout columns 1 2 3 OT SO', nhl.periodLabels.join(' ') === '1 2 3 OT SO');
  check('NHL periods carried', JSON.stringify(nhl.home.periods) === '[2,1,1,0,1]');
  check('colours and short names carried', nhl.home.color === '#344043' && nhl.away.color === '#041e42' && nhl.home.shortName === 'Golden Knights');
  const live = headerFromGame({ sport: 'nhl', homeTeam: 'A', awayTeam: 'B', homeScore: '1', awayScore: '2', status: '10:00 - 2nd', state: 'in',
    homeLinescores: [1, 0], awayLinescores: [2, 0] });
  check('live NHL padded to three periods', live.periodLabels.join(' ') === '1 2 3' && live.home.periods[2] === null);
  check('NHL playoff double overtime', boardPeriodLabels('nhl', 5, 'Final/2OT').join(' ') === '1 2 3 OT 2OT');
  check('MLB extra innings are numbered', boardPeriodLabels('mlb', 10, 'Final/10').at(-1) === '10');
  check('soccer has no table', boardPeriodLabels('epl', 2).length === 0);
  const noLines = headerFromGame({ sport: 'nhl', homeTeam: 'A', awayTeam: 'B', homeScore: '1', awayScore: '0', status: 'Final', state: 'post' });
  check('no linescores, no table', noLines.periodLabels.length === 0 && noLines.home.periods.length === 0);
  check('bad colour ignored', headerFromGame({ sport: 'nba', homeTeam: 'A', awayTeam: 'B', homeScore: '1', awayScore: '0', status: '', state: 'post', homeColor: 'red' }).home.color === null);
}

const sum = t => t.periods.reduce((a, b) => a + (b ?? 0), 0);
const notesClean = map => Object.values(map).every(t => !/[‒-―]/.test(t) && !/\b(he|his|him)\b/i.test(t));

console.log('\n=== 16. Poster centre label in a break (every sport) ===');
{
  const base = { state: 'in', completed: false, statusName: 'STATUS_IN_PROGRESS', statusDetail: '6:41 - 4th Quarter', period: 4, clock: '6:41' };
  const nbaF = flowConfig('nba'), nflF = flowConfig('nfl'), nhlF = flowConfig('nhl'), cbbF = flowConfig('cbb'), mlbF = flowConfig('mlb');
  check('running clock: period and clock', posterCenterLabel(base, nbaF, 'Final', 'x') === 'Q4 6:41');
  const half = { ...base, statusName: 'STATUS_HALFTIME', statusDetail: 'Halftime', period: 2, clock: '0.1' };
  check('NBA halftime reads "Halftime", not "Q2 0.1"', posterCenterLabel(half, nbaF, 'Final', 'x') === 'Halftime');
  check('NFL halftime', posterCenterLabel({ ...half, clock: '0:00' }, nflF, 'Final', 'x') === 'Halftime');
  check('college basketball halftime', posterCenterLabel(half, cbbF, 'Final', 'x') === 'Halftime');
  const endQ = { ...base, statusName: 'STATUS_END_PERIOD', statusDetail: 'End of 1st Quarter', period: 1, clock: '0.0' };
  check('end of a quarter', posterCenterLabel(endQ, nbaF, 'Final', 'x') === 'End of 1st Quarter');
  const inter = { ...base, statusName: 'STATUS_END_PERIOD', statusDetail: 'End of 2nd', period: 2, clock: '0:00' };
  check('NHL intermission', posterCenterLabel(inter, nhlF, 'Final', 'x') === 'End of 2nd');
  check('NHL running: P2 12:31', posterCenterLabel({ ...base, statusDetail: '12:31 - 2nd', period: 2, clock: '12:31' }, nhlF, 'Final', 'x') === 'P2 12:31');
  check('a delay', posterCenterLabel({ ...base, statusName: 'STATUS_DELAYED', statusDetail: 'Delayed' }, nflF, 'Final', 'x') === 'Delayed');
  check('baseball always shows its status ("Top 7th")', posterCenterLabel({ ...base, statusDetail: 'Top 7th', period: 7, clock: '0:00' }, mlbF, 'Final', 'x') === 'Top 7th');
  check('baseball rain delay', posterCenterLabel({ ...base, statusName: 'STATUS_RAIN_DELAY', statusDetail: 'Rain Delay', period: 5 }, mlbF, 'Final', 'x') === 'Rain Delay');
  const fin = { ...base, state: 'post', completed: true, statusName: 'STATUS_FINAL' };
  check('final: the translated word', posterCenterLabel({ ...fin, statusDetail: 'Final' }, nflF, 'Final', 'x') === 'Final'
    && posterCenterLabel({ ...fin, statusDetail: 'Final' }, nflF, 'Final', 'x').length === 5
    && posterCenterLabel({ ...fin, statusDetail: 'Final' }, nflF, 'Endstand', 'x') === 'Endstand');
  check('final in overtime keeps the marker', posterCenterLabel({ ...fin, statusDetail: 'Final/OT' }, nhlF, 'Final', 'x') === 'Final/OT'
    && posterCenterLabel({ ...fin, statusDetail: 'Final/OT' }, nhlF, 'Final', 'x') !== 'Final');
  check('shootout and extra innings', posterCenterLabel({ ...fin, statusDetail: 'Final/SO' }, nhlF, 'Fin', 'x') === 'Fin/SO'
    && posterCenterLabel({ ...fin, statusDetail: 'Final/12' }, mlbF, 'Final', 'x') === 'Final/12');
  check('scheduled: the fallback', posterCenterLabel({ ...base, state: 'pre' }, nflF, 'Final', '7:05 PM') === '7:05 PM');
  check('no header: the fallback', posterCenterLabel(null, nflF, 'Final', 'Live') === 'Live');
  // A poster built from the scoreboard has no status name: its words decide.
  const board = headerFromGame({ sport: 'nba', homeTeam: 'A', awayTeam: 'B', homeScore: '50', awayScore: '48', status: 'Halftime', state: 'in' });
  check('scoreboard poster at halftime', board.statusName === '' && isNamedBreak(board) && posterCenterLabel(board, nbaF, 'Final', 'x') === 'Halftime');
  const boardFin = headerFromGame({ sport: 'nhl', homeTeam: 'A', awayTeam: 'B', homeScore: '3', awayScore: '2', status: 'Final/OT', state: 'post' });
  check('scoreboard poster final in overtime', posterCenterLabel(boardFin, null, 'Final', 'x') === 'Final/OT');
  const soccer = headerFromGame({ homeTeam: 'A', awayTeam: 'B', homeScore: '1', awayScore: '0', status: 'FT', state: 'post' });
  check('soccer full time still reads the translated Final', posterCenterLabel(soccer, null, 'Final', 'x') === 'Final');
  check('a running board game is not a break', !isNamedBreak({ statusName: '', statusDetail: '6:41 - 4th' }));
}

console.log('\n=== 17. NHL: Rangers 1 at Blackhawks 2 (event 401892806) ===');
const nhlRaw = load('summary-nhl-401892806.json');
const nhl = parseGameSummary('nhl', nhlRaw, '401892806');
{
  const h = nhl?.header;
  check('nhl is supported', GAME_SUMMARY_SPORTS.has('nhl') && !!nhl);
  check('final, NYR away, CHI home', h?.state === 'post' && h?.away.abbr === 'NYR' && h?.home.abbr === 'CHI' && h?.statusName === 'STATUS_FINAL');
  check('three period columns', h?.periodLabels.join(' ') === '1 2 3');
  check('NYR 1 0 0 = 1, CHI 2 0 0 = 2 (line score sums to the final)', JSON.stringify(h?.away.periods) === '[1,0,0]' && sum(h.away) === h.away.score && h.away.score === 1
    && JSON.stringify(h?.home.periods) === '[2,0,0]' && sum(h.home) === h.home.score && h.home.score === 2);
  check('records, CHI won', h?.away.record === '13-11-1' && h?.home.record === '10-14-2' && h?.home.winner && !h?.away.winner);
  check('venue and attendance', h?.venue === 'United Center' && h?.attendance === 20302);
  check('short names and colours', h?.away.shortName === 'Rangers' && h?.home.shortName === 'Blackhawks' && h?.home.color === '#e31937');
  check('no R H E outside baseball', h?.home.hits === undefined);

  const keys = (nhl?.teamStats ?? []).map(r => r.key).join(' ');
  check('eight hockey stats in the set order', keys === 'shotsOnGoal powerPlay faceoffPct hockeyHits blockedShots penaltyMinutes giveaways takeaways');
  const t = Object.fromEntries((nhl?.teamStats ?? []).map(r => [r.key, r]));
  check('shots on goal 31 and 10', t.shotsOnGoal?.away === '31' && t.shotsOnGoal?.homeValue === 10);
  check('power play 1/3 and 2/2 (goals out of chances), bars use goals', t.powerPlay?.away === '1/3' && t.powerPlay?.home === '2/2' && t.powerPlay.awayValue === 1 && t.powerPlay.homeValue === 2);
  check('faceoff % 48.1 and 51.9', t.faceoffPct?.awayValue === 48.1 && t.faceoffPct?.homeValue === 51.9);
  check('hits 41 and 26, blocked 5 and 22', t.hockeyHits?.awayValue === 41 && t.hockeyHits?.homeValue === 26 && t.blockedShots?.awayValue === 5 && t.blockedShots?.homeValue === 22);
  check('PIM 9 and 11, giveaways 10 and 17, fewer is better', t.penaltyMinutes?.awayValue === 9 && t.penaltyMinutes.lowerIsBetter
    && t.giveaways?.homeValue === 17 && t.giveaways.lowerIsBetter && !t.takeaways.lowerIsBetter);
  check('shots on goal match the goalies\' shots against', t.shotsOnGoal.awayValue === 31 && nhl.leaders.find(l => l.category === 'goalie' && l.side === 'home')?.stats.find(s => s.label === 'SA')?.value === '31');

  const L = nhl?.leaders ?? [];
  const find = (cat, side) => L.find(l => l.category === cat && l.side === side);
  check('points leader and goalie per team; the goals leader is the same player, so not repeated', L.length === 4 && !L.some(l => l.category === 'goals'));
  check('Mangiapane 2 G, 0 A, 2 PTS, 2 S, 0 +/-, 13:57 TOI', find('points', 'home')?.name === 'Andrew Mangiapane'
    && find('points', 'home')?.stats.map(s => `${s.value} ${s.label}`).join(', ') === '2 G, 0 A, 2 PTS, 2 S, 0 +/-, 13:57 TOI');
  check('PTS is G + A', L.filter(l => l.category === 'points').every(l => {
    const v = k => Number(l.stats.find(s => s.label === k)?.value);
    return v('PTS') === v('G') + v('A');
  }));
  check('Knight 30 SV, 31 SA, .968 SV%', find('goalie', 'home')?.name === 'Spencer Knight' && find('goalie', 'home')?.stats.map(s => s.value).join(' ') === '30 31 .968');
  check('Garand 8 SV of 10', find('goalie', 'away')?.stats.map(s => s.value).join(' ') === '8 10 .800');

  check('ESPN sends no win-chance series for hockey: no Game flow', nhl?.winChance === null && nhl?.scoringChances === null && !('winprobability' in nhlRaw));
  check('hockey chart maths: 3 x 20 minutes, clock counts up', flowConfig('nhl')?.regulationPeriods === 3 && flowConfig('nhl')?.periodSeconds === 1200 && flowConfig('nhl')?.periodPrefix === 'P');
  // If ESPN ever sends a series, the clock counts up: 1st 4:23 is 263 s, OT 2:00 is 3600 + 120.
  const mk = plays => parseWinChance('nhl', {
    plays: plays.map((p, i) => ({ id: String(i), period: { number: p[0] }, clock: { displayValue: p[1] }, homeScore: 0, awayScore: 0, type: { text: '' }, text: '' })),
    winprobability: plays.map((_, i) => ({ playId: String(i), homeWinPercentage: 0.5 })),
  }, null);
  const syn = mk([[1, '0:00'], [1, '4:23'], [3, '20:00'], [4, '2:00']]);
  check('count-up clock: 4:23 into the 1st is 263 s', syn?.points[1].seconds === 263);
  check('count-up overtime: 3600 + 120, a 5-minute OT', syn?.points[3].seconds === 3720 && syn?.endSeconds === 3900);
}

console.log('\n=== 18. NHL overtime and shootout ===');
{
  const ot = parseGameSummary('nhl', load('summary-nhl-401892755-ot.json'));
  const h = ot?.header;
  check('overtime: columns 1 2 3 OT', h?.periodLabels.join(' ') === '1 2 3 OT' && h?.statusDetail === 'Final/OT');
  check('CHI 0 3 0 1 = 4, CGY 1 1 1 0 = 3', sum(h.away) === 4 && h.away.score === 4 && sum(h.home) === 3 && h.home.score === 3);
  check('Kane leads CHI: 1 G, 2 A, 3 PTS', ot?.leaders?.find(l => l.category === 'points' && l.side === 'away')?.stats.slice(0, 3).map(s => s.value).join(' ') === '1 2 3');
  const so = parseGameSummary('nhl', load('summary-nhl-401892797-so.json'));
  const sh = so?.header;
  check('shootout: columns 1 2 3 OT SO', sh?.periodLabels.join(' ') === '1 2 3 OT SO');
  check('the shootout winner gets 1 in the SO column, so the line still sums: UTA 2 1 2 0 1 = 6, NSH 2 0 3 0 0 = 5',
    JSON.stringify(sh?.away.periods) === '[2,1,2,0,1]' && sum(sh.away) === 6 && sh.away.score === 6 && sum(sh.home) === 5 && sh.home.score === 5);
  const L = so?.leaders ?? [];
  check('a different goals leader is shown too (Anders Lee, 2 G)', L.find(l => l.category === 'goals' && l.side === 'away')?.name === 'Anders Lee');
  check('a goals leader who is also the points leader is not repeated', !L.some((l, i) => L.findIndex(m => m.side === l.side && m.athleteId === l.athleteId) !== i));
  check('final label keeps SO', posterCenterLabel(sh, flowConfig('nhl'), 'Final', 'x') === 'Final/SO');
  check('playoff double overtime has no SO column', boardPeriodLabels('nhl', 5, 'Final/2OT').join(' ') === '1 2 3 OT 2OT');
}

console.log('\n=== 19. MLB: World Series Game 5, Brewers 4 at Rays 1 (event 401908046) ===');
const mlbRaw = load('summary-mlb-401908046.json');
const mlb = parseGameSummary('mlb', mlbRaw, '401908046');
{
  const h = mlb?.header;
  check('mlb is supported', GAME_SUMMARY_SPORTS.has('mlb') && !!mlb);
  check('final, MIL away, TB home', h?.state === 'post' && h?.away.abbr === 'MIL' && h?.home.abbr === 'TB');
  check('nine inning columns, numbered', h?.periodLabels.join(' ') === '1 2 3 4 5 6 7 8 9');
  check('MIL 0 1 0 0 1 2 0 0 0 = 4 runs', JSON.stringify(h?.away.periods) === '[0,1,0,0,1,2,0,0,0]' && sum(h.away) === 4 && h.away.score === 4);
  check('TB 0 0 0 0 0 0 0 0 1 = 1 run', sum(h.home) === 1 && h.home.score === 1);
  check('R H E: MIL 4 8 2, TB 1 4 0', h?.away.hits === 8 && h?.away.errors === 2 && h?.home.hits === 4 && h?.home.errors === 0);
  check('records and venue', h?.away.record === '103-59' && h?.home.record === '98-64' && h?.venue === 'Tropicana Field');

  const keys = (mlb?.teamStats ?? []).map(r => r.key).join(' ');
  check('seven baseball stats in the set order', keys === 'baseHits errors leftOnBase battingStrikeouts walks homeRuns risp');
  const t = Object.fromEntries((mlb?.teamStats ?? []).map(r => [r.key, r]));
  check('hits match the R H E line', t.baseHits?.awayValue === h.away.hits && t.baseHits?.homeValue === h.home.hits);
  check('errors match the R H E line, fewer is better', t.errors?.awayValue === 2 && t.errors?.homeValue === 0 && t.errors.lowerIsBetter);
  check('team left on base 5 and 6 (not the players\' sum of 10)', t.leftOnBase?.away === '5' && t.leftOnBase?.home === '6');
  check('strikeouts 10 and 6, walks 1 and 1, home runs 0 and 0', t.battingStrikeouts?.awayValue === 10 && t.battingStrikeouts.lowerIsBetter
    && t.walks?.awayValue === 1 && t.homeRuns?.homeValue === 0);
  check('runners in scoring position 3-8 and 1-6, names cut off', t.risp?.away === '3-8' && t.risp?.home === '1-6' && near(t.risp.awayValue, 0.375, 0.001));

  const L = mlb?.leaders ?? [];
  const find = (cat, side) => L.filter(l => l.category === cat && l.side === side);
  check('one top hitter per team', find('batting', 'away').length === 1 && find('batting', 'home').length === 1);
  check('Cooper Pratt 2-3, 1 R, 2 RBI', find('batting', 'away')[0]?.name === 'Cooper Pratt'
    && find('batting', 'away')[0]?.stats.map(s => `${s.value} ${s.label}`).join(', ') === '2-3 H-AB, 1 R, 2 RBI, 0 HR, 0 BB, 0 K');
  check('starters: Misiorowski 5.2 IP 2 H 0 R 0 ER 1 BB 2 K, the win', find('starter', 'away')[0]?.name === 'Jacob Misiorowski'
    && find('starter', 'away')[0]?.stats.map(s => s.value).join(' ') === '5.2 2 0 0 1 2 W');
  check('Rasmussen took the loss', find('starter', 'home')[0]?.stats.at(-1)?.value === 'L' && find('starter', 'home')[0]?.stats.at(-1)?.label === 'DEC');
  check('no relief block when no reliever won or saved it', L.every(l => l.category !== 'relief'));

  const w = mlb?.winChance;
  check('win-chance series parsed (one point per at-bat)', !!w && w.points.length === 70);
  check('axis: nine innings, two equal halves each', w?.endSeconds === 9 * 2 * HALF_INNING_SECONDS && w?.overtime.length === 0);
  check('every point sits inside its own half-inning', w?.points.every(p => {
    const k = (p.period - 1) * 2 + (p.half === 'bottom' ? 1 : 0);
    return p.seconds > k * HALF_INNING_SECONDS && p.seconds <= (k + 1) * HALF_INNING_SECONDS;
  }));
  check('seconds never go backwards', w?.points.every((p, i, a) => i === 0 || p.seconds >= a[i - 1].seconds));
  const top1 = w?.points.filter(p => p.period === 1 && p.half === 'top') ?? [];
  check('at-bats spread evenly inside a half, the last at its end', top1.length >= 3 && top1.at(-1).seconds === HALF_INNING_SECONDS
    && near(top1[1].seconds - top1[0].seconds, top1[2].seconds - top1[1].seconds, 0.2));
  check('complete, ends at the bottom of the 9th', w?.complete && w?.lastSeconds === 5400 && w?.points.at(-1)?.homePct === 0);
  check('score dots for baseball', w?.scoreDots === true);

  const sc = mlb?.scoringChances ?? [];
  check('five scoring plays, each with a win-chance change (no scoringPlays list: the flagged plays)', sc.length === 5 && !('scoringPlays' in mlbRaw));
  check('scoring plays are attributed by team id', sc.slice(0, 4).every(s => s.side === 'away' && s.teamAbbr === 'MIL') && sc[4].side === 'home' && sc[4].teamAbbr === 'TB');
  check('Pratt\'s single in the 2nd: MIL +8.1', near(sc[0].gain, 8.1, 0.05) && sc[0].half === 'top' && sc[0].period === 2);
  check('the scoring-play ids are the Scoring plays list ids', sc.every(s => mlbRaw.plays.some(p => p.id === s.playId && p.scoringPlay)));
  const sw = w?.swings ?? [];
  check('turning points are 8 points or more and carry the half', sw.every(s => Math.abs(s.delta) >= 8 && (s.half === 'top' || s.half === 'bottom')));
  check('a scoring turning point is named from the play text', swingLabel(sw[0], null, true) === 'Pratt singled to center');
  check('a non-scoring "Play Result" is named from its text, not "Play Result"', swingLabel({ scoring: false, type: 'Play Result', text: 'DeLuca struck out swinging.' }, null, true) === 'DeLuca struck out swinging.');
}

console.log('\n=== 20. MLB extra innings: Game 4, Rays 4 Brewers 3 in 12 (event 401908045) ===');
{
  const g4 = parseGameSummary('mlb', load('summary-mlb-401908045-12inn.json'));
  const h = g4?.header;
  check('twelve inning columns', h?.periodLabels.join(' ') === '1 2 3 4 5 6 7 8 9 10 11 12' && h?.statusDetail === 'Final/12');
  check('MIL 3 runs, TB 4 runs (line score sums)', sum(h.away) === 3 && h.away.score === 3 && sum(h.home) === 4 && h.home.score === 4);
  check('R H E: MIL 3 8 2, TB 4 9 1', h?.away.hits === 8 && h?.away.errors === 2 && h?.home.hits === 9 && h?.home.errors === 1);
  const w = g4?.winChance;
  check('extra innings 10, 11 and 12 laid out after the 9th', w?.overtime.map(o => `${o.label}@${o.startSeconds}`).join(' ') === '10@5400 11@6000 12@6600' && w?.endSeconds === 7200);
  check('walk-off: the last at-bat ends the bottom of the 12th at 100 for TB', w?.lastSeconds === 7200 && w?.points.at(-1)?.homePct === 100);
  const relief = g4?.leaders?.filter(l => l.category === 'relief') ?? [];
  check('winning reliever shown: Ian Seymour, W', relief.length === 1 && relief[0].name === 'Ian Seymour' && relief[0].side === 'home' && relief[0].stats.at(-1)?.value === 'W');
  check('starters without a decision have no DEC', g4?.leaders?.filter(l => l.category === 'starter').every(l => l.stats.every(s => s.label !== 'DEC')));
  check('the home run in the 12th is the biggest turning point', w?.swings[0]?.period === 12 && w?.swings[0]?.half === 'top' && /homered/.test(w?.swings[0]?.text));
  check('seven scoring plays, the last moves TB to 100', g4?.scoringChances?.length === 7 && g4.scoringChances.at(-1).after === 100);

  const g1 = parseGameSummary('mlb', load('summary-mlb-401908042.json'));
  const h1 = g1?.header;
  check('Game 1: the home team did not bat in the 9th (empty cell)', h1?.periodLabels.length === 9 && h1?.home.periods[8] === null && sum(h1.home) === 3 && h1.home.score === 3);
  check('Game 1: the series ends after the top of the 9th', g1?.winChance?.lastSeconds === 17 * HALF_INNING_SECONDS && g1?.winChance?.endSeconds === 5400);
  const save = g1?.leaders?.find(l => l.category === 'relief');
  check('Game 1: the save is shown (Trevor Megill, S)', save?.name === 'Trevor Megill' && save?.stats.at(-1)?.value === 'S');
  check('pitching decisions: W, L, S; holds and blown saves are not', pitchingDecision([{ type: 'pitchingDecision', text: 'W, 2-0' }]) === 'W'
    && pitchingDecision([{ type: 'pitchingDecision', text: 'L, 0-1, B, 1' }]) === 'L' && pitchingDecision([{ type: 'pitchingDecision', text: 'S, 5' }]) === 'S'
    && pitchingDecision([{ type: 'pitchingDecision', text: 'H, 4' }]) === null && pitchingDecision(undefined) === null);
}

console.log('\n=== 21. MLB in progress and the moment labels ===');
{
  // Cut Game 5 after the 2nd at-bat of the top of the 7th.
  const cut = structuredClone(mlbRaw);
  const all = parseGameSummary('mlb', mlbRaw).winChance.points;
  const t7 = all.filter(p => p.period === 7 && p.half === 'top');
  const lastId = t7[1].playId;
  cut.winprobability = cut.winprobability.slice(0, cut.winprobability.findIndex(w => w.playId === lastId) + 1);
  const st = cut.header.competitions[0].status;
  st.type = { name: 'STATUS_IN_PROGRESS', state: 'in', completed: false, shortDetail: 'Top 7th' };
  st.period = 7;
  const live = parseGameSummary('mlb', cut);
  const w = live?.winChance;
  check('live: not complete, axis still nine innings', w?.complete === false && w?.endSeconds === 5400);
  check('live: the half in progress leaves room after its latest at-bat', w?.lastSeconds > 12 * HALF_INNING_SECONDS && w?.lastSeconds < 13 * HALF_INNING_SECONDS
    && near(w.lastSeconds, 12 * HALF_INNING_SECONDS + (2 / 3) * HALF_INNING_SECONDS, 0.2));
  check('live: earlier halves are unchanged', w?.points.filter(p => p.period < 7).every(p => p.seconds === all.find(q => q.playId === p.playId).seconds));
  check('live: scoring plays so far only', live?.scoringChances?.length === 4);
  check('live poster reads ESPN\'s "Top 7th"', posterCenterLabel(live.header, flowConfig('mlb'), 'Final', 'x') === 'Top 7th');
  const en = { top: UI_STRINGS.en.inTop, bottom: UI_STRINGS.en.inBot };
  check('moment chip "Top 7th", "Bot 9th", "Top 1st", "Bot 12th"', inningLabel(7, 'top', en) === 'Top 7th' && inningLabel(9, 'bottom', en) === 'Bot 9th'
    && inningLabel(1, 'top', en) === 'Top 1st' && inningLabel(12, 'bottom', en) === 'Bot 12th');
  check('ordinals 2nd 3rd 11th 21st 22nd', ['2nd', '3rd', '11th', '21st', '22nd'].join() === [2, 3, 11, 21, 22].map(englishOrdinal).join());
  check('every language has both inning labels with the number in them', Object.values(UI_STRINGS).every(S =>
    /\{n(th)?\}/.test(S.inTop) && /\{n(th)?\}/.test(S.inBot) && S.inTop !== S.inBot && !inningLabel(7, 'top', { top: S.inTop, bottom: S.inBot }).includes('{')));
  check('Japanese reads 7回表', inningLabel(7, 'top', { top: UI_STRINGS.ja.inTop, bottom: UI_STRINGS.ja.inBot }) === '7回表');
  check('baseball flow config: innings, unprefixed axis', flowConfig('mlb')?.innings === true && flowConfig('mlb')?.periodPrefix === '' && flowConfig('nfl')?.innings === false);
}

console.log('\n=== 22. Hockey and baseball definitions and labels ===');
{
  const sports = [['nhl', nhl], ['mlb', mlb], ['mlb', parseGameSummary('mlb', load('summary-mlb-401908045-12inn.json'))],
    ['mlb', parseGameSummary('mlb', load('summary-mlb-401908042.json'))], ['nhl', parseGameSummary('nhl', load('summary-nhl-401892797-so.json'))]];
  check('every hockey and baseball team stat shown has a definition', sports.every(([sp, g]) => g.teamStats.every(r => !!teamStatNote(sp, r.key))));
  check('every player label shown has a definition for its role', sports.every(([sp, g]) => g.leaders.every(l => l.stats.every(s => !!playerStatNote(sp, s.label, l.category)))));
  check('a pitcher\'s K is not a hitter\'s K', playerStatNote('mlb', 'K', 'starter') !== playerStatNote('mlb', 'K', 'batting') && /struck out/.test(playerStatNote('mlb', 'K', 'relief')));
  check('hockey and baseball wording: no long dashes, no "he" or "his"', notesClean(STAT_NOTES_FOR_REVIEW.hockeyTeam) && notesClean(STAT_NOTES_FOR_REVIEW.hockeyPlayer)
    && notesClean(STAT_NOTES_FOR_REVIEW.baseballTeam) && notesClean(STAT_NOTES_FOR_REVIEW.baseballBatting) && notesClean(STAT_NOTES_FOR_REVIEW.baseballPitching));
  const newKeys = ['ldGoals', 'ldGoalie', 'ldBatting', 'ldStarter', 'ldRelief', 'stShotsOnGoal', 'stPowerPlay', 'stFaceoffPct', 'stHockeyHits', 'stBlockedShots',
    'stPenaltyMinutes', 'stGiveaways', 'stTakeaways', 'stBaseHits', 'stErrors', 'stLeftOnBase', 'stStrikeouts', 'stWalks', 'stHomeRuns', 'stRisp', 'psRuns', 'psHits', 'psErrors', 'inTop', 'inBot'];
  check('every new label is in all ten languages', Object.keys(UI_STRINGS).length === 10 && Object.values(UI_STRINGS).every(S => newKeys.every(k => typeof S[k] === 'string' && S[k].trim())));
  check('no long dashes in the new labels', Object.values(UI_STRINGS).every(S => newKeys.every(k => !/[‒-―]/.test(S[k]))));
}

console.log('\n=== 23. Soccer: Premier League, Man Utd 0 Brentford 4 (event 401879226) ===');
const SOC_WORDS = { ft: UI_STRINGS.en.scFullTime, ht: UI_STRINGS.en.scHalfTime, aet: UI_STRINGS.en.scAfterExtra, pens: UI_STRINGS.en.scAfterPens };
const SOCCER_KEYS = ['soccer', 'epl', 'laliga', 'seriea', 'bundesliga', 'worldcup'];
const soccerFixtures = [
  ['epl', 'summary-epl-401879226.json'], ['laliga', 'summary-laliga-401882804-og.json'], ['seriea', 'summary-seriea-401875008.json'],
  ['bundesliga', 'summary-bundesliga-401884732.json'], ['worldcup', 'summary-worldcup-760517-aet.json'], ['worldcup', 'summary-worldcup-760489-pens.json'],
  ['soccer', 'summary-mls-760067-pens.json'], ['soccer', 'summary-mls-401933723-live.json'],
].map(([sp, f]) => [sp, f, parseGameSummary(sp, load(f), f)]);
const socSum = t => t.periods.reduce((a, b) => a + (b ?? 0), 0);
{
  check('every ESPN soccer league key is supported', SOCCER_KEYS.every(k => GAME_SUMMARY_SPORTS.has(k)) && SOCCER_KEYS.every(k => flowConfig(k)?.soccer === true));
  check('other sports are not soccer', flowConfig('nfl')?.soccer === false && flowConfig('mlb')?.soccer === false);
  const epl = soccerFixtures[0][2];
  const h = epl?.header;
  check('final, BRE away, MAN home', h?.state === 'post' && h?.away.abbr === 'BRE' && h?.home.abbr === 'MAN');
  check('two halves, no extra-time column', h?.periodLabels.join(' ') === '1 2');
  check('BRE 2 2 = 4, MAN 0 0 = 0 (the halves add up to the score)', JSON.stringify(h?.away.periods) === '[2,2]' && socSum(h.away) === 4 && h.away.score === 4
    && JSON.stringify(h?.home.periods) === '[0,0]' && h.home.score === 0);
  check('records are wins, draws, losses: 5-5-2 and 1-5-6', h?.away.record === '5-5-2' && h?.home.record === '1-5-6');
  check('venue and attendance', h?.venue === 'Old Trafford' && h?.attendance === 74026);
  check('no shootout', h?.away.shootout === undefined && h?.home.shootout === undefined);
  check('poster reads FT', posterCenterLabel(h, flowConfig('epl'), 'Final', 'x', SOC_WORDS) === 'FT');

  const keys = (epl?.teamStats ?? []).map(r => r.key).join(' ');
  check('nine soccer stats in the set order', keys === 'possessionPct totalShots shotsOnTarget corners fouls offsides yellowCards redCards saves');
  const t = Object.fromEntries((epl?.teamStats ?? []).map(r => [r.key, r]));
  check('possession 40.8 and 59.2', t.possessionPct?.away === '40.8' && t.possessionPct?.home === '59.2');
  check('shots 12 and 25, on target 4 and 8', t.totalShots?.awayValue === 12 && t.totalShots?.homeValue === 25 && t.shotsOnTarget?.awayValue === 4 && t.shotsOnTarget?.homeValue === 8);
  check('corners 5 and 5 (ESPN wonCorners)', t.corners?.away === '5' && t.corners?.home === '5');
  check('fouls 17 and 9, fewer is better', t.fouls?.awayValue === 17 && t.fouls?.homeValue === 9 && t.fouls.lowerIsBetter);
  check('offsides, yellow and red cards: fewer is better', t.offsides?.lowerIsBetter && t.yellowCards?.lowerIsBetter && t.redCards?.lowerIsBetter
    && t.yellowCards.awayValue === 1 && t.yellowCards.homeValue === 3 && t.redCards.awayValue === 0);
  check('saves 5 and 0, more is not marked worse', t.saves?.awayValue === 5 && t.saves?.homeValue === 0 && !t.saves.lowerIsBetter);

  const L = epl?.leaders ?? [];
  const line = (name, cat) => L.find(l => l.name === name && l.category === cat);
  const chips = l => l?.stats.map(s => `${s.label}=${s.value}`).join(' ');
  check('Callum Wilson: two goals, 19\' and 32\'', chips(line('Callum Wilson', 'goals')) === "G=2 MIN=19', 32'" && line('Callum Wilson', 'goals')?.side === 'away');
  check('a stoppage-time goal keeps ESPN\'s minute (90\'+1\')', chips(line('Kevin Schade', 'goals')) === "G=1 MIN=90'+1'");
  check('Dango Ouattara: three assists, no goal', chips(line('Dango Ouattara', 'assists')) === 'A=3');
  check('scorers first in match order, then assists, then goalkeepers away then home',
    L.map(l => l.category).join(' ') === 'goals goals goals assists assists keeper keeper'
    && L.filter(l => l.category === 'goals').map(l => l.name).join(', ') === 'Callum Wilson, Kristoffer Ajer, Kevin Schade');
  check('goalkeepers: Kelleher 5 saves 0 against, Lammens 0 saves 4 against', chips(line('Caoimhín Kelleher', 'keeper')) === 'SV=5 GA=0'
    && chips(line('Senne Lammens', 'keeper')) === 'SV=0 GA=4' && line('Senne Lammens', 'keeper')?.side === 'home');
  check('a substitute shows no position ("SUB" is not one)', line('Kevin Schade', 'goals')?.position === null && line('Callum Wilson', 'goals')?.position === 'F');
  check('goals in the Players list match the score', L.filter(l => l.side === 'away' && l.category === 'goals').reduce((a, l) => a + Number(l.stats[0].value), 0) === 4);
  check('no win-chance series, so no Game flow and no scoring-play tags', epl?.winChance === null && epl?.scoringChances === null);
}

console.log('\n=== 24. Soccer: own goal, extra time, penalties ===');
{
  const og = soccerFixtures[1][2];
  const ogLine = og?.leaders?.find(l => l.category === 'ownGoal');
  check('LaLiga own goal: Pau Navarro (Villarreal), OG at 67\'', ogLine?.name === 'Pau Navarro' && ogLine?.side === 'away' && ogLine?.teamAbbr === 'VIL'
    && ogLine.stats.map(s => `${s.label}=${s.value}`).join(' ') === "OG=1 MIN=67'");
  check('the own goal is not a Villarreal goal, and has no assist', !og.leaders.some(l => l.name === 'Pau Navarro' && l.category === 'goals')
    && og.leaders.filter(l => l.side === 'away' && l.category === 'goals').length === 2);
  check('Barcelona 0 3 = 3 counts the own goal', socSum(og.header.home) === 3 && og.header.home.score === 3);
  check('red cards 1 and 1', og.teamStats.find(r => r.key === 'redCards')?.away === '1');

  const aet = soccerFixtures[4][2];
  const ha = aet?.header;
  check('World Cup final: columns 1 2 ET', ha?.periodLabels.join(' ') === '1 2 ET');
  check('Spain 0 0 1 = 1, Argentina 0 0 0 = 0', JSON.stringify(ha?.home.periods) === '[0,0,1]' && ha.home.score === 1 && socSum(ha.away) === 0);
  check('no shootout after extra time', ha?.home.shootout === undefined);
  check('poster reads AET', posterCenterLabel(ha, flowConfig('worldcup'), 'Final', 'x', SOC_WORDS) === 'AET');
  check('the winner in the 106th minute, Ferran Torres', aet.leaders.find(l => l.category === 'goals')?.stats.map(s => s.value).join(' ') === "1 106'");
  check('no records at the World Cup', ha?.away.record === null && ha?.home.record === null);

  const pens = soccerFixtures[5][2];
  const hp = pens?.header;
  check('World Cup pens: 1 2 ET, PAR 1 0 0 = 1, GER 0 1 0 = 1', hp?.periodLabels.join(' ') === '1 2 ET' && JSON.stringify(hp?.away.periods) === '[1,0,0]'
    && JSON.stringify(hp?.home.periods) === '[0,1,0]' && hp.away.score === 1 && hp.home.score === 1);
  check('the shootout is not a column and not in the score: PAR 4, GER 3', hp?.away.shootout === 4 && hp?.home.shootout === 3);
  check('Paraguay is the winner', hp?.away.winner === true && hp?.home.winner === false);
  check('poster reads FT (pens)', posterCenterLabel(hp, flowConfig('worldcup'), 'Final', 'x', SOC_WORDS) === 'FT (pens)');
  check('shootout kicks are not goals in the Players list', pens.leaders.filter(l => l.category === 'goals').length === 2);

  const mls = soccerFixtures[6][2];
  const hm = mls?.header;
  check('MLS straight to penalties: no ET column even though ESPN sends 0 0 for it', hm?.periodLabels.join(' ') === '1 2' && hm?.away.periods.length === 2);
  check('MLS shootout CHI 2, PHI 4, poster FT (pens)', hm?.away.shootout === 2 && hm?.home.shootout === 4
    && posterCenterLabel(hm, flowConfig('soccer'), 'Final', 'x', SOC_WORDS) === 'FT (pens)');
  check('a scorer who also set one up shows A on the goal line', mls.leaders.find(l => l.name === 'Jonathan Bamba')?.stats.map(s => s.label).join(' ') === 'G MIN A');

  // The scoreboard's own status words (a header built without a status name).
  const board = (state, statusDetail, clock = null) => ({ state, completed: state === 'post', statusName: '', statusDetail, period: null, clock });
  const f = flowConfig('epl');
  check('scoreboard words: FT, FT-Pens, AET, HT, a running 67\'', posterCenterLabel(board('post', 'FT'), f, 'Final', 'x', SOC_WORDS) === 'FT'
    && posterCenterLabel(board('post', 'FT-Pens'), f, 'Final', 'x', SOC_WORDS) === 'FT (pens)'
    && posterCenterLabel(board('post', 'AET'), f, 'Final', 'x', SOC_WORDS) === 'AET'
    && posterCenterLabel(board('in', 'HT'), f, 'Final', 'x', SOC_WORDS) === 'HT'
    && posterCenterLabel(board('in', "67'"), f, 'Final', 'x', SOC_WORDS) === "67'");
  check('without soccer words the old label is kept (football rules)', posterCenterLabel(board('post', 'FT'), f, 'Final', 'x') === 'Final');
  check('a scheduled match keeps the scoreboard line', posterCenterLabel(board('pre', '3:00 PM'), f, 'Final', '3:00 PM', SOC_WORDS) === '3:00 PM');
}

console.log('\n=== 25. Soccer in progress (MLS 401933723 at 90\'+4\', and cut-down copies) ===');
{
  const raw = load('summary-mls-401933723-live.json');
  const live = soccerFixtures[7][2];
  const h = live?.header;
  check('in progress, second half, 90\'+4\'', h?.state === 'in' && h?.statusName === 'STATUS_SECOND_HALF' && h?.clock === "90'+4'");
  check('poster shows the running minute 90\'+4\'', posterCenterLabel(h, flowConfig('soccer'), 'Final', 'x', SOC_WORDS) === "90'+4'");
  check('NE 0 0, PHI 0 1 so far', JSON.stringify(h?.away.periods) === '[0,0]' && JSON.stringify(h?.home.periods) === '[0,1]' && h.home.score === 1);
  check('live numbers and players are there', live?.teamStats?.length === 9 && live?.leaders?.some(l => l.category === 'goals' && l.stats[1]?.value === "86'"));
  check('live goalkeepers: Turner 10 saves', live?.leaders?.find(l => l.category === 'keeper' && l.side === 'away')?.stats.map(s => s.value).join(' ') === '10 1');

  // First half: one linescore so far, the second-half cell empty.
  const first = structuredClone(raw);
  const c = first.header.competitions[0];
  c.status = { displayClock: "35'", period: 1, type: { name: 'STATUS_FIRST_HALF', state: 'in', completed: false, shortDetail: "35'" } };
  c.competitors.forEach(x => { x.linescores = [{ displayValue: '0' }]; x.score = '0'; });
  const h1 = parseGameSummary('soccer', first)?.header;
  check('first half: two columns, the second empty', h1?.periodLabels.join(' ') === '1 2' && JSON.stringify(h1?.home.periods) === '[0,null]');
  check('first half: poster 35\'', posterCenterLabel(h1, flowConfig('soccer'), 'Final', 'x', SOC_WORDS) === "35'");

  const ht = structuredClone(first);
  ht.header.competitions[0].status = { displayClock: "45'+3'", period: 1, type: { name: 'STATUS_HALFTIME', state: 'in', completed: false, shortDetail: 'HT' } };
  check('half-time: poster HT (not the stopped clock)', posterCenterLabel(parseGameSummary('soccer', ht).header, flowConfig('soccer'), 'Final', 'x', SOC_WORDS) === 'HT');

  const et = structuredClone(raw);
  et.header.competitions[0].status = { displayClock: "105'+1'", period: 3, type: { name: 'STATUS_FIRST_HALF_EXTRA_TIME', state: 'in', completed: false, shortDetail: "105'+1'" } };
  et.header.competitions[0].competitors.forEach(x => { x.linescores = [{ displayValue: '0' }, { displayValue: x.homeAway === 'home' ? '1' : '1' }, { displayValue: '0' }]; x.score = '1'; });
  const he = parseGameSummary('soccer', et)?.header;
  check('extra time live: an ET column, poster 105\'+1\'', he?.periodLabels.join(' ') === '1 2 ET' && JSON.stringify(he?.away.periods) === '[0,1,0]'
    && posterCenterLabel(he, flowConfig('soccer'), 'Final', 'x', SOC_WORDS) === "105'+1'");

  const stop = structuredClone(raw);
  stop.header.competitions[0].status = { displayClock: "90'+5'", period: 2, type: { name: 'STATUS_END_OF_REGULATION', state: 'in', completed: false, shortDetail: 'End of Regulation' } };
  check('a named stop shows ESPN\'s words, not a minute', posterCenterLabel(parseGameSummary('soccer', stop).header, flowConfig('soccer'), 'Final', 'x', SOC_WORDS) === 'End of Regulation');

  const pre = structuredClone(raw);
  pre.header.competitions[0].status = { period: 0, type: { name: 'STATUS_SCHEDULED', state: 'pre', completed: false, shortDetail: 'Sat 7:30 PM' } };
  pre.header.competitions[0].competitors.forEach(x => { x.linescores = []; x.score = ''; });
  pre.keyEvents = [];
  pre.rosters.forEach(r => r.roster.forEach(p => { p.stats = []; }));
  const gp = parseGameSummary('soccer', pre);
  check('before kick-off: no table, no players', gp?.header?.periodLabels.length === 0 && gp?.leaders === null);
}

console.log('\n=== 26. Soccer definitions, labels and possession ===');
{
  check('possession adds up to about 100 in every soccer fixture', soccerFixtures.every(([, , g]) => {
    const r = g.teamStats.find(x => x.key === 'possessionPct');
    return r && Math.abs(r.awayValue + r.homeValue - 100) <= 0.5;
  }));
  check('every soccer team stat shown has a definition', soccerFixtures.every(([sp, , g]) => g.teamStats.every(r => !!teamStatNote(sp, r.key))));
  check('every soccer player label shown has a definition', soccerFixtures.every(([sp, , g]) => g.leaders.every(l => l.stats.every(s => !!playerStatNote(sp, s.label, l.category)))));
  check('every soccer league key reads the same definitions', SOCCER_KEYS.every(k => teamStatNote(k, 'saves') === teamStatNote('epl', 'saves') && playerStatNote(k, 'MIN') === playerStatNote('epl', 'MIN')));
  check('soccer wording: no long dashes, no "he" or "his"', notesClean(STAT_NOTES_FOR_REVIEW.soccerTeam) && notesClean(STAT_NOTES_FOR_REVIEW.soccerPlayer));
  check('one or two sentences each', [...Object.values(STAT_NOTES_FOR_REVIEW.soccerTeam), ...Object.values(STAT_NOTES_FOR_REVIEW.soccerPlayer)]
    .every(t => (t.match(/[.!?](\s|$)/g) ?? []).length <= 2));
  const newKeys = ['stBallPossession', 'stShots', 'stShotsOnTarget', 'stCorners', 'stFouls', 'stOffsides', 'stYellowCards', 'stRedCards', 'stSaves',
    'ldOwnGoal', 'ldKeeper', 'psPens', 'scFullTime', 'scHalfTime', 'scAfterExtra', 'scAfterPens'];
  check('every new soccer label is in all ten languages', Object.keys(UI_STRINGS).length === 10 && Object.values(UI_STRINGS).every(S => newKeys.every(k => typeof S[k] === 'string' && S[k].trim())));
  check('no long dashes in the new soccer labels', Object.values(UI_STRINGS).every(S => newKeys.every(k => !/[‒-―]/.test(S[k]))));
  check('the four poster words differ in every language', Object.values(UI_STRINGS).every(S => new Set([S.scFullTime, S.scHalfTime, S.scAfterExtra, S.scAfterPens]).size === 4));
}

console.log('\nSoccer: Match Timeline rows from ESPN key events');
{
  const epl = parseSoccerTimeline(load('summary-epl-401879226.json'));
  check('Brentford 4 Man Utd 0: four goals', epl.filter(e => e.type === 'Goal').length === 4);
  check('first goal: minute, team, scorer and assist', epl[0].minute === 19 && epl[0].team === 'Brentford' && epl[0].player === 'Callum Wilson' && epl[0].detail === 'assist Dango Ouattara');
  check('a substitution names who came off', epl.some(e => e.type === 'Substitution' && e.player === 'Luke Shaw' && e.detail === 'for Lisandro Martínez'));
  check('only the kinds the timeline draws', epl.every(e => ['Goal', 'Yellow Card', 'Red Card', 'Substitution', 'Missed Penalty'].includes(e.type)));
  const og = parseSoccerTimeline(load('summary-laliga-401882804-og.json'));
  check('an own goal says so', og.some(e => e.type === 'Goal' && e.detail === 'own goal'));
  check('a missed penalty and a red card are kept', og.some(e => e.type === 'Missed Penalty') && og.some(e => e.type === 'Red Card'));
  const pens = parseSoccerTimeline(load('summary-worldcup-760489-pens.json'));
  check('shootout kicks are left out', pens.filter(e => e.type === 'Goal').length === 2 || pens.filter(e => e.type === 'Goal').every(e => (e.minute ?? 0) <= 120));
  check('no data gives no rows', parseSoccerTimeline(null).length === 0 && parseSoccerTimeline({}).length === 0);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
