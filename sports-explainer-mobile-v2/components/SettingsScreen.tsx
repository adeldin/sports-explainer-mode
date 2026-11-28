import { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Switch, ScrollView, Linking, Share, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as StoreReview from 'expo-store-review';
import { scheduleQuizReminder, cancelQuizReminder } from '../lib/notifications';
import { Level, Language } from '../lib/api';
import { useTheme, Theme, ThemeMode } from '../lib/theme';
import { useTabBarSpace } from './ui2/GlassTabBar';
import { useAppState } from '../lib/appState';
import { RC_CONFIGURED, useEntitlement, presentPaywall } from '../lib/entitlement';
import { UI_STRINGS } from '../lib/strings';
import { trackFeature } from '../lib/usage';
import { APP_STORE_ID, openStorePage, useUpdateStatus } from '../lib/appUpdate';
import Constants from 'expo-constants';

const FEEDBACK_EMAIL = 'feedback@sportswise.app';
const PRIVACY_URL = 'https://explainer-privacy.sportswise.app';
const SHARE_MESSAGE =
  'Check out SportsWise — it explains sports in real time at your level. Watch and ask why. Download: https://sports-explainer-mode.vercel.app';

// Shared state comes from AppStateProvider; the only prop is the navigation hook
// to push the My Sports editor (the stack owns that route).
interface Props {
  onOpenMySports: () => void;
}

const LEVELS: { key: Level; emoji: string }[] = [
  { key: 'kid', emoji: '🧢' },
  { key: 'beginner', emoji: '👋' },
  { key: 'intermediate', emoji: '📺' },
  { key: 'expert', emoji: '🎙️' },
];

const THEMES: ThemeMode[] = ['system', 'dark', 'light'];

// Visible launch languages (en/es). The other 8 translations remain in lib/strings.ts
// but are hidden for now — keep in sync with LAUNCH_LANGUAGES in lib/appState.tsx.
const LANGUAGES: { key: Language; label: string }[] = [
  { key: 'en', label: 'English' },
  { key: 'es', label: 'Español' },
];

export default function SettingsScreen({ onOpenMySports }: Props) {
  const {
    level, language, autoRefresh, notificationsEnabled,
    setLevel, setLanguage, setAutoRefresh, setNotificationsEnabled,
  } = useAppState();
  const { mode, theme, setMode } = useTheme();
  const tabSpace = useTabBarSpace(); // room for the floating 2.0 tab bar
  const { isPro, isTrial, restorePurchases } = useEntitlement();
  const { latest: newerVersion } = useUpdateStatus();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];
  const LVL: Record<Level, { label: string; desc: string }> = {
    kid: { label: S.lvlKid, desc: S.lvlKidDesc },
    beginner: { label: S.lvlBeginner, desc: S.lvlBeginnerDesc },
    intermediate: { label: S.lvlInter, desc: S.lvlInterDesc },
    expert: { label: S.lvlExpert, desc: S.lvlExpertDesc },
  };
  const THEME_LABEL: Record<ThemeMode, string> = { system: S.tSystem, dark: S.tDark, light: S.tLight };

  // Rate: prefer the native in-app review sheet; fall back to the App Store
  // "write a review" deep link (modern apps.apple.com host).
  const handleRate = async () => {
    trackFeature('settings.rate');
    if (await StoreReview.isAvailableAsync()) {
      await StoreReview.requestReview();
      return;
    }
    Linking.openURL(`itms-apps://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`).catch(() => {});
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{S.settings}</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, { paddingBottom: 24 + tabSpace }]}>
          {/* "Update available": shown whenever this install is behind the store, with no limits,
              so someone who closed the Live banner can still find it. */}
          {newerVersion && (
            <TouchableOpacity
              style={[styles.linkRow, { marginBottom: 30 }]}
              onPress={() => { trackFeature('settings.update'); openStorePage(); }}
              accessibilityRole="button"
              accessibilityLabel={`${S.updateRow.replace('{v}', newerVersion)}. ${Platform.OS === 'ios' ? S.updateA11yIos : S.updateA11yAndroid}`}>
              <Text style={[styles.linkLabel, styles.linkLabelWrap]}>{S.updateRow.replace('{v}', newerVersion)}</Text>
              <Text style={styles.linkChevron}>›</Text>
            </TouchableOpacity>
          )}

          {/* SportsWise Pro — Go Pro presents the RevenueCat drop-in paywall; Restore is
              store-required. Shown only when this platform's RevenueCat key exists
              (RC_CONFIGURED): visible purchase UI that does nothing is a store-review
              rejection on both platforms. Android turns on by filling in
              extra.revenueCatAndroidKey in app.json — no UI change needed here. */}
          {RC_CONFIGURED && (
            <>
              <Text style={styles.sectionLabel}>SportsWise Pro</Text>
              {isPro ? (
                <View style={styles.linkRow}>
                  <Text style={styles.linkLabel}>{isTrial ? '✨ Pro — free trial active' : '✨ Pro active'}</Text>
                </View>
              ) : (
                <TouchableOpacity style={styles.linkRow} onPress={presentPaywall}>
                  <Text style={styles.linkLabel}>Go Pro — unlimited explanations & questions</Text>
                  <Text style={styles.linkChevron}>›</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity style={[styles.linkRow, { marginTop: 8 }]} onPress={() => { trackFeature('settings.restore'); restorePurchases(); }}>
                <Text style={styles.linkLabel}>Restore Purchases</Text>
                <Text style={styles.linkChevron}>›</Text>
              </TouchableOpacity>
            </>
          )}

          <Text style={[styles.sectionLabel, RC_CONFIGURED && { marginTop: 30 }]}>{S.mySports}</Text>
          <TouchableOpacity style={styles.linkRow} onPress={onOpenMySports}>
            <Text style={styles.linkLabel}>{S.customizeSports}</Text>
            <Text style={styles.linkChevron}>›</Text>
          </TouchableOpacity>

          <Text style={[styles.sectionLabel, { marginTop: 30 }]}>{S.secExpertise}</Text>
          {LEVELS.map(l => (
            <TouchableOpacity
              key={l.key}
              style={[styles.levelRow, level === l.key && styles.levelRowActive]}
              onPress={() => setLevel(l.key)}>
              <View style={styles.levelInfo}>
                <Text style={styles.levelLabel}>{l.emoji} {LVL[l.key].label}</Text>
                <Text style={styles.levelDesc}>{LVL[l.key].desc}</Text>
              </View>
              {level === l.key && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
          ))}

          <Text style={[styles.sectionLabel, { marginTop: 30 }]}>{S.secAppearance}</Text>
          <View style={styles.segment}>
            {THEMES.map(th => (
              <TouchableOpacity
                key={th}
                style={[styles.segmentItem, mode === th && styles.segmentItemActive]}
                onPress={() => setMode(th)}>
                <Text style={[styles.segmentText, mode === th && styles.segmentTextActive]}>{THEME_LABEL[th]}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 30 }]}>{S.secLanguage}</Text>
          <View style={styles.langWrap}>
            {LANGUAGES.map(l => (
              <TouchableOpacity
                key={l.key}
                style={[styles.langPill, language === l.key && styles.langPillActive]}
                onPress={() => setLanguage(l.key)}>
                <Text style={[styles.langText, language === l.key && styles.langTextActive]}>{l.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 30 }]}>{S.secPreferences}</Text>

          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleLabel}>{S.autoRefresh}</Text>
              <Text style={styles.toggleDesc}>{S.autoRefreshDesc}</Text>
            </View>
            <Switch
              style={styles.toggleSwitch}
              value={autoRefresh}
              onValueChange={setAutoRefresh}
              trackColor={{ false: theme.borderStrong, true: theme.accent }}
              thumbColor="#fff"
            />
          </View>

          <View style={[styles.toggleRow, { marginTop: 12 }]}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleLabel}>{S.gameAlerts}</Text>
              <Text style={styles.toggleDesc}>{S.gameAlertsDesc}</Text>
            </View>
            <Switch
              style={styles.toggleSwitch}
              value={notificationsEnabled}
              onValueChange={(val) => {
                setNotificationsEnabled(val);
                // Off → cancel the daily reminder. On → (re)schedule (no-ops until
                // permission is granted; a quiz will also reschedule it).
                if (val) { trackFeature('settings.reminders-on'); scheduleQuizReminder(); } else cancelQuizReminder();
              }}
              trackColor={{ false: theme.borderStrong, true: theme.accent }}
              thumbColor="#fff"
            />
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 30 }]}>{S.secApp}</Text>
          <TouchableOpacity style={styles.linkRow} onPress={handleRate}>
            <Text style={styles.linkLabel}>⭐ {S.rateApp}</Text>
            <Text style={styles.linkChevron}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.linkRow, { marginTop: 8 }]} onPress={() => { trackFeature('settings.share-app'); Share.share({ message: SHARE_MESSAGE }).catch(() => {}); }}>
            <Text style={styles.linkLabel}>↗ {S.shareApp}</Text>
            <Text style={styles.linkChevron}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.linkRow, { marginTop: 8 }]} onPress={() => { trackFeature('settings.feedback-email'); Linking.openURL(`mailto:${FEEDBACK_EMAIL}`).catch(() => {}); }}>
            <Text style={styles.linkLabel}>✉️ {S.sendFeedback}</Text>
            <Text style={styles.linkChevron}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.linkRow, { marginTop: 8 }]} onPress={() => Linking.openURL(PRIVACY_URL).catch(() => {})}>
            <Text style={styles.linkLabel}>🔒 {S.privacyPolicy}</Text>
            <Text style={styles.linkChevron}>›</Text>
          </TouchableOpacity>

          <View style={styles.versionBox}>
            {/* The installed version, read from the build. This line said a fixed "v1.4" from July 2026 on,
                whatever was installed, and made an up-to-date phone look five months old. */}
            <Text style={styles.versionText}>SportsWise v{Constants.expoConfig?.version ?? ''}</Text>
            <Text style={styles.versionText}>{S.poweredBy}</Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: t.background },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { color: t.textPrimary, fontSize: 28, fontWeight: '900' },
  scrollContent: { paddingBottom: 24 },
  sectionLabel: { color: t.textMuted, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 12 },
  levelRow: { padding: 16, borderRadius: 12, backgroundColor: t.surface, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: t.border },
  levelRowActive: { borderColor: t.accent, backgroundColor: t.surfaceActive },
  levelInfo: { flex: 1 },
  levelLabel: { color: t.textPrimary, fontSize: 15, fontWeight: '700' },
  levelDesc: { color: t.textSecondary, fontSize: 12, marginTop: 2 },
  checkmark: { color: t.accent, fontSize: 18, fontWeight: '900' },
  segment: { flexDirection: 'row', backgroundColor: t.surface, borderRadius: 12, borderWidth: 1, borderColor: t.border, padding: 4, gap: 4 },
  segmentItem: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center' },
  segmentItemActive: { backgroundColor: t.surfaceActive },
  segmentText: { color: t.textSecondary, fontSize: 14, fontWeight: '700' },
  segmentTextActive: { color: t.accentText },
  langWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  langPill: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border },
  langPillActive: { backgroundColor: t.surfaceActive, borderColor: t.accent },
  langText: { color: t.textSecondary, fontSize: 14, fontWeight: '600' },
  langTextActive: { color: t.accentText },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: t.surface, borderRadius: 12, borderWidth: 1, borderColor: t.border },
  // Label takes remaining width (wraps) so a long string can't push the Switch off-screen.
  toggleInfo: { flex: 1, paddingRight: 12 },
  toggleSwitch: { flexShrink: 0 },
  toggleLabel: { color: t.textPrimary, fontSize: 15, fontWeight: '700' },
  toggleDesc: { color: t.textSecondary, fontSize: 12, marginTop: 2 },
  linkRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: t.surface, borderRadius: 12, borderWidth: 1, borderColor: t.border },
  linkLabel: { color: t.textPrimary, fontSize: 15, fontWeight: '700' },
  // Long labels wrap instead of pushing the chevron off the row.
  linkLabelWrap: { flex: 1, paddingRight: 12 },
  linkChevron: { color: t.textMuted, fontSize: 20, fontWeight: '700' },
  versionBox: { marginTop: 40, alignItems: 'center', gap: 4 },
  versionText: { color: t.textMuted, fontSize: 12 },
});
