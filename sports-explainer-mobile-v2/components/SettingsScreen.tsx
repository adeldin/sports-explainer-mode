import { View, ScrollView, Linking, Share, Platform, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as StoreReview from 'expo-store-review';
import { scheduleQuizReminder, cancelQuizReminder } from '../lib/notifications';
import { Language } from '../lib/api';
import { useTheme, ThemeMode } from '../lib/theme';
import { useAppState } from '../lib/appState';
import { RC_CONFIGURED, useEntitlement, presentPaywall } from '../lib/entitlement';
import { UI_STRINGS } from '../lib/strings';
import { trackFeature } from '../lib/usage';
import { APP_STORE_ID, openStorePage, useUpdateStatus } from '../lib/appUpdate';
import { tvServiceFor } from '../lib/watchApps';
import { useTvService } from '../lib/tvService';
import TvServiceSheet from './TvServiceSheet';
import { useState } from 'react';
import Constants from 'expo-constants';
import {
  T, Pill, Segments, LevelPills, LevelGuide, ScreenHeader, ListGroup, ListRow, SwitchRow,
  useTabBarSpace, SPACE,
} from './ui2';

const FEEDBACK_EMAIL = 'feedback@sportswise.app';
const PRIVACY_URL = 'https://explainer-privacy.sportswise.app';
// 2.0: the long dash after "SportsWise" became a colon (no long dashes in any copy).
const SHARE_MESSAGE =
  'Check out SportsWise: it explains sports in real time at your level. Watch and ask why. Download: https://sports-explainer-mode.vercel.app';

// Shared state comes from AppStateProvider; the only prop is the navigation hook
// to push the My Sports editor (the stack owns that route).
interface Props {
  onOpenMySports: () => void;
}

const THEMES: ThemeMode[] = ['system', 'dark', 'light'];

// Visible launch languages (en/es). The other 8 translations remain in lib/strings.ts
// but are hidden for now. Keep in sync with LAUNCH_LANGUAGES in lib/appState.tsx.
const LANGUAGES: { key: Language; label: string }[] = [
  { key: 'en', label: 'English' },
  { key: 'es', label: 'Español' },
];

// A section head: eyebrow text above a block, with the 2.0 block gap above it.
function Section({ label, first, children }: { label: string; first?: boolean; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: first ? 0 : SPACE.block + 8 }}>
      <T variant="eyebrow" tone="muted" accessibilityRole="header" style={{ marginBottom: 10, marginLeft: 4 }}>{label}</T>
      {children}
    </View>
  );
}

export default function SettingsScreen({ onOpenMySports }: Props) {
  const {
    level, language, autoRefresh, notificationsEnabled,
    setLevel, setLanguage, setAutoRefresh, setNotificationsEnabled,
  } = useAppState();
  const { mode, theme, setMode } = useTheme();
  const tabSpace = useTabBarSpace(); // room for the floating 2.0 tab bar
  const { isPro, isTrial, restorePurchases } = useEntitlement();
  const { latest: newerVersion } = useUpdateStatus();
  const S = UI_STRINGS[language];
  const tvServiceKey = useTvService();
  const [pickingTv, setPickingTv] = useState(false);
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
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }} edges={['top']}>
      <StatusBar barStyle={theme.statusBar} />
      <ScreenHeader section={S.settings} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: SPACE.gutter, paddingTop: 4, paddingBottom: 24 + tabSpace }}>
        {/* "Update available": shown whenever this install is behind the store, with no limits,
            so someone who closed the Live banner can still find it. */}
        {newerVersion && (
          <ListGroup style={{ marginBottom: SPACE.block + 8, borderColor: theme.accent }}>
            <ListRow
              icon="arrow-up-circle"
              label={S.updateRow.replace('{v}', newerVersion)}
              onPress={() => { trackFeature('settings.update'); openStorePage(); }}
              accessibilityLabel={`${S.updateRow.replace('{v}', newerVersion)}. ${Platform.OS === 'ios' ? S.updateA11yIos : S.updateA11yAndroid}`}
            />
          </ListGroup>
        )}

        {/* SportsWise Pro: Go Pro presents the RevenueCat drop-in paywall; Restore is
            store-required. Shown only when this platform's RevenueCat key exists
            (RC_CONFIGURED): visible purchase UI that does nothing is a store-review
            rejection on both platforms. Android turns on by filling in
            extra.revenueCatAndroidKey in app.json, no UI change needed here.
            The Pro rows stay English only, as in 1.12.0. */}
        {RC_CONFIGURED && (
          <Section label="SportsWise Pro" first>
            <ListGroup>
              {isPro ? (
                <ListRow icon="sparkles" label={isTrial ? 'Pro, free trial active' : 'Pro active'} />
              ) : (
                <ListRow icon="sparkles" label="Go Pro" detail="Unlimited explanations and questions" onPress={presentPaywall} />
              )}
              <ListRow
                icon="refresh"
                label="Restore Purchases"
                onPress={() => { trackFeature('settings.restore'); restorePurchases(); }}
              />
            </ListGroup>
          </Section>
        )}

        <Section label={S.mySports} first={!RC_CONFIGURED}>
          <ListGroup>
            <ListRow icon="grid" label={S.customizeSports} onPress={onOpenMySports} />
            {/* The live TV service the watch buttons open (YouTube TV and the like). */}
            <ListRow icon="tv" label={S.tvService} detail={tvServiceFor(tvServiceKey)?.name ?? S.tvServiceOwn} onPress={() => setPickingTv(true)} />
          </ListGroup>
          <TvServiceSheet visible={pickingTv} onClose={() => setPickingTv(false)} language={language} />
        </Section>

        {/* The level: the shared pills (same control as the Today hero), with what each level
            means underneath. Tapping a pill changes the level at once. */}
        <Section label={S.secExpertise}>
          <LevelPills value={level} onChange={setLevel} language={language} />
          <LevelGuide value={level} language={language} onChange={setLevel} style={{ marginTop: 10 }} />
        </Section>

        <Section label={S.secAppearance}>
          <Segments
            options={THEMES.map(th => ({ key: th, label: THEME_LABEL[th] }))}
            value={mode}
            onChange={setMode}
            accessibilityLabel={S.secAppearance}
          />
        </Section>

        <Section label={S.secLanguage}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {LANGUAGES.map(l => (
              <Pill
                key={l.key}
                label={l.label}
                active={language === l.key}
                onPress={() => setLanguage(l.key)}
                style={{ paddingHorizontal: 18, paddingVertical: 10 }}
              />
            ))}
          </View>
        </Section>

        <Section label={S.secPreferences}>
          <ListGroup>
            <SwitchRow
              icon="refresh-circle"
              label={S.autoRefresh}
              detail={S.autoRefreshDesc}
              value={autoRefresh}
              onValueChange={setAutoRefresh}
            />
            {/* The daily 7 pm quiz reminder (the stored key is still "notifications_enabled";
                game and team alerts do not depend on it). */}
            <SwitchRow
              icon="notifications"
              label={S.gameAlerts}
              detail={S.gameAlertsDesc}
              value={notificationsEnabled}
              onValueChange={(val) => {
                setNotificationsEnabled(val);
                // Off: cancel the daily reminder. On: (re)schedule (no-ops until
                // permission is granted; a quiz will also reschedule it).
                if (val) { trackFeature('settings.reminders-on'); scheduleQuizReminder(); } else cancelQuizReminder();
              }}
            />
          </ListGroup>
        </Section>

        <Section label={S.secApp}>
          <ListGroup>
            <ListRow icon="star" label={S.rateApp} onPress={handleRate} />
            <ListRow
              icon="share-outline"
              label={S.shareApp}
              onPress={() => { trackFeature('settings.share-app'); Share.share({ message: SHARE_MESSAGE }).catch(() => {}); }}
            />
            <ListRow
              icon="mail"
              label={S.sendFeedback}
              onPress={() => { trackFeature('settings.feedback-email'); Linking.openURL(`mailto:${FEEDBACK_EMAIL}`).catch(() => {}); }}
            />
            <ListRow icon="lock-closed" label={S.privacyPolicy} onPress={() => Linking.openURL(PRIVACY_URL).catch(() => {})} />
          </ListGroup>
        </Section>

        <View style={{ marginTop: 36, alignItems: 'center', gap: 4 }}>
          {/* The installed version, read from the build. This line said a fixed "v1.4" from July 2026 on,
              whatever was installed, and made an up-to-date phone look five months old. */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="information-circle-outline" size={14} color={theme.textMuted} />
            <T variant="small" tone="muted">SportsWise v{Constants.expoConfig?.version ?? ''}</T>
          </View>
          <T variant="small" tone="muted">{S.poweredBy}</T>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
