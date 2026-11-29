import { useMemo, useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme, Theme } from '../lib/theme';
import { Sport, Language, ExplanationResponse } from '../lib/api';
import { UI_STRINGS } from '../lib/strings';
import { derivePlayHeadline } from '../lib/playHeadline';
import GlossaryText from './GlossaryText';
import { Card, T, TextLink, LineCounter, useSeeMore, SPACE } from './ui2';

// The layered "Play Card" (Step D, Phase 1). Glanceable derived headline + the core
// lesson + WHY (open by default) + THE RULE (collapsed), each modeled as a layer. Glossary
// tap-to-define works inside every layer. (Follow-up answers no longer open in here: they show
// under the ask box, where the tap happens. See components/live2/AnswerCard.tsx.) Expand/collapse + glossary open-state reset for free via a
// context `key` on the parent (no internal reset effect needed) — see LiveScreen.
interface Props {
  result: ExplanationResponse;
  sport: Sport;
  language: Language;
  lastUpdated: string | null;
  feedbackGiven?: boolean;  // "I learned something" lit state — PLAY-KEYED in LiveScreen (not local state)
  onFeedback?: () => void;  // one-tap positive feedback (fire-and-forget); absent → no lightbulb
}

// Layer keys + their partial default (simple + why open; rule collapsed).
const DEFAULT_OPEN = ['simple', 'whyItMatters'];

export default function PlayCard({ result, sport, language, lastUpdated, feedbackGiven, onFeedback }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];

  const [open, setOpen] = useState<Set<string>>(() => new Set(DEFAULT_OPEN));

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

  // Long plays and explanations are folded to a few lines with "Show more" under them (Anthony,
  // 2026-11-29). A new play folds them again.
  const more = useSeeMore(`${headline}|${result.simple}`, { head: 3, body: 5 });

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
      {/* Headline: the play as ESPN worded it. (It was cut at two lines with "…" and the end could
          not be read anywhere; now a long one folds at three lines and "Show more" opens it.) */}
      <View style={[styles.labelRow, { marginBottom: 8 }]}>
        <Ionicons name="mic" size={14} color={theme.textSecondary} />
        <T variant="eyebrow">{S.thePlay}</T>
      </View>
      <View style={styles.headlineRow}>
        <View>
          <T variant="title" style={styles.headline} numberOfLines={more.lines('head')}>{headline}</T>
          <LineCounter variant="title" style={styles.headline} text={headline} onCount={more.counter('head')} />
        </View>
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
        <View>
          <GlossaryText text={result.simple} sport={sport} baseStyle={styles.explanationText} weight="semi"
            language={language} styles={styles} onToggleTerm={toggleGlossaryTerm} numberOfLines={more.lines('body')} />
          <LineCounter variant="body" weight="semi" style={styles.explanationText} text={result.simple} onCount={more.counter('body')} />
        </View>
      )}
      {more.overflow && (
        <TextLink label={more.open ? S.showLess : S.showMore} onPress={() => { Haptics.selectionAsync(); more.toggle(); }}
          chevron={false} align="start" style={styles.moreLink} />
      )}

      {/* WHY IT MATTERS — its own layer, open by default. */}
      {!!result.whyItMatters && (
        <Layer id="whyItMatters" label={S.whyItMatters} icon="bulb" text={result.whyItMatters} baseStyle={styles.insightText} weight="medium" />
      )}

      {/* THE RULE — collapsed by default; the tap-to-reveal proof of the layered pattern. */}
      {showRule && (
        <Layer id="rule" label={S.theRule} icon="book" text={result.ruleDetail} baseStyle={styles.ruleText} />
      )}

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
  moreLink: { paddingVertical: 8, marginBottom: -4 },
  // Collapsible layer
  layer: { marginTop: 14, borderTopWidth: 1, borderTopColor: t.border, paddingTop: 12 },
  layerHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  layerLabel: { letterSpacing: 1 },
  // One-tap feedback row — understated, separated by a hairline top border like the layers.
  feedbackRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: t.border },
  insightText: { fontSize: 16, lineHeight: 24, marginTop: 8 },
  ruleText: { color: t.ruleText, lineHeight: 22, marginTop: 8 },
  // Glossary (mirrors the prior inline styling)
  glossaryTerm: { color: t.accent, textDecorationLine: 'underline', textDecorationStyle: 'solid' },
  glossaryDefBox: { marginTop: 14, padding: 14, backgroundColor: t.surfaceAlt, borderRadius: 16, borderWidth: 1, borderColor: t.border },
  glossaryDefHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  glossaryDefTerm: { flex: 1 },
  glossaryDefText: { fontSize: 14, lineHeight: 21 },
});
