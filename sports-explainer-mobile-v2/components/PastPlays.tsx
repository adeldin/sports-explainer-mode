import { useState, useMemo } from 'react';
import {
  View, TouchableOpacity, StyleSheet, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T, SPACE, RADIUS, TILE_WHITE } from './ui2';
import * as Haptics from 'expo-haptics';
import { useTheme, Theme } from '../lib/theme';
import { UI_STRINGS } from '../lib/strings';
import {
  fetchPlays, translatePlays, fetchExplanation,
  Sport, Level, Language, Play, ExplanationResponse,
} from '../lib/api';

interface Props {
  sport: Sport;
  gameId: string;
  level: Level;
  language: Language;
}

const SCORING = '#ffcc00'; // gold — scannable "important moment" marker
const INITIAL_VISIBLE = 30; // show 30 rows, then a "Load more" up to the fetch cap
const MAX_VISIBLE = 50;

// Self-contained inline play-by-play. Owns its own list/translation/explanation
// state and never touches the live explanation card above it. Designed to be
// remounted (via a key on sport/game/language/level) when those change, so it
// needs no prop-sync effects — a fresh mount starts collapsed and empty.
export default function PastPlays({ sport, gameId, level, language }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];

  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false); // list fetched at least once
  const [loading, setLoading] = useState(false);
  const [plays, setPlays] = useState<Play[]>([]);
  const [translations, setTranslations] = useState<string[]>([]); // parallel to plays
  const [visible, setVisible] = useState(INITIAL_VISIBLE);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [explanations, setExplanations] = useState<Record<string, ExplanationResponse>>({});
  const [explLoadingId, setExplLoadingId] = useState<string | null>(null);

  // Lazy-load (and translate) the list the first time the section is opened.
  const toggleSection = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const next = !open;
    setOpen(next);
    if (!next || loaded) return;
    setLoading(true);
    try {
      const list = await fetchPlays(sport, gameId);
      setPlays(list);
      if (language !== 'en' && list.length) {
        setTranslations(await translatePlays(list.map(p => p.text), language));
      }
    } catch {
      setPlays([]);
    } finally {
      setLoaded(true);
      setLoading(false);
    }
  };

  // Expand a row → lazily fetch its explanation (English play text in, localized
  // explanation out). Errors are not cached, so collapsing + re-expanding retries.
  const togglePlay = async (p: Play) => {
    await Haptics.selectionAsync();
    if (expandedId === p.id) { setExpandedId(null); return; }
    setExpandedId(p.id);
    if (explanations[p.id]) return; // cached
    setExplLoadingId(p.id);
    try {
      // Cricket: send the delivery KEY, not the row label — the backend reducer rebuilds both the
      // play line and the state-as-of-that-ball from the key. Other sports send the play text.
      const data = sport === 'cricket'
        ? await fetchExplanation(sport, level, gameId, language, undefined, { playKey: p.id })
        : await fetchExplanation(sport, level, gameId, language, p.text);
      setExplanations(prev => ({ ...prev, [p.id]: data }));
    } catch {
      // leave uncached → next expand retries
    } finally {
      setExplLoadingId(null);
    }
  };

  return (
    <View style={styles.wrap}>
      <TouchableOpacity style={styles.header} onPress={toggleSection} activeOpacity={0.7}
        accessibilityRole="button" accessibilityLabel={S.playByPlay} accessibilityState={{ expanded: open }}>
        <View style={styles.headerLeft}>
          <Ionicons name="list" size={18} color={theme.accentText} />
          <T variant="body" weight="bold" tone="accent" style={{ flexShrink: 1 }}>{S.playByPlay}</T>
        </View>
        <Ionicons name={open ? 'chevron-down' : 'chevron-forward'} size={17} color={theme.textSecondary} />
      </TouchableOpacity>

      {open && (
        loading ? (
          <ActivityIndicator color={theme.accent} style={{ marginVertical: 24 }} />
        ) : plays.length === 0 ? (
          <T variant="small" tone="secondary" style={styles.empty}>{S.noPlays}</T>
        ) : (
          <View>
            <T variant="small" tone="muted" style={styles.hint}>{S.pbpHint}</T>
            {plays.slice(0, visible).map((p, i) => {
              const isOpen = expandedId === p.id;
              const expl = explanations[p.id];
              return (
                <View key={p.id} style={styles.item}>
                  <TouchableOpacity style={styles.row} onPress={() => togglePlay(p)} activeOpacity={0.7}>
                    <View style={[styles.dot, { backgroundColor: p.scoring ? SCORING : theme.border }]} />
                    <View style={styles.rowText}>
                      <T
                        variant="small"
                        tone="primary"
                        weight={p.scoring ? 'bold' : 'regular'}
                        style={styles.playText}
                        numberOfLines={isOpen ? undefined : 3}>
                        {translations[i] || p.text}
                      </T>
                      {!!p.period && <T variant="small" weight="semi" tone="muted" style={styles.period}>{p.period}</T>}
                    </View>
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

            {plays.length > visible && (
              <TouchableOpacity style={styles.moreBtn} onPress={() => setVisible(MAX_VISIBLE)} activeOpacity={0.7}>
                <T variant="small" weight="bold" tone="accent">{S.loadMore}</T>
              </TouchableOpacity>
            )}
          </View>
        )
      )}
    </View>
  );
}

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
  dot: { width: 9, height: 9, borderRadius: 5, marginTop: 5 },
  playText: { fontSize: 14, lineHeight: 20 },
  period: { fontSize: 11, lineHeight: 14, marginTop: 3 },
  moreBtn: { paddingVertical: 13, alignItems: 'center', borderTopWidth: 1, borderTopColor: t.border },
});
