// The follow-up answer cache keeps one answer per PLAY, not one per question. No network.
//   npx tsx scripts/test-askkey.mjs
import { askKey, contextSig, normalizeQuestion } from '../src/app/api/explain/explanationCache.ts';
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log(`  ${cond ? 'PASS' : 'FAIL'} — ${name}`); };
const nq = normalizeQuestion('Why it mattered');
const a = askKey({ sport: 'epl', level: 'intermediate', lang: 'en', normQuestion: nq, ctxSig: contextSig('A long shot from outside the box. It tests the keeper.') });
const b = askKey({ sport: 'epl', level: 'intermediate', lang: 'en', normQuestion: nq, ctxSig: contextSig('Grealish wins a free kick on the right wing.') });
const a2 = askKey({ sport: 'epl', level: 'intermediate', lang: 'en', normQuestion: nq, ctxSig: contextSig('  a LONG shot from outside   the box. It tests the keeper. ') });
const none = askKey({ sport: 'epl', level: 'intermediate', lang: 'en', normQuestion: nq, ctxSig: contextSig('') });
ok('two different plays give two different keys', a !== b);
ok('the same play (case and spacing aside) gives the same key', a === a2);
ok('no play gives the question-only key', none === 'v2:ask:epl:intermediate:en:why_it_mattered');
ok('a play key extends the question-only key', a.startsWith(none + ':c'));
ok('missing or non-text context is treated as no play', contextSig(undefined) === '' && contextSig(42) === '' && contextSig('   ') === '');
console.log(`\n${fail === 0 ? 'ALL PASS' : 'SOME FAILED'} — ${pass} passed, ${fail} failed`);
