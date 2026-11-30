import { useState, useMemo, useEffect, useRef } from 'react';
import {
  View, TouchableOpacity, StyleSheet, ActivityIndicator, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T, SportIcon, hasSportIcon, SPACE, RADIUS, TILE_WHITE } from './ui2';
import * as Haptics from 'expo-haptics';
import { useTheme, Theme } from '../lib/theme';
import { UI_STRINGS } from '../lib/strings';
import {
  fetchScoringPlays, translatePlays, fetchExplanation,
  Sport, Level, Language, ScoringPlay, ExplanationResponse,
} from '../lib/api';
import { trackFeature } from '../lib/usage';
import WinChanceTag from './live2/WinChanceTag';

interface Props {
  sport: Sport;
  gameId: string;
  level: Level;
  language: Language;
  live: boolean; // live game: the list reloads each time the card is opened
  // 2.0: the win-chance change for a scoring play, by ESPN play id (lib/gameSummary.ts). Optional;
  // without it (or for a play not in it) the row looks exactly as before.
  winChances?: ReadonlyMap<string, { teamAbbr: string; gain: number }>;
}

// Every score of the game (RND-58), above Play-by-Play on a live game and under the recap on a
// finished one. Same card, rows and tap-to-explain as PastPlays so the two lists look and flow the
// same. Remounted (key on sport/game/language/level) when those change, like PastPlays.
// The list is fetched once on mount so the closed header can show the count; if it cannot be
// loaded at all the card hides itself. Translation and explanations only happen on open/tap.
export default function ScoringPlays({ sport, gameId, level, language, live, winChances }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];

  const [open, setOpen] = useState(false);
  const [unavailable, setUnavailable] = useState(false); // ESPN could not be read: hide the card
  const [loading, setLoading] = useState(true);
  const [plays, setPlays] = useState<ScoringPlay[] | null>(null);
  const [translations, setTranslations] = useState<Record<string, string>>({}); // by play id

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [explanations, setExplanations] = useState<Record<string, ExplanationResponse>>({});
  const [explLoadingId, setExplLoadingId] = useState<string | null>(null);

  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);

  // First load, for the count in the closed header.
  useEffect(() => {
    let cancelled = false;
    fetchScoringPlays(sport, gameId).then(list => {
      if (cancelled) return;
      if (list === null) setUnavailable(true);
      else setPlays(list);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [sport, gameId]);

  // Translate any rows not translated yet (non-English only). Team names and scores stay as is.
  const translateMissing = async (list: ScoringPlay[]) => {
    if (language === 'en') return;
    const todo = list.filter(p => !translations[p.id]);
    if (!todo.length) return;
    const out = await translatePlays(todo.map(p => p.text), language);
    if (!mounted.current) return;
    setTranslations(prev => {
      const next = { ...prev };
      todo.forEach((p, i) => { if (out[i] && out[i] !== p.text) next[p.id] = out[i]; });
      return next;
    });
  };

  const toggleSection = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const next = !open;
    setOpen(next);
    if (!next) return;
    trackFeature('live.scoring-plays');
    let list = plays;
    // Live game: reload on every open so a brand-new score shows up. Keep the old list on a
    // failed reload rather than blanking the card.
    if (live || list === null) {
      if (list === null) setLoading(true);
      const fresh = await fetchScoringPlays(sport, gameId);
      if (!mounted.current) return;
      if (fresh) { setPlays(fresh); list = fresh; }
      setLoading(false);
    }
    if (list?.length) translateMissing(list);
  };

  // Expand a row: lazily fetch its explanation (English play text in, localized explanation
  // out). Errors are not cached, so collapsing and re-expanding retries.
  const togglePlay = async (p: ScoringPlay) => {
    await Haptics.selectionAsync();
    if (expandedId === p.id) { setExpandedId(null); return; }
    setExpandedId(p.id);
    if (explanations[p.id]) return;
    setExplLoadingId(p.id);
    try {
      const data = await fetchExplanation(sport, level, gameId, language, p.explainText || p.text);
      if (mounted.current) setExplanations(prev => ({ ...prev, [p.id]: data }));
    } catch {
      // leave uncached so the next expand retries
    } finally {
      if (mounted.current) setExplLoadingId(null);
    }
  };

  if (unavailable) return null;

  const count = plays?.length || 0;
  // 2.0: the sport's hand-drawn icon on a small white tile leads the title (was an emoji).
  const title = `${S.scoringPlays}${count ? ` (${count})` : ''}`;

  return (
    <View style={styles.wrap}>
      <TouchableOpacity
        style={styles.header}
        onPress={toggleSection}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`${S.scoringPlays}${count ? `, ${count}` : ''}`}
        accessibilityState={{ expanded: open }}>
        <View style={styles.headerLeft}>
          {hasSportIcon(sport)
            ? <View style={styles.sportTile}><SportIcon sport={sport} size={18} /></View>
            : <Ionicons name="trophy" size={18} color={theme.accentText} />}
          <T variant="body" weight="bold" tone="accent" style={{ flexShrink: 1 }}>{title}</T>
        </View>
        <Ionicons name={open ? 'chevron-down' : 'chevron-forward'} size={17} color={theme.textSecondary} />
      </TouchableOpacity>

      {open && (
        loading && !plays ? (
          <ActivityIndicator color={theme.accent} style={{ marginVertical: 24 }} />
        ) : !plays || plays.length === 0 ? (
          <T variant="small" tone="secondary" style={styles.empty}>{S.noScores}</T>
        ) : (
          <View>
            <T variant="small" tone="muted" style={styles.hint}>{S.scoringHint}</T>
            {plays.map(p => {
              const isOpen = expandedId === p.id;
              const expl = explanations[p.id];
              const text = translations[p.id] || p.text;
              return (
                <View key={p.id} style={styles.item}>
                  <TouchableOpacity
                    style={styles.row}
                    onPress={() => togglePlay(p)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={[p.teamName || p.team, text, p.period, p.scoreLine].filter(Boolean).join('. ')}
                    accessibilityState={{ expanded: isOpen }}>
                    <View style={styles.badge} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                      {p.teamLogo ? (
                        <Image source={{ uri: p.teamLogo }} style={styles.logo} resizeMode="contain" alt="" />
                      ) : !!p.team ? (
                        <T variant="eyebrow" style={styles.badgeText} numberOfLines={1}>{p.team}</T>
                      ) : (
                        <View style={styles.dot} />
                      )}
                    </View>
                    <View style={styles.rowText}>
                      <T variant="small" weight="bold" tone="primary" style={styles.playText} numberOfLines={isOpen ? undefined : 3}>{text}</T>
                      {/* Period on one side, score on the other. flexWrap lets the score drop to
                          its own line at large text sizes instead of being cut off or overlapping. */}
                      <View style={styles.meta}>
                        {!!p.period && <T variant="small" weight="semi" tone="muted" style={styles.period}>{p.period}</T>}
                        {!!p.scoreLine && <T variant="small" weight="bold" tone="primary" style={styles.score}>{p.scoreLine}</T>}
                      </View>
                    </View>
                    {winChances?.has(p.id) && (
                      <WinChanceTag teamAbbr={winChances.get(p.id)!.teamAbbr} change={winChances.get(p.id)!.gain} language={language} />
                    )}
                    <Ionicons name={isOpen ? 'remove' : 'add'} size={18} color={theme.accentText} style={styles.rowChevron} />
                  </TouchableOpacity>

                  {isOpen && (
                    <View style={styles.explBox}>
                      {explLoadingId === p.id ? (
                        <T variant="small" tone="muted" style={styles.thinking}>{S.thinking}</T>
                      ) : expl ? (
                        <>
                          <T variant="body" style={styles.explText}>{expl.simple}</T>
                          {!!expl.whyItMatters && (
                            <>
                              <View style={styles.explWhyRow}>
                                <Ionicons name="bulb" size={12} color={theme.insightLabel} />
                                <T variant="eyebrow" style={styles.explWhyLabel}>{S.whyItMatters}</T>
                              </View>
                              <T variant="small" style={styles.explWhy}>{expl.whyItMatters}</T>
                            </>
                          )}
                        </>
                      ) : (
                        <T variant="small" tone="secondary" style={styles.explError}>{S.answerError}</T>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )
      )}
    </View>
  );
}

// Same values as PastPlays wherever the two share a part, so both cards match.
const makeStyles = (t: Theme) => StyleSheet.create({
  wrap: { marginHorizontal: SPACE.gutter, marginBottom: 12, backgroundColor: t.surface, borderRadius: RADIUS.card, borderWidth: 1, borderColor: t.border, overflow: 'hidden' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  sportTile: { width: 26, height: 26, borderRadius: 8, backgroundColor: TILE_WHITE, alignItems: 'center', justifyContent: 'center' },
  hint: { fontSize: 12, lineHeight: 16, paddingHorizontal: 16, paddingBottom: 8 },
  empty: { fontSize: 14, textAlign: 'center', paddingVertical: 24, paddingHorizontal: 16 },
  item: { borderTopWidth: 1, borderTopColor: t.border },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  rowText: { flex: 1 },
  rowChevron: { width: 18, marginTop: 1 },
  explBox: { paddingHorizontal: 16, paddingBottom: 14, paddingTop: 2, backgroundColor: t.surfaceAlt },
  thinking: { fontSize: 13, fontStyle: 'italic', paddingTop: 8 },
  explText: { paddingTop: 8 },
  explWhyRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 12, marginBottom: 6 },
  explWhyLabel: { color: t.insightLabel, fontSize: 10, letterSpacing: 1.5 },
  explWhy: { color: t.insightText, fontSize: 14, lineHeight: 21 },
  explError: { fontSize: 14, paddingTop: 8 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  badge: { width: 24, minHeight: 20, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 22, height: 22 },
  badgeText: { fontSize: 9, lineHeight: 11, letterSpacing: 0 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: t.border },
  playText: { fontSize: 14, lineHeight: 20 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 12, rowGap: 2, marginTop: 3 },
  period: { fontSize: 11, lineHeight: 14 },
  score: { fontSize: 11, lineHeight: 14 },
});
