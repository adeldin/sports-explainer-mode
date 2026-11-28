// Unit cases for the PURE game summary parser (lib/gameSummary.ts). No network / React.
//   npx tsx scripts/test-gamesummary.mjs
// Fixtures are trimmed copies of real ESPN game summaries fetched on 2026-11-28, keeping only the
// fields the parser reads (scripts/fixtures/):
//   summary-nfl-401873081.json         NFL Bears at Lions, 2026-11-26 (the design demo game)
//   summary-nfl-401872923-ot.json      NFL Saints at Lions, week 1, won in overtime
//   summary-cfb-401858528-3ot.json     College UCLA at Michigan, 2026-11-21, three overtimes
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseGameSummary, parseWinChance, parseHeader, regulationSeconds, clockLabel, periodLabel,
  biggestSwings, GAME_SUMMARY_SPORTS, headerFromGame, shortPlayLabel,
} from '../lib/gameSummary.ts';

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
  check('unsupported sport returns null', parseGameSummary('nba', raw) === null && !GAME_SUMMARY_SPORTS.has('nba'));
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
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
