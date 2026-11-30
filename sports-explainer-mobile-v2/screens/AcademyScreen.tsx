import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  View, TouchableOpacity, StyleSheet, ScrollView,
  TextInput, KeyboardAvoidingView, Keyboard, Platform, StatusBar, BackHandler,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  FadeIn, SlideInRight,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { askQuestion, Sport } from '../lib/api';
import { useAppState } from '../lib/appState';
import { useTheme, Theme } from '../lib/theme';
import { useTabBarSpace } from '../components/ui2/GlassTabBar';
import { T, Card, CoachNote, ScreenHeader, FONT, SPACE, RADIUS } from '../components/ui2';
import { GameIcon, MiniSportTile } from '../components/academy/kit';
import { UI_STRINGS } from '../lib/strings';
import { faqsFor, seasonalAnswer } from '../lib/faqs';
import { SPORT_FULL_NAME } from '../lib/sports';
import { ACADEMY_CATEGORIES, AcademyCategory } from '../lib/academyCategories';
import { AcademyGameId, getAcademyGame, gamesForSportKeys } from '../lib/academyGames';

import DidYouKnow from '../components/DidYouKnow';
import RankCard from '../components/RankCard';
import GameHost from '../components/academy/GameHost';
import SportStrip from '../components/SportStrip';
import { askForReviewIfHappy } from '../lib/reviewPrompt';
import { trackFeature } from '../lib/usage';


// Map a Live sport key to its Academy category (e.g. mlr → Rugby). Falls back to
// the first category (MLB) when there's no sport or no match.
function categoryForSport(sport?: Sport): AcademyCategory {
  return (sport && ACADEMY_CATEGORIES.find(c => c.sportKeys.includes(sport))) || ACADEMY_CATEGORIES[0];
}

// Route params the Live "Test your knowledge in the Academy →" CTA passes in.
type AcademyScreenProps = { route?: { params?: { sport?: Sport } } };

// Academy tab — a Duolingo-style home shell. The identity strip (rank card + streak +
// sport selector) sits at the top; a hero features a game; a grid surfaces the game
// library (read from the lib/academyGames registry — the shell never names a game).
// Tapping a game opens it full-screen via GameHost; `activeGameId` swaps the home for
// the game (a local-state full-screen, NOT a nav stack — so the Live CTA's
// route.params.sport keeps working untouched). Did You Know + FAQ + Ask live on the
// home below the grid.
export default function AcademyScreen({ route }: AcademyScreenProps) {
  const { language, level, dailyStreak } = useAppState();
  const { theme } = useTheme();
  const tabSpace = useTabBarSpace(); // room for the floating 2.0 tab bar
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];

  // Academy-local selected category (decoupled from Live's sport list). Seeded from
  // the sport the Live CTA passed (e.g. mlr → Rugby), else the first category (MLB).
  const routeSport = route?.params?.sport;
  const [category, setCategory] = useState<AcademyCategory>(() => categoryForSport(routeSport));
  // Representative sport for the FAQ + ask box, which need a single Sport key.
  const primarySport = category.sportKeys[0];

  // Which game is open full-screen (null = the home). Local state, no nav stack.
  const [activeGameId, setActiveGameId] = useState<AcademyGameId | null>(null);
  const navigation = useNavigation<BottomTabNavigationProp<any>>();
  const activeGameRef = useRef(activeGameId); useEffect(() => { activeGameRef.current = activeGameId; }, [activeGameId]); // read by the rating ask after its wait

  // Tap the active Academy tab while inside a game → pop back to the Academy landing (standard
  // "tap active tab = go to root"). No-op when already on the landing; switching tabs is untouched.
  useEffect(() => {
    const unsub = navigation.addListener('tabPress', (e) => {
      if (activeGameId !== null) {
        e.preventDefault();
        setActiveGameId(null);
      }
    });
    return unsub;
  }, [navigation, activeGameId]);

  // When the Live CTA navigates here with a (possibly new) sport, open its matching
  // category. De-duped: only updates when the resolved category actually changes, so
  // tapping the CTA from a different sport (e.g. mlr after mlb) switches correctly.
  useEffect(() => {
    if (!routeSport) return;
    const next = categoryForSport(routeSport);
    setCategory(prev => (prev.key === next.key ? prev : next));
  }, [routeSport]);

  // --- FAQ state ---
  const [activeFaq, setActiveFaq] = useState<string | null>(null);
  const [faqAnswers, setFaqAnswers] = useState<Record<string, string>>({});
  const [faqLoading, setFaqLoading] = useState(false);
  const [faqExpanded, setFaqExpanded] = useState(false);

  // --- Ask box state ---
  const [askText, setAskText] = useState('');
  const [asking, setAsking] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [askedQ, setAskedQ] = useState<string | null>(null);

  const sportName = S[SPORT_FULL_NAME[primarySport]];
  const askTitle = S.askLearnPlaceholder.replace('{sport}', sportName).replace('…', '');

  // Cached answers are specific to category/level/language — reset when they change.
  useEffect(() => {
    setActiveFaq(null);
    setFaqAnswers({});
    setFaqExpanded(false);
    setAnswer(null);
    setAskedQ(null);
    setAskText('');
  }, [category.key, level, language]);

  const handleCategoryChange = async (c: AcademyCategory) => {
    if (c.key === category.key) return;
    await Haptics.selectionAsync();
    setCategory(c);
  };

  const openGame = async (id: AcademyGameId) => {
    trackFeature(`academy.${id}`);
    await Haptics.selectionAsync();
    setActiveGameId(id);
  };

  // FAQ rows ask without play context — the questions are self-contained, and
  // sport/level/language still drive a correct, level-appropriate answer.
  const toggleFaq = async (question: string) => {
    await Haptics.selectionAsync();
    if (activeFaq === question) { setActiveFaq(null); return; }
    trackFeature('academy.faq');
    setActiveFaq(question);
    if (faqAnswers[question]) return; // already cached
    // Seasonal entries carry a checked English answer: show it at once in English,
    // or pass it as context so other languages translate facts instead of recalling them.
    const written = seasonalAnswer(question, primarySport);
    if (written && language === 'en') { setFaqAnswers(prev => ({ ...prev, [question]: written })); return; }
    setFaqLoading(true);
    try {
      const a = await askQuestion(question, primarySport, level, written ?? '', language);
      setFaqAnswers(prev => ({ ...prev, [question]: a }));
    } catch {
      setFaqAnswers(prev => ({ ...prev, [question]: S.answerError }));
    } finally {
      setFaqLoading(false);
    }
  };

  // Sport-general ask — no play context, same path as the Live tab's off-season ask.
  const handleAsk = async () => {
    const q = askText.trim();
    if (!q || asking) return;
    trackFeature('academy.ask');
    Keyboard.dismiss();
    setAskText('');
    setAskedQ(q);
    setAnswer(null);
    setAsking(true);
    try {
      const a = await askQuestion(q, primarySport, level, '', language);
      setAnswer(a);
    } catch {
      setAnswer(S.answerError);
    } finally {
      setAsking(false);
    }
  };

  // (Rank-card bar animation now lives in the shared <RankCard /> component — Gate 5A extraction.)

  const faqs = faqsFor(primarySport);

  // Games available for the current category (filters by each game's supportedSports).
  const visibleGames = gamesForSportKeys(category.sportKeys);

  // --- Full-screen game view (swaps the home; back returns here) ---
  // Android back inside a game returns to the Academy home page (only while this tab is on screen),
  // the same rule the Live tab's Game view and Coach's Corner use. Without it, back left the tab.
  const isFocused = useIsFocused();
  useEffect(() => {
    if (!activeGameId || !isFocused) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setActiveGameId(null);
      // The same rating rule as the on-screen back button.
      askForReviewIfHappy(() => navigation.isFocused() && activeGameRef.current === null);
      return true;
    });
    return () => sub.remove();
  }, [activeGameId, isFocused]);

  const activeGame = activeGameId ? getAcademyGame(activeGameId) : undefined;
  if (activeGame) {
    return (
      <Animated.View key={activeGame.id} style={styles.root} entering={SlideInRight.duration(220)}>
        <GameHost game={activeGame} sportKeys={category.sportKeys} categoryEmoji={category.emoji} onBack={() => { setActiveGameId(null); askForReviewIfHappy(() => navigation.isFocused() && activeGameRef.current === null); }} />
      </Animated.View>
    );
  }


  return (
    <Animated.View style={styles.root} entering={FadeIn.duration(200)}>
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <StatusBar barStyle={theme.statusBar} />
        <SafeAreaView style={styles.safe} edges={['top']}>
          {/* Header: the one shared page header, with the day-streak chip on the right. */}
          <ScreenHeader
            section="Academy"
            tagline="Quizzes and facts to level up your game IQ."
            right={dailyStreak >= 1 ? (
              // Persisted day-over-day streak. Hidden at 0; shows from a 1-day streak.
              <View style={styles.dayStreakChip} accessible accessibilityLabel={`${dailyStreak} day streak`}>
                <View style={styles.dayStreakTop}>
                  <Ionicons name="flame" size={16} color={theme.accent} />
                  <T variant="head" tone="accent" tabular style={styles.dayStreakNum}>{dailyStreak}</T>
                </View>
                <T variant="eyebrow" tone="muted" style={styles.dayStreakLabel}>DAY STREAK</T>
              </View>
            ) : undefined}
          />

          {/* Category selector — Academy-only categories, independent of My Sports. */}
          <SportStrip
            items={ACADEMY_CATEGORIES.map(c => ({ key: c.key, emoji: c.emoji, label: c.label }))}
            selectedKey={category.key}
            onSelect={(key) => { const c = ACADEMY_CATEGORIES.find(x => x.key === key); if (c) handleCategoryChange(c); }}
          />

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={[styles.scrollContent, { paddingBottom: 48 + tabSpace }]}
            keyboardShouldPersistTaps="handled">

            {/* ── Identity: the full rank card (overall journey across the Academy) — shared component ── */}
            <View style={styles.section}>
              <RankCard kicker="YOUR ACADEMY RANK" />
            </View>

            {/* ── Featured: the first game for the category (registry-driven) ── */}
            {visibleGames.length > 0 && (
              <View style={styles.section}>
                <Card
                  hero
                  onPress={() => openGame(visibleGames[0].id)}
                  accessibilityLabel={`Featured: ${visibleGames[0].title}. ${visibleGames[0].blurb}`}
                  style={styles.heroCard}>
                  <T variant="eyebrow" tone="accent" style={styles.heroKicker}>Featured</T>
                  <View style={styles.heroRow}>
                    <GameIcon id={visibleGames[0].id} size={56} />
                    <View style={styles.heroTextCol}>
                      <T variant="title" numberOfLines={2}>{visibleGames[0].title}</T>
                      <T variant="small" tone="secondary" style={{ marginTop: 2 }}>{visibleGames[0].blurb}</T>
                    </View>
                    <View style={styles.heroPlay}>
                      <Ionicons name="play" size={18} color={theme.onAccent} style={{ marginLeft: 2 }} />
                    </View>
                  </View>
                </Card>
              </View>
            )}

            {/* ── Game library: a grid of tiles, rendered from the registry ── */}
            <View style={styles.section}>
              {/* Named for the SELECTED sport: every game tile looks identical across sports, so without
                  this the sport switch produced no visible change anywhere on the screen. */}
              <View style={styles.sectionHeadRow}>
                <MiniSportTile sport={category.sportKeys[0]} size={28} />
                <T variant="head" accessibilityRole="header" numberOfLines={1} style={{ flexShrink: 1 }}>{category.label} games</T>
              </View>
              <View style={styles.gameGrid}>
                {visibleGames.map(g => (
                  <Card
                    key={g.id}
                    padding={14}
                    onPress={() => openGame(g.id)}
                    accessibilityLabel={g.title}
                    accessibilityHint={g.blurb}
                    style={styles.gameTile}>
                    <GameIcon id={g.id} size={40} />
                    <T variant="body" weight="bold" numberOfLines={2} style={styles.gameTileTitle}>{g.title}</T>
                  </Card>
                ))}
              </View>
            </View>

            {/* ── Did You Know (below the grid, home content) ── */}
            <View style={styles.section}>
              <DidYouKnow sportKeys={category.sportKeys} />
            </View>

            {/* ── Common Questions, always open here (Academy is always learn mode) ── */}
            <View style={styles.section}>
              <Card padding={0}>
                <T variant="title" accessibilityRole="header" style={styles.faqHeading}>{faqs.label[language]}</T>
                {(faqExpanded ? faqs.questions : faqs.questions.slice(0, 4)).map(q => {
                  const text = q[language] || q.en;
                  const open = activeFaq === text;
                  return (
                    <View key={q.en} style={styles.faqItem}>
                      <TouchableOpacity
                        style={styles.faqRow}
                        onPress={() => toggleFaq(text)}
                        activeOpacity={0.7}
                        accessibilityRole="button"
                        accessibilityLabel={text}
                        accessibilityState={{ expanded: open }}>
                        <T variant="body" weight="semi" style={[styles.faqQ, open && { color: theme.textPrimary }]}>{text}</T>
                        <Ionicons name={open ? 'remove' : 'add'} size={20} color={theme.accentText} />
                      </TouchableOpacity>
                      {open && (
                        <View style={styles.faqAnswerBox}>
                          {faqAnswers[text]
                            ? <T variant="body">{faqAnswers[text]}</T>
                            : <T variant="small" tone="muted">{S.thinking}</T>}
                        </View>
                      )}
                    </View>
                  );
                })}
                {faqs.questions.length > 4 && (
                  <TouchableOpacity
                    onPress={() => setFaqExpanded(v => !v)}
                    style={styles.faqMoreBtn}
                    accessibilityRole="button">
                    <T variant="small" tone="accent" style={{ fontFamily: FONT.textBold }}>
                      {faqExpanded ? S.showLess : `${S.showMore} (${faqs.questions.length - 4})`}
                    </T>
                  </TouchableOpacity>
                )}
              </Card>
            </View>

            {/* ── Ask anything: sport-general, no play context ── */}
            <View style={styles.section}>
              <T variant="head" accessibilityRole="header" style={styles.askTitle}>{askTitle}</T>
              <View style={styles.askRow}>
                <TextInput
                  style={styles.askInput}
                  value={askText}
                  onChangeText={setAskText}
                  placeholder={S.askLearnPlaceholder.replace('{sport}', sportName)}
                  placeholderTextColor={theme.placeholderText}
                  returnKeyType="send"
                  onSubmitEditing={handleAsk}
                  editable={!asking}
                  blurOnSubmit
                  accessibilityLabel={askTitle}
                />
                <TouchableOpacity
                  style={[styles.askSend, (!askText.trim() || asking) && styles.askSendDisabled]}
                  onPress={handleAsk}
                  disabled={!askText.trim() || asking}
                  accessibilityRole="button"
                  accessibilityLabel={askTitle}
                  accessibilityState={{ disabled: !askText.trim() || asking }}>
                  <Ionicons name="arrow-up" size={20} color={(!askText.trim() || asking) ? theme.textMuted : theme.onAccent} />
                </TouchableOpacity>
              </View>
              {asking && (
                <View style={styles.thinkingRow}>
                  <T variant="small" tone="muted">{S.thinking}</T>
                </View>
              )}
              {answer && (
                <Card style={styles.answerCard}>
                  <CoachNote lead={askedQ ?? askTitle}>{answer}</CoachNote>
                </Card>
              )}
            </View>
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Animated.View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  root: { flex: 1, backgroundColor: t.background },
  safe: { flex: 1, backgroundColor: t.background },
  // Day-over-day streak chip (header, right side).
  dayStreakChip: {
    alignItems: 'center', backgroundColor: t.surface, borderWidth: 1, borderColor: t.border,
    borderRadius: RADIUS.chip, paddingHorizontal: 12, paddingVertical: 6,
  },
  dayStreakTop: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  dayStreakNum: { fontSize: 22, lineHeight: 24 },
  dayStreakLabel: { fontSize: 9, lineHeight: 11, letterSpacing: 0.8, marginTop: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: SPACE.gutter, paddingTop: 10, paddingBottom: 48 },
  section: { marginBottom: SPACE.block },
  sectionHeadRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  // Featured game: the one hero card on the page.
  heroCard: { borderColor: t.accent },
  heroKicker: { marginBottom: 10 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroTextCol: { flex: 1 },
  heroPlay: { width: 40, height: 40, borderRadius: 20, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' },
  // Game library grid: two tiles per row.
  gameGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gameTile: { width: '47%', flexGrow: 1, minHeight: 104, justifyContent: 'space-between', gap: 10 },
  gameTileTitle: { fontSize: 15, lineHeight: 19 },
  // Common Questions
  faqHeading: { fontSize: 19, lineHeight: 24, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 },
  faqItem: { borderTopWidth: 1, borderTopColor: t.border },
  faqRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, gap: 10 },
  faqQ: { color: t.textSecondary, flex: 1, fontSize: 14.5, lineHeight: 20 },
  faqAnswerBox: { paddingHorizontal: 16, paddingBottom: 16, paddingTop: 2 },
  faqMoreBtn: { paddingVertical: 13, alignItems: 'center', borderTopWidth: 1, borderTopColor: t.border },
  // Ask box
  askTitle: { marginBottom: 12 },
  askRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  askInput: {
    flex: 1, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, borderRadius: RADIUS.pill,
    paddingHorizontal: 18, paddingVertical: 12, color: t.textPrimary, fontSize: 15, fontFamily: FONT.text,
  },
  askSend: { width: 46, height: 46, borderRadius: 23, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' },
  askSendDisabled: { backgroundColor: t.surfaceAlt, borderWidth: 1, borderColor: t.border },
  thinkingRow: { marginTop: 16, alignItems: 'center' },
  answerCard: { marginTop: 16 },
});
