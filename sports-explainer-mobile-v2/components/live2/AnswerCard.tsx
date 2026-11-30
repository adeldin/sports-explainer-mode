import { forwardRef, useMemo, useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme, Theme } from '../../lib/theme';
import type { Language, Sport } from '../../lib/api';
import { UI_STRINGS } from '../../lib/strings';
import GlossaryText from '../GlossaryText';
import { T } from '../ui2';

// One answered question, shown under the ask box: the question, then "Thinking…" or the answer.
// Every answer lands here, whether it came from one of the four follow-up buttons or was typed.
// (Button answers used to open inside THE PLAY card, which on the Game view sits a long way above
// the buttons: a tap looked like it did nothing, so people tapped again and got the answer twice.)
// Underlined words can be tapped for their meaning, as in THE PLAY card.
// Answers stay for the whole game. Once a newer play has come in, an older answer shows the play
// it was about in small grey text, so it is not read as being about the play now on screen.

export interface QAItem {
  id: number;                          // counts up, never reused: a stable key
  question: string;
  answer: string | null;               // null while loading
  status: 'loading' | 'done' | 'error';
  source: 'chip' | 'ask';              // a follow-up button, or typed (kept for usage counts)
  playKey?: string;                    // the play it was asked about ('' or absent: no play)
  about?: string;                      // that play in words, shown once a newer play has come in
}

interface Props {
  item: QAItem;
  /** The play now on screen (LiveScreen's play key). */
  currentPlayKey?: string;
  sport: Sport;
  language: Language;
}

const AnswerCard = forwardRef<View, Props>(function AnswerCard({ item, currentPlayKey, sport, language }, ref) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];
  const [openTerm, setOpenTerm] = useState<{ term: string; def: string } | null>(null);
  const toggleTerm = (t: { term: string; def: string }) =>
    setOpenTerm(prev => (prev && prev.term === t.term ? null : t));

  const older = !!item.about && (item.playKey ?? '') !== (currentPlayKey ?? '');

  return (
    <View ref={ref} collapsable={false} style={styles.card}>
      <T variant="small" tone="accent" weight="bold" style={{ marginBottom: 8 }}>{item.question}</T>
      {older ? (
        <T variant="small" tone="muted" numberOfLines={2} style={styles.about}>{item.about}</T>
      ) : null}
      {item.status === 'loading' ? (
        <T variant="small" tone="muted" style={{ fontStyle: 'italic' }}>{S.thinking}</T>
      ) : (
        <GlossaryText text={item.answer ?? ''} sport={sport} baseStyle={styles.answer} language={language}
          styles={styles} onToggleTerm={toggleTerm} />
      )}
      {openTerm && (
        <View style={styles.defBox}>
          <View style={styles.defHeader}>
            <T variant="body" tone="accent" weight="bold" style={{ flex: 1 }}>{openTerm.term}</T>
            <TouchableOpacity onPress={() => { Haptics.selectionAsync(); setOpenTerm(null); }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button" accessibilityLabel="Close">
              <Ionicons name="close" size={18} color={theme.textMuted} />
            </TouchableOpacity>
          </View>
          <T variant="small" tone="primary" style={{ fontSize: 14, lineHeight: 21 }}>{openTerm.def}</T>
        </View>
      )}
    </View>
  );
});

export default AnswerCard;

const makeStyles = (t: Theme) => StyleSheet.create({
  card: { marginTop: 16, padding: 16, backgroundColor: t.surfaceAlt, borderRadius: 14, borderWidth: 1, borderColor: t.border },
  answer: { color: t.textSecondary, lineHeight: 23 },
  about: { fontSize: 12.5, lineHeight: 17, fontStyle: 'italic', marginTop: -4, marginBottom: 8 },
  glossaryTerm: { color: t.accent, textDecorationLine: 'underline', textDecorationStyle: 'solid' },
  defBox: { marginTop: 14, padding: 14, backgroundColor: t.surface, borderRadius: 16, borderWidth: 1, borderColor: t.border },
  defHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
});
