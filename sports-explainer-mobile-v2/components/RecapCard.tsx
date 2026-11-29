import { useMemo, useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme, Theme } from '../lib/theme';
import { Sport, Language } from '../lib/api';
import { UI_STRINGS } from '../lib/strings';
import { RecapResponse, visibleProSections, RecapSectionKey } from '../lib/recap';
import GlossaryText from './GlossaryText';
import LockedSection from './LockedSection';
import { Cta, Card, T, TextLink, SPACE } from './ui2';

// Post-Game Recap card (premium #1) — replaces the PlayCard on a FINAL game. Score + story
// are visible to everyone (the hook); the three narrative sections are full for Pro/trial and
// LOCKED teaser rows for free (titles visible, bodies hidden, single unlock CTA). Empty Pro
// sections are omitted (the data didn't support them — never fabricated). Glossary tap-to-define
// works in every visible section, exactly like the PlayCard.
interface Props {
  recap: RecapResponse;
  isPro: boolean;
  sport: Sport;
  language: Language;
  onUnlock: () => void;   // free users → presentPaywall()
}

export default function RecapCard({ recap, isPro, sport, language, onUnlock }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];

  // Single shared glossary definition box (mirrors PlayCard). Resets with the card via the
  // parent's context `key`.
  const [openTerm, setOpenTerm] = useState<{ term: string; def: string } | null>(null);
  const toggleGlossaryTerm = (t: { term: string; def: string }) =>
    setOpenTerm(prev => (prev && prev.term === t.term ? null : t));

  const SECTION_TITLE: Record<RecapSectionKey, string> = {
    turningPoint: S.recapTurningPoint,
    keyPerformance: S.recapKeyPerformance,
    whyItMattered: S.recapWhyMattered,
  };
  const proSections = visibleProSections(recap, isPro);

  return (
    <Card style={styles.card}>
      <View style={styles.eyebrowRow}>
        <Ionicons name="flag" size={13} color={theme.textSecondary} />
        <T variant="eyebrow">{S.recapEyebrow}</T>
      </View>
      {/* The server writes the score line with a long dash ("Dragons 19 — Benetton 19"); 2.0 copy
          has none, so it is shown with a comma. */}
      {!!recap.score && <T variant="head" style={styles.score}>{recap.score.replace(/\s*[—–]\s*/g, ', ')}</T>}

      {/* THE STORY — visible to everyone (the free teaser hook). */}
      {!!recap.story && (
        <View style={styles.section}>
          <T variant="eyebrow" tone="accent" style={styles.sectionTitle}>{S.recapStoryTitle}</T>
          <GlossaryText text={recap.story} sport={sport} baseStyle={styles.storyText} weight="medium"
            language={language} styles={styles} onToggleTerm={toggleGlossaryTerm} />
        </View>
      )}

      {/* Read-on-ESPN link-out — text only (no image/logo: ESPN/AP/Getty photos are not licensed).
          Opens the API's verbatim URL (sport-specific path shape — never reconstruct). Absent for
          golf/thin games → the row simply doesn't render. */}
      {!!recap.articleLink && (
        <TextLink align="start" label={S.recapReadOnEspn} style={styles.readOnEspn}
          onPress={() => { Haptics.selectionAsync(); Linking.openURL(recap.articleLink); }} />
      )}

      {/* Pro narrative — full for Pro, locked teaser rows for free (shared <LockedSection>). */}
      {proSections.map(s => (
        <LockedSection key={s.key} label={SECTION_TITLE[s.key]} locked={s.locked}>
          {!s.locked && (
            <GlossaryText text={s.text} sport={sport} baseStyle={styles.proText}
              language={language} styles={styles} onToggleTerm={toggleGlossaryTerm} />
          )}
        </LockedSection>
      ))}

      {/* Honest-availability caption — free users only. The three locked rows market the sections
          by name, but each appears only when the game's data supports it (never fabricated), so this
          quiet line keeps the teaser from reading as a hard guarantee of all three. */}
      {!isPro && <T variant="small" tone="muted" style={styles.lockedNote}>{S.recapAvailabilityNote}</T>}

      {/* Unlock CTA — free users only. */}
      {!isPro && (
        <Cta label={S.recapUnlock} icon="sparkles" size="lg" onPress={onUnlock} style={{ marginTop: 18 }} />
      )}

      {/* Shared glossary definition box. */}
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
    </Card>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  // 2.0: the shared Card in the gutter, in place of the old striped card.
  card: { marginHorizontal: SPACE.gutter, marginBottom: 16, padding: 18 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  score: { fontSize: 28, lineHeight: 30, marginBottom: 8 },
  section: { marginTop: 14, borderTopWidth: 1, borderTopColor: t.border, paddingTop: 12 },
  sectionTitle: { letterSpacing: 1, marginBottom: 8 },
  storyText: { fontSize: 16, lineHeight: 24 },
  proText: { lineHeight: 23 },
  // Quiet honest-availability caption under the locked rows (not a section — a muted aside).
  lockedNote: { fontSize: 12, fontStyle: 'italic', lineHeight: 17, marginTop: 14, marginBottom: 2 },
  // Subtle "Read on ESPN" link-out (text only — no third-party imagery). Sits under THE STORY.
  readOnEspn: { marginTop: 6, paddingVertical: 4 },
  // Glossary (mirrors PlayCard).
  glossaryTerm: { color: t.accent, textDecorationLine: 'underline', textDecorationStyle: 'solid' },
  glossaryDefBox: { marginTop: 14, padding: 14, backgroundColor: t.surfaceAlt, borderRadius: 16, borderWidth: 1, borderColor: t.border },
  glossaryDefHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  glossaryDefTerm: { flex: 1 },
  glossaryDefText: { fontSize: 14, lineHeight: 21 },
});
