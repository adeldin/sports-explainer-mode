import { useState } from 'react';
import { View, Image, TouchableOpacity, StatusBar, ScrollView, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../lib/theme';
import { Language, Level, Sport } from '../lib/api';
import { UI_STRINGS } from '../lib/strings';
import { SPORTS, SPORT_FULL_NAME } from '../lib/sports';
import { T, Card, Cta, Pill, LevelPills, LevelGuide, SportTile, SPACE, RADIUS } from './ui2';

// First-run setup in the 2.0 look: welcome, then the level (step 1), then the sport (step 2).
// Same steps, same stored keys and the same onComplete as 1.12.0. The chosen sport is saved as
// "user_sport", which App.tsx now reads to open the Live tab on it.

interface Props {
  language: Language;
  onComplete: (level: Level, sport: Sport) => void;
}

// Welcome feature rows: Ionicons, drawn the way the tab bar draws non-sport icons (no emoji).
const FEATURE_ICONS: (keyof typeof Ionicons.glyphMap)[] = ['radio', 'bulb', 'options'];

export default function Onboarding({ language, onComplete }: Props) {
  const [screen, setScreen] = useState<0 | 1 | 2>(0);
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const [selectedSport, setSelectedSport] = useState<Sport | null>(null);
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const tileWidth = (width - SPACE.gutter * 2 - 12) / 2;
  const S = UI_STRINGS[language];

  async function handleComplete() {
    if (!selectedLevel || !selectedSport) return;
    await AsyncStorage.setItem('onboarding_complete', 'true');
    await AsyncStorage.setItem('user_level', selectedLevel);
    await AsyncStorage.setItem('user_sport', selectedSport);
    onComplete(selectedLevel, selectedSport);
  }

  const container = { flex: 1, paddingHorizontal: SPACE.gutter, paddingTop: 20, paddingBottom: 16, justifyContent: 'space-between' as const };

  // A quiet text link (Back), with an enlarged tap area.
  const backLink = (onPress: () => void) => (
    <TouchableOpacity
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 12 }}
      hitSlop={{ top: 6, bottom: 6, left: 20, right: 20 }}
      onPress={() => { Haptics.selectionAsync(); onPress(); }}
      accessibilityRole="button"
      accessibilityLabel={S.back}>
      <Ionicons name="chevron-back" size={16} color={theme.textMuted} />
      <T variant="body" tone="muted">{S.back}</T>
    </TouchableOpacity>
  );

  const stepHeader = (step: string, title: string, sub: string) => (
    <View style={{ marginBottom: 8 }}>
      <T variant="eyebrow" tone="accent" style={{ marginBottom: 8 }}>{step}</T>
      <T variant="display" accessibilityRole="header" style={{ fontSize: 38, lineHeight: 38, marginBottom: 8 }}>{title}</T>
      <T variant="body" tone="secondary">{sub}</T>
    </View>
  );

  // ─── Screen 0: Welcome ───────────────────────────────────────────
  if (screen === 0) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
        <StatusBar barStyle={theme.statusBar} />
        <View style={container}>
          {/* Hero + features as one vertically-centred block; the button stays pinned at the bottom. */}
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <View style={{ alignItems: 'center' }}>
              {/* Brand lockup (mark + wordmark), kept as the logo picture: a light and a dark version
                  so "Sports" stays legible on both backgrounds. Explicit width + height (no
                  aspectRatio): on the New Arch, width + aspectRatio without a height can fall back
                  to the source's intrinsic 1440px width and overflow. */}
              <Image
                source={theme.mode === 'dark'
                  ? require('../assets/logo-lockup-dark.png')
                  : require('../assets/logo-lockup-light.png')}
                style={{ width: 220, height: 44, alignSelf: 'center', marginBottom: 16 }}
                resizeMode="contain"
                accessibilityRole="image"
                accessibilityLabel="SportsWise"
              />
              {/* The tagline pill: a drawn bolt (Ionicons) in place of the old lightning emoji. */}
              <Pill
                label="WATCH AND ASK WHY."
                tone="marker"
                leading={<Ionicons name="flash" size={13} color={theme.markerText} />}
                style={{ alignSelf: 'center', marginBottom: 20 }}
              />
              <T variant="body" tone="secondary" style={{ textAlign: 'center', fontSize: 16, lineHeight: 25 }}>{S.heroSub}</T>
            </View>

            <Card style={{ marginTop: 28, gap: 14 }}>
              {[S.feat1, S.feat2, S.feat3].map((text, i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                  <View
                    style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: theme.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
                    importantForAccessibility="no-hide-descendants"
                    accessibilityElementsHidden>
                    <Ionicons name={FEATURE_ICONS[i]} size={19} color={theme.accentText} />
                  </View>
                  <T variant="body" tone="secondary" style={{ flex: 1 }}>{text}</T>
                </View>
              ))}
            </Card>
          </View>

          <Cta label={S.getStarted} icon="arrow-forward" size="lg" onPress={() => setScreen(1)} style={{ marginTop: 16 }} />
        </View>
      </SafeAreaView>
    );
  }

  // ─── Screen 1: Pick Level ─────────────────────────────────────────
  if (screen === 1) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
        <StatusBar barStyle={theme.statusBar} />
        <View style={container}>
          {stepHeader(S.step1, S.lvlTitle, S.lvlSub)}

          {/* The same level control as Settings and the Today hero, with what each level means. */}
          <View style={{ flex: 1, justifyContent: 'center', gap: 12 }}>
            {/* Own wrapper: the pills row is a sideways scroller, which would otherwise stretch to
                fill this centred column. */}
            <View>
              <LevelPills value={selectedLevel} onChange={setSelectedLevel} language={language} />
            </View>
            <LevelGuide value={selectedLevel} language={language} onChange={setSelectedLevel} />
          </View>

          <Cta
            label={S.next}
            icon="arrow-forward"
            size="lg"
            disabled={!selectedLevel}
            onPress={() => { if (selectedLevel) setScreen(2); }}
            style={{ marginTop: 16 }}
          />
          {/* 2.0: step 1 can go back to the welcome screen (it had no way back). */}
          {backLink(() => setScreen(0))}
        </View>
      </SafeAreaView>
    );
  }

  // ─── Screen 2: Pick Sport ─────────────────────────────────────────
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <StatusBar barStyle={theme.statusBar} />
      <View style={container}>
        {stepHeader(S.step2, S.sportTitle, S.sportSub)}

        <ScrollView
          style={{ flex: 1, marginVertical: 4 }}
          contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingVertical: 8, paddingBottom: 16 }}
          showsVerticalScrollIndicator={true}>
          {SPORTS.map(s => {
            const on = selectedSport === s.key;
            const full = S[SPORT_FULL_NAME[s.key]] as string;
            return (
              <TouchableOpacity
                key={s.key}
                activeOpacity={0.8}
                onPress={() => { Haptics.selectionAsync(); setSelectedSport(s.key); }}
                accessibilityRole="button"
                accessibilityLabel={`${s.label}, ${full}`}
                accessibilityState={{ selected: on }}
                style={{
                  width: tileWidth, alignItems: 'center', paddingVertical: 14, paddingHorizontal: 10,
                  borderRadius: RADIUS.card, backgroundColor: on ? theme.surfaceActive : theme.surface,
                  borderWidth: 1, borderColor: on ? theme.accent : theme.border,
                }}>
                <SportTile sport={s.key} emoji={s.emoji} size={56} selected={on} />
                <T variant="head" tone={on ? 'accent' : 'primary'} style={{ marginTop: 8, fontSize: 22, lineHeight: 24 }} numberOfLines={1}>
                  {s.label}
                </T>
                <T variant="small" tone="muted" style={{ marginTop: 2, textAlign: 'center' }} numberOfLines={2}>{full}</T>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <Cta
          label={S.letsGo}
          icon="arrow-forward"
          size="lg"
          disabled={!selectedLevel || !selectedSport}
          onPress={handleComplete}
          style={{ marginTop: 16 }}
        />
        {backLink(() => setScreen(1))}
      </View>
    </SafeAreaView>
  );
}
