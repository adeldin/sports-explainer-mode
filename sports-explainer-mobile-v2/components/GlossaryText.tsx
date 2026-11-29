import { useMemo } from 'react';
import { Text, StyleProp, TextStyle } from 'react-native';
import T, { TProps } from './ui2/T';
import * as Haptics from 'expo-haptics';
import { Sport, Language } from '../lib/api';
import { segmentText } from '../lib/glossary/segment';
import { trackFeature } from '../lib/usage';

// Renders explanation text with curated glossary terms as subtly-tappable runs.
// English-only: for any other language — and for sports with no glossary — it falls
// back to plain text identical to before. Tapping a term toggles the shared
// definition box (state lives in the parent; onToggleTerm handles open/close/swap).
// Lifted out of LiveScreen so PlayCard can reuse it (Step D). The `styles` prop only
// needs `glossaryTerm`, so it's decoupled from any one screen's StyleSheet.
export default function GlossaryText({
  text, sport, baseStyle, language, styles, onToggleTerm, weight, numberOfLines,
}: {
  text: string;
  sport: Sport;
  baseStyle: StyleProp<TextStyle>;
  language: Language;
  styles: { glossaryTerm: StyleProp<TextStyle> };
  onToggleTerm: (t: { term: string; def: string }) => void;
  /** 2.0: the Figtree weight (the text is drawn with the shared T, so no fontFamily by hand). */
  weight?: TProps['weight'];
  /** Cut to this many lines (the caller offers "Show more"). Unset: the whole text. */
  numberOfLines?: number;
}) {
  // Memoized so toggling a definition open/closed doesn't re-segment the text.
  const segments = useMemo(
    () => (language === 'en' ? segmentText(text, sport) : null),
    [text, sport, language],
  );
  // Non-English, or no terms matched → plain text, exactly as before.
  if (!segments || (segments.length === 1 && segments[0].type === 'text')) {
    return <T variant="body" weight={weight} style={baseStyle} numberOfLines={numberOfLines}>{text}</T>;
  }
  return (
    <T variant="body" weight={weight} style={baseStyle} numberOfLines={numberOfLines}>
      {segments.map((seg, i) =>
        seg.type === 'text' ? (
          seg.value
        ) : (
          <Text
            key={i}
            style={styles.glossaryTerm}
            suppressHighlighting
            onPress={() => { trackFeature('live.glossary-term'); Haptics.selectionAsync(); onToggleTerm({ term: seg.term, def: seg.def }); }}
          >
            {seg.value}
          </Text>
        ),
      )}
    </T>
  );
}
