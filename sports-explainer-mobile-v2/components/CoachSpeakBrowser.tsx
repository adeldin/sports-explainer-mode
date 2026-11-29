import { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { useTheme } from '../lib/theme';
import {
  COACH_SPEAK_CATEGORIES, CoachSpeakCategory, CoachSpeakTerm,
  termsForCategory, searchTerms,
} from '../lib/coachSpeak';
import { Card, T, Pill, SPACE, RADIUS } from './ui2';
import { SearchField, Field, Quote, PillRow } from './coachesCorner/parts';

// NFL "Coach Speak", the terminology browser.
//
// An EXPLORER, not a scenario: no call to make, no verdict, no levels, no right answer. Portrait,
// scrolling, mounted directly by CoachesCornerScreen (not GameHost).
//
// Two ways in: browse by category ("what should I know about defenses?"), or search ("I just heard
// 'big nickel'"). Typing overrides the category and searches the whole bank, since someone who
// half-remembers a phrase does not know which bucket it lives in. Every term card is fully open.
export default function CoachSpeakBrowser() {
  const { theme } = useTheme();
  const [category, setCategory] = useState<CoachSpeakCategory>('personnel');
  const [query, setQuery] = useState('');

  const searching = query.trim().length > 0;
  const results = searching ? searchTerms(query) : termsForCategory(category);
  const activeCat = COACH_SPEAK_CATEGORIES.find(c => c.key === category);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{ paddingHorizontal: SPACE.gutter, paddingTop: 8, paddingBottom: 40, gap: 12 }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag">

      <SearchField value={query} onChangeText={setQuery} placeholder="Search a term you heard…" />

      {/* Category pills are hidden while searching: search deliberately spans the whole bank. */}
      {!searching && (
        <>
          <PillRow>
            {COACH_SPEAK_CATEGORIES.map(c => (
              <Pill
                key={c.key}
                label={c.label}
                tone="accent"
                active={c.key === category}
                // Pill gives the light haptic tick itself.
                onPress={() => setCategory(c.key as CoachSpeakCategory)}
              />
            ))}
          </PillRow>
          {!!activeCat && <T variant="body" tone="secondary">{activeCat.blurb}</T>}
        </>
      )}

      {searching && (
        <T variant="small" weight="semi" tone="secondary">
          {results.length === 0
            ? 'No match. Try the word on its own, like "nickel" or "zone".'
            : `${results.length} ${results.length === 1 ? 'term' : 'terms'} matching “${query.trim()}”`}
        </T>
      )}

      {results.map(t => <TermCard key={t.term} term={t} />)}

      <T variant="small" tone="muted" style={{ marginTop: 6, fontStyle: 'italic' }}>
        Personnel numbers are a code: the first digit is running backs, the second is tight ends.
        Receivers are whatever's left to make five. That's the whole rule: 12 personnel is 1 back,
        2 tight ends, so 2 receivers.
      </T>
    </ScrollView>
  );
}

function TermCard({ term }: { term: CoachSpeakTerm }) {
  const { theme } = useTheme();
  return (
    <Card padding={18} style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <T variant="title" style={{ fontSize: 20, lineHeight: 25 }}>{term.term}</T>
        {!!term.aka && <Pill label={term.aka} />}
      </View>

      {/* Position breakdown, only for groupings, where the counts ARE the definition. */}
      {!!term.counts && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {term.counts.map(c => (
            <View
              key={c.label}
              accessible
              accessibilityLabel={`${c.n} ${c.label}`}
              style={{
                flexDirection: 'row', alignItems: 'baseline', gap: 5,
                backgroundColor: theme.surfaceAlt, borderWidth: 1, borderColor: theme.border,
                paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.chip,
              }}>
              <T variant="head" tone="accent" tabular style={{ fontSize: 18, lineHeight: 19 }}>{String(c.n)}</T>
              <T variant="eyebrow">{c.label}</T>
            </View>
          ))}
        </View>
      )}

      <Field label="What it means">{term.means}</Field>
      <Field label="Why it matters">{term.why}</Field>
      <Quote label="You'll hear">{term.heard}</Quote>
    </Card>
  );
}
