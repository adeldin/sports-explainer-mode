// Checks mergeVisibleOrder (RND-66): a drag on the Live tab strip reorders only the visible
// sports, and hidden sports must keep their places in the saved full order.
// Run from the mobile app dir (sports-explainer-mobile-v2):
//   npx tsx scripts/test-sportorder.mjs

import { mergeVisibleOrder, orderSports, SPORTS } from '../lib/sports.ts';

let failed = 0;
const check = (name, ok) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`); if (!ok) failed++; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const perm = (a, b) => same([...a].sort(), [...b].sort());

const full = ['a', 'b', 'c', 'd', 'e', 'f'];
const hidden = new Set(['b', 'e']);
const vis = k => !hidden.has(k);

// Visible order is a, c, d, f. Move f to the front.
const r1 = mergeVisibleOrder(full, ['f', 'a', 'c', 'd'], vis);
check('hidden sports keep their slots (b at 1, e at 4)', r1[1] === 'b' && r1[4] === 'e');
check('visible slots take the new order', same(r1, ['f', 'b', 'a', 'c', 'e', 'd']));
check('result is a permutation of the full order', perm(r1, full));

check('no change when the visible order is unchanged', same(mergeVisibleOrder(full, ['a', 'c', 'd', 'f'], vis), full));
check('everything visible: result equals the new order',
  same(mergeVisibleOrder(full, ['c', 'a', 'b', 'f', 'e', 'd'], () => true), ['c', 'a', 'b', 'f', 'e', 'd']));
check('swap of two neighbours across a hidden sport',
  same(mergeVisibleOrder(full, ['c', 'a', 'd', 'f'], vis), ['c', 'b', 'a', 'd', 'e', 'f']));

// Defensive cases: unknown keys, hidden keys and duplicates in the drag result are ignored,
// and a visible key the drag result leaves out stays where it was.
const r2 = mergeVisibleOrder(full, ['zz', 'd', 'b', 'd', 'a', 'f'], vis);
check('unknown, hidden and duplicate keys ignored; missing visible c stays put',
  same(r2, ['d', 'b', 'c', 'a', 'e', 'f']) && perm(r2, full));
check('empty drag result changes nothing', same(mergeVisibleOrder(full, [], vis), full));

// Real sports list round-trip through orderSports.
const keys = SPORTS.map(s => s.key);
const hide = new Set(['nhl', 'cfb', 'golf']);
const visibleKeys = keys.filter(k => !hide.has(k));
const moved = [visibleKeys[visibleKeys.length - 1], ...visibleKeys.slice(0, -1)];
const merged = mergeVisibleOrder(keys, moved, k => !hide.has(k));
check('real list: hidden sports unmoved', [...hide].every(k => merged.indexOf(k) === keys.indexOf(k)));
check('real list: visible order matches the drag', same(merged.filter(k => !hide.has(k)), moved));
check('real list: orderSports keeps it intact', same(orderSports(merged).map(s => s.key), merged));

if (failed) { console.log(`\n${failed} check(s) FAILED`); process.exit(1); }
console.log('\nAll sport order checks passed.');
