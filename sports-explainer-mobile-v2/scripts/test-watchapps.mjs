// Which app a TV channel opens, and how channels are grouped into buttons. No network.
//   npx tsx scripts/test-watchapps.mjs
import { WATCH_APPS, TV_SERVICES, tvServiceFor, isLinearChannel, anyServiceTakes, watchAppFor, groupBroadcasts, storeUrls } from '../lib/watchApps.ts';

let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log(`  ${cond ? 'PASS' : 'FAIL'} — ${name}`); };
const keyOf = c => watchAppFor(c)?.key ?? null;

console.log('=== channel to app ===');
ok('CBS opens Paramount+', keyOf('CBS') === 'paramount');
ok('NBC opens Peacock', keyOf('NBC') === 'peacock');
ok('FOX opens FOX Sports', keyOf('FOX') === 'foxsports');
ok('ESPN, ESPN2 and ABC open ESPN', ['ESPN', 'ESPN2', 'ABC'].every(c => keyOf(c) === 'espn'));
ok('Prime Video, Netflix, Peacock by their own names', keyOf('Prime Video') === 'prime' && keyOf('Netflix') === 'netflix' && keyOf('Peacock') === 'peacock');
ok('case and spaces do not matter', keyOf('  usa  net ') === 'peacock');
ok('a regional channel is NOT matched by its first word', keyOf('NBC Sports Chicago') === null && keyOf('FOX Sports Detroit') === null);
ok('Cubs: Marquee opens the Marquee app', keyOf('Marquee Sports Net') === 'marquee');
ok('Dodgers and Lakers: SportsNet LA and Spectrum Sports Net open Spectrum SportsNet', keyOf('SportsNet LA') === 'spectrumsn' && keyOf('Spectrum Sports Net +') === 'spectrumsn');
ok('Yankees: YES, and MSG, open DAZN; so do ESPN\'s "DAZN (YES)" and "DAZN MIN"', ['YES', 'MSG', 'MSGSN', 'DAZN (YES)', 'DAZN MIN'].every(c => keyOf(c) === 'dazn'));
ok('team .TV services open the MLB app', ['MLB.TV', 'Padres.TV', 'DBACKS.TV', 'CLEGuardians.TV'].every(c => keyOf(c) === 'mlb'));
ok('names that only look similar do not match', keyOf('BravesVision') === null && keyOf('Yes Sir TV') === null && keyOf('Jazz+') === null);
ok('NESN, MASN, CHSN, Monumental, Altitude', keyOf('NESN') === 'nesn' && keyOf('MASN') === 'masn' && keyOf('CHSN') === 'chsn' && keyOf('MNMT2') === 'monumental' && keyOf('Altitude Sports') === 'altitude');
ok('an unknown channel has no app', keyOf('Universo') === null && keyOf('') === null);

console.log('=== grouping into buttons ===');
const g1 = groupBroadcasts(['ESPN', 'ABC']);
ok('"ESPN, ABC" is one ESPN button', g1.length === 1 && g1[0].app.key === 'espn' && g1[0].channels.join(',') === 'ESPN,ABC');
const g2 = groupBroadcasts(['FOX', 'NFL Network']);
ok('"FOX, NFL Network" is two buttons, in order', g2.length === 2 && g2[0].app.key === 'foxsports' && g2[1].app.key === 'nfl');
const g3 = groupBroadcasts(['USA Net', 'Universo']);
ok('"USA Net, Universo": one button, then Universo as plain text', g3.length === 2 && g3[0].app.key === 'peacock' && g3[1].app === null && g3[1].channels[0] === 'Universo');
ok('repeats and blanks are dropped', groupBroadcasts(['CBS', 'cbs', ' ', 'CBS']).length === 1);
ok('no channels gives nothing', groupBroadcasts(undefined).length === 0 && groupBroadcasts([]).length === 0);

console.log('=== with a TV service chosen ===');
const ytv = tvServiceFor('youtubetv');
ok('YouTube TV is a known service; an unknown key is none', ytv?.name === 'YouTube TV' && tvServiceFor('nope') === null && tvServiceFor('') === null);
const t1 = groupBroadcasts(['CBS'], ytv);
ok('CBS opens YouTube TV', t1.length === 1 && t1[0].app.key === 'youtubetv');
const t2 = groupBroadcasts(['FOX', 'NFL Network'], ytv);
ok('"FOX, NFL Network" becomes ONE YouTube TV button', t2.length === 1 && t2[0].channels.join(',') === 'FOX,NFL Network');
const t3 = groupBroadcasts(['Prime Video'], ytv);
ok('a streaming-only game still opens its own app', t3.length === 1 && t3[0].app.key === 'prime');
const t4 = groupBroadcasts(['ESPN', 'ESPN+'], ytv);
ok('"ESPN, ESPN+": ESPN to YouTube TV, ESPN+ to the ESPN app', t4.length === 2 && t4[0].app.key === 'youtubetv' && t4[1].app.key === 'espn');
const t5 = groupBroadcasts(['USA Net', 'Universo'], ytv);
ok('a TV channel with no app of its own gets a button once a service is chosen', t5.length === 1 && t5[0].channels.length === 2);
ok('a regional channel stays plain text', groupBroadcasts(['NBC Sports Chicago'], ytv)[0].app === null);
const t6 = groupBroadcasts(['Marquee Sports Net', 'ESPN'], ytv);
ok('a regional network keeps its own app even with a TV service', t6.length === 2 && t6[0].app.key === 'marquee' && t6[1].app.key === 'youtubetv');
const dis = tvServiceFor('disneyespn');
const d1 = groupBroadcasts(['ESPN', 'ESPN+'], dis);
ok('Disney+ (ESPN): ESPN and ESPN+ both open Disney+', d1.length === 1 && d1[0].app.key === 'disneyespn' && d1[0].channels.length === 2);
const d2 = groupBroadcasts(['CBS'], dis);
ok('Disney+ (ESPN): CBS still opens Paramount+', d2.length === 1 && d2[0].app.key === 'paramount');
ok('the choice is offered for TV and ESPN channels only', anyServiceTakes('CBS') && anyServiceTakes('ESPN+') && !anyServiceTakes('Prime Video') && !anyServiceTakes('Marquee Sports Net'));
ok('streaming names are not TV channels', !isLinearChannel('ESPN+') && !isLinearChannel('Peacock') && !isLinearChannel('Paramount+') && isLinearChannel('cbs'));
ok('every service has ids and a name', TV_SERVICES.every(a => /^\d{9,10}$/.test(a.iosId) && a.androidPackage && a.name));
ok('every iPhone web link is https', [...WATCH_APPS, ...TV_SERVICES].every(a => !a.iosLink || a.iosLink.startsWith('https://')));

console.log('=== the data itself ===');
const ids = WATCH_APPS.map(a => a.iosId), pkgs = WATCH_APPS.map(a => a.androidPackage);
ok('every app has a numeric App Store id, a package and a scheme', WATCH_APPS.every(a => /^\d{9,10}$/.test(a.iosId) && /^[a-z0-9_.]+$/.test(a.androidPackage) && a.schemes.length > 0 && a.schemes.every(s => /^[a-z][a-z0-9+.-]*:\/\/$/.test(s))));
ok('no store id or package is used twice', new Set(ids).size === ids.length && new Set(pkgs).size === pkgs.length);
const all = WATCH_APPS.flatMap(a => a.channels);
ok('no channel belongs to two apps, and all are lower case', new Set(all).size === all.length && all.every(c => c === c.toLowerCase().trim()));
ok('store addresses', storeUrls(WATCH_APPS[0], 'ios')[0] === 'https://apps.apple.com/app/id317469184' && storeUrls(WATCH_APPS[0], 'android')[0] === 'market://details?id=com.espn.score_center');

console.log(`\n${fail === 0 ? 'ALL PASS' : 'SOME FAILED'} — ${pass} passed, ${fail} failed`);
