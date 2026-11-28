// Unit cases for the PURE "Update available" nudge rules (lib/updateDecision.ts). No React / storage.
//   npx tsx scripts/test-update-nudge.mjs
import {
  compareVersions, isBehind, latestFromResponse, loadNudgeRecord, decideBanner, afterShown, afterClose,
  dayKey, EMPTY_RECORD,
} from '../lib/updateDecision.ts';

let pass = 0, fail = 0;
const check = (name, cond) => { if (cond) pass++; else fail++; console.log(`  ${cond ? 'PASS' : 'FAIL'} - ${name}`); };
const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date(2026, 11, 5, 12).getTime(); // local noon
const run = (over) => decideBanner({ installed: '1.11.0', latest: '1.12.0', record: { ...EMPTY_RECORD }, tappedThisSession: false, now: NOW, ...over });

console.log('=== version compare ===');
check('1.9.1 is older than 1.10.0 (number by number)', compareVersions('1.9.1', '1.10.0') === -1);
check('1.10 equals 1.10.0', compareVersions('1.10', '1.10.0') === 0);
check('2.0 newer than 1.99.99', compareVersions('2.0', '1.99.99') === 1);
check('garbled value gives null', compareVersions('1.x', '1.0') === null && compareVersions('', '1.0') === null);
check('test build newer than server is not behind', !isBehind('1.13.0', '1.12.0'));
check('same version is not behind', !isBehind('1.12.0', '1.12'));
check('missing installed version is not behind', !isBehind(null, '1.12.0'));

console.log('=== server answer ===');
check('reads this platform', latestFromResponse({ ios: '1.12.0', android: '1.11.0' }, 'android') === '1.11.0');
check('empty value = off', latestFromResponse({ ios: '' }, 'ios') === null);
check('missing value = off', latestFromResponse({ android: '1.12.0' }, 'ios') === null);
check('garbled value = off', latestFromResponse({ ios: 'latest' }, 'ios') === null && latestFromResponse({ ios: 12 }, 'ios') === null);
check('not an object = off', latestFromResponse('1.12.0', 'ios') === null && latestFromResponse(null, 'ios') === null);
check('bad stored record loads empty', loadNudgeRecord('{oops').dismissCount === 0 && loadNudgeRecord(null).version === null);

console.log('=== banner rules ===');
check('behind, nothing stored: shows', run({}).show);
check('server off: no banner', !run({ latest: null }).show);
check('not behind: no banner', !run({ latest: '1.11.0' }).show && !run({ latest: '1.10.0' }).show);
check('tapped Update this session: hidden', run({ tappedThisSession: true }).reason === 'tapped-this-session');
{
  const shown = afterShown({ ...EMPTY_RECORD }, '1.12.0', NOW);
  check('already shown today: hidden', run({ record: shown }).reason === 'shown-today');
  check('shown yesterday: shows again', run({ record: shown, now: NOW + DAY }).show);
}
{
  const closed = afterClose({ ...EMPTY_RECORD }, '1.12.0', NOW);
  check('X: hidden for the next 7 days', run({ record: closed, now: NOW + 6 * DAY }).reason === 'hidden');
  check('X: back after 7 days', run({ record: closed, now: NOW + 7 * DAY + 1000 }).show);
}
{
  let r = { ...EMPTY_RECORD };
  for (let i = 0; i < 3; i++) r = afterClose(r, '1.12.0', NOW + i * 8 * DAY);
  check('3 closes: stops for that version', run({ record: r, now: NOW + 100 * DAY }).reason === 'closed-too-often');
  check('3 closes: an even newer version starts again', run({ record: r, latest: '1.13.0', now: NOW + 100 * DAY }).show);
  const r2 = afterClose(r, '1.13.0', NOW + 100 * DAY);
  check('close count resets for the newer version', r2.dismissCount === 1 && r2.version === '1.13.0');
}
check('day key is local YYYY-MM-DD', dayKey(NOW) === '2026-12-05');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
