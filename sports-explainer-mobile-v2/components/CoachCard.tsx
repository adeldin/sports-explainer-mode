import { useEffect, useMemo, useState, ReactNode } from 'react';
import { View, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme, Theme } from '../lib/theme';
import { Sport, Level, Language, CoachSituation, CoachFull, fetchCoachState, fetchCoachFull } from '../lib/api';
import { UI_STRINGS } from '../lib/strings';
import { hasSufficientState, deriveSituationTag, hasCoachContent } from '../lib/coach';
import { summarizeSoccerPulse } from '../lib/soccerPulse';
import GlossaryText from './GlossaryText';
import { Cta, Card, T, SPACE } from './ui2';

// Coach's Corner (premium #3) — the live strategic-insight layer BELOW the PlayCard. Collapsible,
// Weather-app glanceable. Three render states keyed on the normalized situation + isPro:
//   • coming-soon  — data-thin sport (hasSufficientState false): never a fabricated insight.
//   • free         — factual situation tag + the templated hook + Unlock CTA (NO Groq call fires).
//   • pro          — tap to expand → the Groq strategic read (fires ONLY on expand).
// Parent remounts it via a context key so it resets on sport/game/level/language change.
interface Props {
  sport: Sport;
  gameId: string;
  level: Level;
  language: Language;
  isPro: boolean;
  onUnlock: () => void;
  capLeft?: number;            // free-tier daily-explanation count; undefined for Pro/trial (no pill)
}

export default function CoachCard({ sport, gameId, level, language, isPro, onUnlock, capLeft }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];

  const [situation, setSituation] = useState<CoachSituation | null>(null);
  const [stateLoaded, setStateLoaded] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [full, setFull] = useState<CoachFull | null>(null);
  const [fullLoading, setFullLoading] = useState(false);
  const [openTerm, setOpenTerm] = useState<{ term: string; def: string } | null>(null);
  const toggleGlossaryTerm = (t: { term: string; def: string }) =>
    setOpenTerm(prev => (prev && prev.term === t.term ? null : t));

  // Cheap, NO-Groq situation fetch (the only call free users make). Cancellation-guarded.
  useEffect(() => {
    let cancelled = false;
    setStateLoaded(false);
    fetchCoachState(sport, gameId)
      .then(s => { if (!cancelled) { setSituation(s); setStateLoaded(true); } })
      .catch(() => { if (!cancelled) { setSituation(null); setStateLoaded(true); } });
    return () => { cancelled = true; };
  }, [sport, gameId]);

  // Tap is a TOGGLE: collapse if open, otherwise expand + fire the Groq read on first open only.
  // We KEEP cached `full` on collapse so re-expanding the SAME play is instant (no new Groq call);
  // a genuinely new play remounts this card (LiveScreen keys it on the play), resetting full→null so
  // the next expand fetches fresh — that remount is what bounds Groq cost to one call per play.
  const toggleExpand = async () => {
    Haptics.selectionAsync();
    if (expanded) { setExpanded(false); return; }   // collapse — keep cached `full`
    setExpanded(true);
    if (full || fullLoading) return;                 // already read this play → no refetch
    setFullLoading(true);
    try {
      setFull(await fetchCoachFull(sport, gameId, level, language));
    } catch {
      setFull({ strategicRead: '', whatItSetsUp: '' });
    } finally {
      setFullLoading(false);
    }
  };

  // The Groq read body (strategicRead + NEXT + glossary def box) — shared verbatim by the
  // soccer (Gate C) and 4-sports expanded paths so the two stay in lockstep.
  const renderFullRead = () => (
    <View>
      {!!full?.strategicRead && (
        <GlossaryText text={full.strategicRead} sport={sport} baseStyle={styles.readText} weight="medium"
          language={language} styles={styles} onToggleTerm={toggleGlossaryTerm} />
      )}
      {!!full?.whatItSetsUp && (
        <View style={styles.nextRow}>
          <View style={[styles.eyebrowRow, { marginBottom: 6 }]}>
            <Ionicons name="eye" size={13} color={theme.accentText} />
            <T variant="eyebrow" tone="accent" style={styles.nextLabel}>NEXT</T>
          </View>
          <GlossaryText text={full.whatItSetsUp} sport={sport} baseStyle={styles.nextText}
            language={language} styles={styles} onToggleTerm={toggleGlossaryTerm} />
        </View>
      )}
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
    </View>
  );

  // The EXPANDED Pro content: a collapse control (a chevron, taps to minimize — fixes the one-way expand)
  // followed by spinner / read / fallback. `fallback` shows when the read is empty/failed (soccer →
  // the deterministic line; 4 sports → coming-soon).
  const renderExpanded = (fallback: ReactNode) => (
    <>
      <TouchableOpacity style={styles.collapseRow} activeOpacity={0.7} onPress={toggleExpand}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Ionicons name="chevron-down" size={17} color={theme.accentCoolLight} />
      </TouchableOpacity>
      {fullLoading ? (
        <View style={styles.thinkingRow}>
          <ActivityIndicator color={theme.accentCool} />
          <T variant="small" tone="muted" style={styles.thinkingText}>{S.coachThinking}</T>
        </View>
      ) : full && hasCoachContent(full) ? (
        renderFullRead()
      ) : (
        fallback
      )}
    </>
  );

  // 2.0: the card's mark is the drawn clipboard (the Coach's Corner tab icon), not the old brain emoji.
  const Eyebrow = () => (
    <View style={styles.eyebrowRow} accessible accessibilityLabel="COACH'S READ">
      <Ionicons name="clipboard" size={13} color={theme.accentCool} />
      <T variant="eyebrow" style={styles.eyebrow}>COACH'S READ</T>
    </View>
  );

  // While the cheap state call is in flight, render a slim placeholder (keeps the card
  // discoverable without flicker).
  if (!stateLoaded) {
    return (
      <Card style={styles.card}>
        <Eyebrow />
        <ActivityIndicator color={theme.accentCool} style={{ marginTop: 8 }} />
      </Card>
    );
  }

  // Data-thin sport → coming-soon (never fabricate).
  if (!hasSufficientState(sport, situation)) {
    return (
      <Card style={styles.card}>
        <Eyebrow />
        <T variant="small" tone="secondary" style={styles.comingSoon}>{S.coachComingSoon}</T>
      </Card>
    );
  }

  const tag = deriveSituationTag(sport, situation);

  // Soccer (Gate C): the deterministic pulse line is the FREE + fallback read; Pro users expand to
  // the Groq pulse-derived coaching read (same {strategicRead, whatItSetsUp} shape as the 4 sports).
  // On any empty/failed read we fall back to the honest deterministic line — never break.
  if (situation?.pulse) {
    const detLine = summarizeSoccerPulse(situation.pulse);
    return (
      <Card style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.headerTopRow}>
            <Eyebrow />
            {capLeft != null && (
              <View style={styles.capPill}>
                <T variant="eyebrow" style={styles.capPillText}>{S.capLeftToday.replace('{n}', String(capLeft))}</T>
              </View>
            )}
          </View>
          {!!tag && <T variant="small" tone="muted" weight="bold" style={styles.tag}>{tag}</T>}
        </View>

        {!isPro ? (
          // FREE — the honest deterministic state line (no Groq call).
          <T variant="body" weight="medium" style={styles.readText}>{detLine}</T>
        ) : !expanded ? (
          // PRO collapsed — show the state line + an expand affordance; the Groq read fires on tap.
          <>
            <T variant="body" weight="medium" style={styles.readText}>{detLine}</T>
            <TouchableOpacity style={styles.expandRow} activeOpacity={0.7} onPress={toggleExpand}>
              <T variant="small" weight="bold" style={styles.expandText}>{S.coachExpand}</T>
              <Ionicons name="chevron-forward" size={17} color={theme.accentCoolLight} />
            </TouchableOpacity>
          </>
        ) : (
          // PRO expanded — collapse control + the Groq read; empty/failed → deterministic fallback.
          renderExpanded(<T variant="body" weight="medium" style={styles.readText}>{detLine}</T>)
        )}
      </Card>
    );
  }

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.headerTopRow}>
          <Eyebrow />
          {capLeft != null && (
            <View style={styles.capPill}>
              <T variant="eyebrow" style={styles.capPillText}>{S.capLeftToday.replace('{n}', String(capLeft))}</T>
            </View>
          )}
        </View>
        {!!tag && <T variant="small" tone="muted" weight="bold" style={styles.tag}>{tag}</T>}
      </View>

      {!isPro ? (
        // FREE — factual hook + locked payoff. No Groq call fires.
        <>
          <T variant="body" weight="semi" style={styles.hook}>{S.coachHook}</T>
          <Cta label={S.coachUnlock} icon="sparkles" size="lg" onPress={onUnlock} style={{ marginTop: 14 }} />
        </>
      ) : !expanded ? (
        // PRO collapsed — the Groq read fires only on this tap.
        <TouchableOpacity style={styles.expandRow} activeOpacity={0.7} onPress={toggleExpand}>
          <T variant="small" weight="bold" style={styles.expandText}>{S.coachExpand}</T>
          <Ionicons name="chevron-forward" size={17} color={theme.accentCoolLight} />
        </TouchableOpacity>
      ) : (
        // PRO expanded — collapse control + the Groq read; empty/failed → honest coming-soon line.
        renderExpanded(<T variant="small" tone="secondary" style={styles.comingSoon}>{S.coachComingSoon}</T>)
      )}
    </Card>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  // 2.0: the shared Card; the teal "Coach's Corner" accent stays on the mark and the eyebrow.
  card: { marginHorizontal: SPACE.gutter, marginBottom: 16 },
  // Stacked (column): the game-state tag sits BELOW the top row and wraps freely, so long
  // MLB situations ("3-1 · 1 out · runners on 1st & 2nd") no longer run off-screen.
  headerRow: { gap: 3 },
  // Top row: eyebrow on the left, the free-tier cap pill on the right (the game-state tag stays
  // on its own line below, preserving the overflow fix).
  headerTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eyebrow: { color: t.accentCool, letterSpacing: 1.2 },
  tag: { fontSize: 12 },
  // Amber scarcity pill — same vivid amber as LiveScreen, sized down to fit the header.
  capPill: {
    paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999,
    backgroundColor: 'rgba(245,166,35,0.14)', borderWidth: 1, borderColor: 'rgba(245,166,35,0.40)',
  },
  capPillText: { color: '#F5A623', letterSpacing: 0.2, textTransform: 'none' },
  comingSoon: { fontSize: 14, lineHeight: 21, marginTop: 8 },
  hook: { marginTop: 10 },
  expandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  expandText: { color: t.accentCoolLight, fontSize: 14 },
  // Collapse control on an EXPANDED read — a right-aligned chevron that taps to minimize.
  collapseRow: { alignSelf: 'flex-end', marginBottom: 4, paddingVertical: 2, paddingHorizontal: 6 },
  thinkingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  thinkingText: { fontSize: 14, fontStyle: 'italic' },
  readText: { fontSize: 16, lineHeight: 24, marginTop: 12 },
  nextRow: { marginTop: 14, borderTopWidth: 1, borderTopColor: t.border, paddingTop: 12 },
  nextLabel: { letterSpacing: 1 },
  nextText: { lineHeight: 23 },
  glossaryTerm: { color: t.accent, textDecorationLine: 'underline', textDecorationStyle: 'solid' },
  glossaryDefBox: { marginTop: 14, padding: 14, backgroundColor: t.surfaceAlt, borderRadius: 16, borderWidth: 1, borderColor: t.border },
  glossaryDefHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  glossaryDefTerm: { flex: 1 },
  glossaryDefText: { fontSize: 14, lineHeight: 21 },
});
