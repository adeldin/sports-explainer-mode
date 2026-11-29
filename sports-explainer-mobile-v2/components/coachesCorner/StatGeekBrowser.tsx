import { useState, useMemo, useCallback } from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../lib/theme';
import {
  StatGeekEntry, StatGeekSport, STAT_GEEK_ENTRIES, getStatGeek, categoriesFor, searchStatGeek,
} from '../../lib/statGeek';
import { Card, T, Pill, WhyMark, SPACE } from '../ui2';
import { SearchField, Field, Quote, CheckRow } from './parts';

// Stat Geek, the analytics glossary browser.
//
// An EXPLORER, like Formations and Coach Speak: no call to make, no verdict, no scoring. Portrait,
// scrolling, mounted directly by CoachesCornerScreen (not GameHost).
//
// DESIGN: this is a LOOKUP surface, not a reading surface. Someone hears "wRC plus" on a broadcast
// and has seconds to find it. So the list is a dense index of closed rows (term, category, the
// spelled-out name) and the definition only appears when asked for. In 2.0 the term carries the
// marker underline: marker yellow means "tap it and the coach explains".
//
// Sport selection is MULTI-select behind a button rather than a permanent chip row: the chips cost
// a line of vertical space on every screen to serve a choice most people make once, or never.

type SortKey = 'sport' | 'az' | 'category';
const SORT_LABEL: Record<SortKey, string> = {
  sport: 'By sport',
  az: 'A to Z',
  category: 'By category',
};

const SPORT_LABEL: Record<StatGeekSport, string> = {
  baseball: 'Baseball', football: 'Football', basketball: 'Basketball',
};
const ALL_SPORTS: StatGeekSport[] = ['baseball', 'football', 'basketball'];

// Authored order = the array's own order (baseball, then football, then basketball, each grouped by
// category). Captured once so the 'By sport' sort can restore it without an O(n²) indexOf per row.
const AUTHORED_INDEX = new Map(STAT_GEEK_ENTRIES.map((e, i) => [`${e.sport}-${e.term}`, i]));
const keyOf = (e: StatGeekEntry) => `${e.sport}-${e.term}`;

export default function StatGeekBrowser({ initialSport }: { initialSport?: StatGeekSport } = {}) {
  const { theme } = useTheme();

  const [query, setQuery] = useState('');
  // Empty set means "everything": simpler than tracking an explicit all-selected state, and it
  // makes "clear filters" a single reset.
  const [sports, setSports] = useState<Set<StatGeekSport>>(
    () => new Set(initialSport ? [initialSport] : []),
  );
  const [cats, setCats] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<SortKey>('sport');
  const [panel, setPanel] = useState<'none' | 'filter' | 'sort'>('none');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const searching = query.trim().length > 0;

  const toggleIn = <V,>(set: Set<V>, v: V): Set<V> => {
    const next = new Set(set);
    next.has(v) ? next.delete(v) : next.add(v);
    return next;
  };

  // The toolbar Pills give the light haptic tick themselves.
  const togglePanel = useCallback((p: 'filter' | 'sort') => {
    setPanel(cur => (cur === p ? 'none' : p));
  }, []);

  // Categories offered are the union across the SELECTED sports: showing "Batting" while only
  // football is selected would be a dead option.
  const catOptions = useMemo(() => {
    const pool = sports.size ? [...sports] : ALL_SPORTS;
    const out: string[] = [];
    for (const sp of pool) for (const c of categoriesFor(sp)) if (!out.includes(c)) out.push(c);
    return out;
  }, [sports]);

  const results = useMemo(() => {
    // Search runs INSIDE the current filter. With nothing filtered (the default) it still spans
    // every sport; once you've explicitly narrowed, overriding you would be wrong.
    let pool = searching ? searchStatGeek(query) : getStatGeek();
    if (sports.size) pool = pool.filter(e => sports.has(e.sport));
    if (cats.size) pool = pool.filter(e => cats.has(e.category));

    const byTerm = (a: StatGeekEntry, b: StatGeekEntry) =>
      a.term.localeCompare(b.term, undefined, { sensitivity: 'base' });

    const sorted = [...pool];
    if (sort === 'az') sorted.sort(byTerm);
    else if (sort === 'category') {
      sorted.sort((a, b) => a.category.localeCompare(b.category) || byTerm(a, b));
    } else {
      sorted.sort((a, b) => (AUTHORED_INDEX.get(keyOf(a)) ?? 0) - (AUTHORED_INDEX.get(keyOf(b)) ?? 0));
    }
    return sorted;
  }, [searching, query, sports, cats, sort]);

  const filterCount = sports.size + cats.size;
  const filterLabel =
    sports.size === 0 ? 'All sports'
    : sports.size === 1 ? SPORT_LABEL[[...sports][0]]
    : `${sports.size} sports`;

  const mixed = sports.size !== 1;   // show the sport tag only when the list actually mixes sports

  const toolIcon = (name: keyof typeof Ionicons.glyphMap, on: boolean) =>
    <Ionicons name={name} size={15} color={on ? theme.textPrimary : theme.textSecondary} />;
  const filterOn = panel === 'filter' || filterCount > 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{ paddingHorizontal: SPACE.gutter, paddingTop: 8, paddingBottom: 40, gap: 10 }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag">

      <SearchField value={query} onChangeText={setQuery} placeholder="Search a stat you heard…" />

      {/* Toolbar: two buttons instead of a permanent chip row, each opening a panel below. */}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pill
          label={`${filterLabel}${cats.size ? ` · ${cats.size} cat` : ''}`}
          active={filterOn}
          leading={toolIcon('funnel-outline', filterOn)}
          onPress={() => togglePanel('filter')}
          accessibilityLabel={`Filter: ${filterLabel}${cats.size ? `, ${cats.size} categories` : ''}`}
          style={{ flex: 1, justifyContent: 'center', paddingVertical: 9 }}
        />
        <Pill
          label={SORT_LABEL[sort]}
          active={panel === 'sort'}
          leading={toolIcon('swap-vertical-outline', panel === 'sort')}
          onPress={() => togglePanel('sort')}
          accessibilityLabel={`Sort: ${SORT_LABEL[sort]}`}
          style={{ flex: 1, justifyContent: 'center', paddingVertical: 9 }}
        />
      </View>

      {panel === 'filter' && (
        <Card padding={16} style={{ backgroundColor: theme.surfaceAlt }}>
          <T variant="eyebrow" tone="muted" style={{ marginBottom: 2 }}>Sport</T>
          {ALL_SPORTS.map(sp => (
            <CheckRow
              key={sp}
              label={SPORT_LABEL[sp]}
              checked={sports.has(sp)}
              count={getStatGeek(sp).length}
              onPress={() => { setSports(s => toggleIn(s, sp)); setCats(new Set()); }}
            />
          ))}

          <T variant="eyebrow" tone="muted" style={{ marginTop: 12, marginBottom: 2 }}>Category</T>
          {catOptions.map(c => (
            <CheckRow
              key={c}
              label={c}
              checked={cats.has(c)}
              onPress={() => setCats(s => toggleIn(s, c))}
            />
          ))}

          {filterCount > 0 && (
            <TouchableOpacity
              style={{ marginTop: 10, alignSelf: 'flex-start' }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              onPress={() => { Haptics.selectionAsync(); setSports(new Set()); setCats(new Set()); }}
              accessibilityRole="button"
              activeOpacity={0.8}>
              <T variant="small" weight="bold" tone="accent">Clear filters</T>
            </TouchableOpacity>
          )}
        </Card>
      )}

      {panel === 'sort' && (
        <Card padding={16} style={{ backgroundColor: theme.surfaceAlt }}>
          {(Object.keys(SORT_LABEL) as SortKey[]).map(k => (
            <CheckRow
              key={k}
              radio
              label={SORT_LABEL[k]}
              checked={sort === k}
              onPress={() => { setSort(k); setPanel('none'); }}
            />
          ))}
        </Card>
      )}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
        <T variant="small" weight="semi" tone="secondary" style={{ flex: 1 }}>
          {`${results.length} ${results.length === 1 ? 'stat' : 'stats'}${searching ? ` matching “${query.trim()}”` : ''}`}
        </T>
        {results.length > 0 && (
          <TouchableOpacity
            onPress={() => {
              Haptics.selectionAsync();
              setExpanded(cur => (cur.size ? new Set() : new Set(results.map(keyOf))));
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            activeOpacity={0.7}>
            <T variant="small" weight="bold" tone="accent">{expanded.size ? 'Collapse all' : 'Expand all'}</T>
          </TouchableOpacity>
        )}
      </View>

      {results.length === 0 && (
        <T variant="body" tone="secondary" style={{ marginTop: 6 }}>
          {searching
            ? 'No match. Try the letters on their own, like “war” or “ops”.'
            : 'Nothing matches those filters.'}
        </T>
      )}

      {results.map(e => (
        <StatRow
          key={keyOf(e)}
          entry={e}
          showSport={mixed}
          open={expanded.has(keyOf(e))}
          onToggle={() => {
            Haptics.selectionAsync();
            setExpanded(cur => toggleIn(cur, keyOf(e)));
          }}
        />
      ))}

      <T variant="small" tone="muted" style={{ marginTop: 6, fontStyle: 'italic' }}>
        These are the numbers you'll hear on a broadcast without anyone stopping to explain them.
        None of them replace watching the game. They're shorthand for things you can already see.
      </T>
    </ScrollView>
  );
}

// A closed row is the INDEX: term, category, and the spelled-out name. That's enough to recognise
// what you heard without opening anything, which is what makes fast scrolling possible.
function StatRow({ entry, showSport, open, onToggle }: {
  entry: StatGeekEntry;
  showSport: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const { theme } = useTheme();
  return (
    <Card padding={0} style={open ? { borderColor: theme.borderStrong } : undefined}>
      <TouchableOpacity
        onPress={onToggle}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`${entry.term}${entry.aka ? `, ${entry.aka}` : ''}`}
        accessibilityState={{ expanded: open }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 14 }}>
        <View style={{ flex: 1, gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            {/* Marker underline: tap and the coach explains it. A visual cue; the row is the button. */}
            <WhyMark variant="title" style={{ marginRight: 2 }}>{entry.term}</WhyMark>
            <Pill label={entry.category} style={{ paddingVertical: 3, paddingHorizontal: 9 }} />
            {showSport && <Pill label={SPORT_LABEL[entry.sport]} tone="accent" style={{ paddingVertical: 3, paddingHorizontal: 9 }} />}
          </View>
          {!!entry.aka && (
            <T variant="small" tone="secondary" numberOfLines={open ? undefined : 1}>{entry.aka}</T>
          )}
        </View>
        <Ionicons name={open ? 'chevron-down' : 'chevron-forward'} size={18} color={theme.textMuted} />
      </TouchableOpacity>

      {open && (
        <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 10 }}>
          <Field label="What it means">{entry.means}</Field>
          <Field label="Why it matters">{entry.why}</Field>
          {/* Set apart as speech: hearing it in context is the whole reason this piece exists. */}
          <Quote label="Sounds like">{entry.heard}</Quote>
        </View>
      )}
    </Card>
  );
}
