import { useEffect, useMemo, useRef, useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme, Theme } from '../lib/theme';
import { Sport, Language, ExplanationResponse } from '../lib/api';
import { UI_STRINGS } from '../lib/strings';
import { derivePlayHeadline } from '../lib/playHeadline';
import GlossaryText from './GlossaryText';
import { Card, T, SPACE } from './ui2';

// A live Q&A entry (Phase 2): a chip-tap or free-text question whose answer renders as a
// card layer. State lives in LiveScreen (which owns the ask flow); PlayCard just renders.
export interface QAItem {
  id: number;                          // monotonic (never reused) — stable layer key
  question: string;                    // the layer label
  answer: string | null;              // null while loading
  status: 'loading' | 'done' | 'error';
  source: 'chip' | 'ask';             // chip → in-card layer; ask (typed) → inline under the input
}

// The layered "Play Card" (Step D, Phase 1). Glanceable derived headline + the core
// lesson + WHY (open by default) + THE RULE (collapsed), each modeled as a layer so
// Phase 2 can fold the follow-up chips in without re-splitting. Glossary tap-to-define
// works inside every layer. Expand/collapse + glossary open-state reset for free via a
// context `key` on the parent (no internal reset effect needed) — see LiveScreen.
interface Props {
  result: ExplanationResponse;
  sport: Sport;
  language: Language;
  lastUpdated: string | null;
  answers: QAItem[];        // live Q&A — each renders as an appended, collapsible layer
  feedbackGiven?: boolean;  // "I learned something" lit state — PLAY-KEYED in LiveScreen (not local state)
  onFeedback?: () => void;  // one-tap positive feedback (fire-and-forget); absent → no lightbulb
}

// Layer keys + their partial default (simple + why open; rule collapsed). Modeled as a
// Set so Phase 2's chips-as-layers slot in uniformly.
const DEFAULT_OPEN = ['simple', 'whyItMatters'];

export default function PlayCard({ result, sport, language, lastUpdated, answers, feedbackGiven, onFeedback }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];

  const [open, setOpen] = useState<Set<string>>(() => new Set(DEFAULT_OPEN));

  // New Q&A answers open by default (the user just asked — show it). Each id is
  // auto-opened ONCE (tracked in a ref) so a later loading→done patch, or a sibling
  // answer arriving, doesn't re-open a layer the user has since collapsed. Both the ref
  // and `open` reset for free when the parent remounts the card on game/sport/level/
  // language change (its context `key`). ids are monotonic, so no cross-play collision.
  const autoOpenedRef = useRef<Set<number>>(new Set());
  useEffect(() => {
    setOpen(prev => {
      let changed = false;
      const next = new Set(prev);
      for (const a of answers) {
        if (!autoOpenedRef.current.has(a.id)) {
          autoOpenedRef.current.add(a.id);
          next.add(`qa-${a.id}`);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [answers]);
  const toggle = (key: string) => {
    Haptics.selectionAsync();
    setOpen(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  // The single open glossary definition (shown below the layers). Resets with the card
  // (parent remounts it on sport/level/language/game change).
  const [openTerm, setOpenTerm] = useState<{ term: string; def: string } | null>(null);
  const toggleGlossaryTerm = (t: { term: string; def: string }) =>
    setOpenTerm(prev => (prev && prev.term === t.term ? null : t));

  const headline = derivePlayHeadline(
    result.rawPlay || result.playType,
    result.simple,
    S.playHeadlineFallback,
  );

  const showRule = !!result.ruleDetail && result.showRule;

  // A collapsible layer row: tappable header (label + chevron) + body when open.
  // 2.0: the layer's mark is an Ionicons icon (the old labels led with emoji) and the chevron is
  // drawn, not a text triangle.
  const Layer = ({ id, label, icon, text, baseStyle, weight }: { id: string; label: string; icon: keyof typeof Ionicons.glyphMap; text: string; baseStyle: any; weight?: 'regular' | 'medium' }) => (
    <View style={styles.layer}>
      <TouchableOpacity style={styles.layerHeader} onPress={() => toggle(id)} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ expanded: open.has(id) }}>
        <View style={styles.labelRow}>
          <Ionicons name={icon} size={14} color={theme.accentText} />
          <T variant="eyebrow" tone="accent" style={styles.layerLabel}>{label}</T>
        </View>
        <Ionicons name={open.has(id) ? 'chevron-down' : 'chevron-forward'} size={16} color={theme.accentText} />
      </TouchableOpacity>
      {open.has(id) && (
        <GlossaryText text={text} sport={sport} baseStyle={baseStyle} language={language} weight={weight}
          styles={styles} onToggleTerm={toggleGlossaryTerm} />
      )}
    </View>
  );

  return (
    <Card style={styles.card}>
      {/* Headline — glanceable, derived (no backend). The play in one line. */}
      <View style={[styles.labelRow, { marginBottom: 8 }]}>
        <Ionicons name="mic" size={14} color={theme.textSecondary} />
        <T variant="eyebrow">{S.thePlay}</T>
      </View>
      <View style={styles.headlineRow}>
        <T variant="title" style={styles.headline} numberOfLines={2}>{headline}</T>
        {lastUpdated && <T variant="small" tone="muted" style={styles.contextTime}>{S.updated} {lastUpdated}</T>}
      </View>
      {result.complexity === 'high' && (
        <View style={styles.complexityBadge}>
          <Ionicons name="flash" size={11} color={theme.warn} />
          <T variant="eyebrow" style={styles.complexityText}>{S.complexPlay}</T>
        </View>
      )}

      {/* Core lesson — open by default (the 'simple' layer). */}
      {open.has('simple') && (
        <GlossaryText text={result.simple} sport={sport} baseStyle={styles.explanationText} weight="semi"
          language={language} styles={styles} onToggleTerm={toggleGlossaryTerm} />
      )}

      {/* WHY IT MATTERS — its own layer, open by default. */}
      {!!result.whyItMatters && (
        <Layer id="whyItMatters" label={S.whyItMatters} icon="bulb" text={result.whyItMatters} baseStyle={styles.insightText} weight="medium" />
      )}

      {/* THE RULE — collapsed by default; the tap-to-reveal proof of the layered pattern. */}
      {showRule && (
        <Layer id="rule" label={S.theRule} icon="book" text={result.ruleDetail} baseStyle={styles.ruleText} />
      )}

      {/* Live Q&A (Phase 2) — chip taps + free-text asks append here as layers. Each is a
          collapsible layer: the question is the header, the answer the body (glossary works
          inside it); a per-item spinner shows while in flight. Cleared on a genuine new play
          (LiveScreen's playKey), persists through a same-play refresh. */}
      {answers.map(a => (
        <View key={a.id} style={styles.layer}>
          <TouchableOpacity style={styles.layerHeader} onPress={() => toggle(`qa-${a.id}`)} activeOpacity={0.7}>
            <T variant="small" tone="accent" weight="bold" style={styles.qaQuestion} numberOfLines={2}>{a.question}</T>
            <Ionicons name={open.has(`qa-${a.id}`) ? 'chevron-down' : 'chevron-forward'} size={16} color={theme.accentText} />
          </TouchableOpacity>
          {open.has(`qa-${a.id}`) && (
            a.status === 'loading'
              ? <T variant="small" tone="muted" style={styles.qaThinking}>{S.thinking}</T>
              : <GlossaryText text={a.answer ?? ''} sport={sport} baseStyle={styles.qaAnswer}
                  language={language} styles={styles} onToggleTerm={toggleGlossaryTerm} />
          )}
        </View>
      ))}

      {/* Shared glossary definition box — shows the currently-open term. */}
      {openTerm && (
        <View style={styles.glossaryDefBox}>
          <View style={styles.glossaryDefHeader}>
            <T variant="body" tone="accent" weight="bold" style={styles.glossaryDefTerm}>{openTerm.term}</T>
            <TouchableOpacity onPress={() => { Haptics.selectionAsync(); setOpenTerm(null); }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button" accessibilityLabel="Close">
              <Ionicons name="close" size={18} color={theme.textMuted} />
            </TouchableOpacity>
          </View>
          <T variant="small" tone="primary" style={styles.glossaryDefText}>{openTerm.def}</T>
        </View>
      )}

      {/* One-tap "I learned something" — quiet/glanceable; outline bulb → lit amber once tapped, then
          disabled. Only shown on a real explanation (result.simple) and when the parent wires it. */}
      {!!result.simple && onFeedback && (
        <TouchableOpacity
          style={styles.feedbackRow}
          onPress={() => { if (feedbackGiven) return; Haptics.selectionAsync(); onFeedback(); }}
          disabled={!!feedbackGiven}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityState={{ disabled: !!feedbackGiven }}
          accessibilityLabel={feedbackGiven ? S.feedbackThanks : S.feedbackPrompt}>
          <Ionicons name={feedbackGiven ? 'bulb' : 'bulb-outline'} size={16} color={feedbackGiven ? theme.accentText : theme.textMuted} />
          <T variant="small" weight="semi" tone={feedbackGiven ? 'accent' : 'muted'} style={{ flexShrink: 1 }}>
            {feedbackGiven ? S.feedbackThanks : S.feedbackPrompt}
          </T>
        </TouchableOpacity>
      )}
    </Card>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  // 2.0: the shared Card (surface, 1px border, radius 22) in the gutter, in place of the old striped card.
  card: { marginHorizontal: SPACE.gutter, marginBottom: 16, padding: 18 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  headlineRow: { flexDirection: 'column', gap: 4, marginBottom: 12 },
  headline: { fontSize: 19, lineHeight: 25 },
  contextTime: { fontSize: 11, lineHeight: 14 },
  complexityBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: t.warnBg, borderWidth: 1, borderColor: t.warn, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, marginBottom: 10 },
  complexityText: { color: t.warn, fontSize: 10, letterSpacing: 1 },
  explanationText: { fontSize: 17, lineHeight: 25 },
  // Collapsible layer
  layer: { marginTop: 14, borderTopWidth: 1, borderTopColor: t.border, paddingTop: 12 },
  layerHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  layerLabel: { letterSpacing: 1 },
  // One-tap feedback row — understated, separated by a hairline top border like the layers.
  feedbackRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: t.border },
  insightText: { fontSize: 16, lineHeight: 24, marginTop: 8 },
  ruleText: { color: t.ruleText, lineHeight: 22, marginTop: 8 },
  // Live Q&A layers — question header reads as a normal sentence (not the all-caps eyebrow
  // styling of the fixed layers), answer body matches the insight text weight.
  qaQuestion: { flex: 1, lineHeight: 18 },
  qaAnswer: { lineHeight: 22, marginTop: 8 },
  qaThinking: { fontSize: 14, fontStyle: 'italic', marginTop: 8 },
  // Glossary (mirrors the prior inline styling)
  glossaryTerm: { color: t.accent, textDecorationLine: 'underline', textDecorationStyle: 'solid' },
  glossaryDefBox: { marginTop: 14, padding: 14, backgroundColor: t.surfaceAlt, borderRadius: 16, borderWidth: 1, borderColor: t.border },
  glossaryDefHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  glossaryDefTerm: { flex: 1 },
  glossaryDefText: { fontSize: 14, lineHeight: 21 },
});
