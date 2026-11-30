import { useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SplashScreen from 'expo-splash-screen';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useImmersive } from './lib/immersive';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  useFonts,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
// 2.0 fonts, one file per weight, so the bundle carries only the weights the design uses (the
// package roots would pull in every weight and italic). Big Shoulders Display 0.2.x has no
// per-weight folders, so its two files are required directly.
import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium';
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const BigShouldersDisplay_800ExtraBold = require('@expo-google-fonts/big-shoulders-display/BigShouldersDisplay_800ExtraBold.ttf');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const BigShouldersDisplay_900Black = require('@expo-google-fonts/big-shoulders-display/BigShouldersDisplay_900Black.ttf');

import { Sport } from './lib/api';
import { registerForPushNotificationsAsync, setupNotificationHandler } from './lib/notifications';
import { resyncGameAlerts } from './lib/gameAlerts';
import { resyncTeamAlerts } from './lib/teamAlerts';
import { useTheme } from './lib/theme';
import { useAppState } from './lib/appState';
import { SPORTS } from './lib/sports';

import Onboarding from './components/Onboarding';
import ScrumIntro from './components/ScrumIntro';
import MorphCinematic from './components/MorphCinematic';
import LiveScreen from './screens/LiveScreen';
import AcademyScreen from './screens/AcademyScreen';
import CoachesCornerScreen from './screens/CoachesCornerScreen';
import SettingsTab from './screens/SettingsTab';
import { initReviewPrompt } from './lib/reviewPrompt';
import { trackFeature } from './lib/usage';
import GlassTabBar from './components/ui2/GlassTabBar';

// Prevent the native splash from hiding automatically
SplashScreen.preventAutoHideAsync();

// Configure how notifications present (incl. while foregrounded) — once, on load.
setupNotificationHandler();

const Tab = createBottomTabNavigator();

const TAB_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Live: 'radio',
  Academy: 'school',
  "Coach's Corner": 'clipboard',
  Settings: 'settings',
  Preview: 'flask',
};

export default function App() {
  const immersive = useImmersive();   // hides the tab bar while a landscape piece is open
  const [fontsLoaded] = useFonts({
    SpaceGrotesk_700Bold,     // "SportsWise" wordmark (cinematic — applied separately)
    SpaceGrotesk_600SemiBold, // main header
    SpaceGrotesk_500Medium,   // "Watch and ask why." tagline (applied separately)
    // 2.0 type (docs/DESIGN-2.0.md). Used through components/ui2/T, never set by hand.
    BigShouldersDisplay_800ExtraBold, // display: titles, section heads, stat values
    BigShouldersDisplay_900Black,     // display: scores
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
    Figtree_700Bold,
  });

  // Shared persisted state now lives in AppStateProvider. App only reads what the
  // launch gate / onboarding needs and drives the cinematic + notification plumbing.
  const { language, setLevel, notificationsEnabled, hydrated } = useAppState();

  // (An earlier "orientation-change input-frame fix" toggled StatusBar.setHidden here
  // on every dimension change. It never worked: React Native refuses setHidden under
  // edge-to-edge — logcat shows "Ignored status bar change" — and the dead-touch bug it
  // targeted is actually a rotation-timing race, now fixed at the source in GameHost by
  // deferring the orientation lock. See scheduleLock() there.)

  // --- Gate state (launch-only, not shared) ---
  const [isAnimationComplete, setAnimationComplete] = useState(false);
  const [seenCinematic, setSeenCinematic] = useState(false);
  const [scrumIntroSeen, setScrumIntroSeen] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState<boolean | null>(null);
  const [, setExpoPushToken] = useState('');
  // The sport the Live tab opens on: the one chosen in onboarding ("user_sport"), on this first
  // session and every later open. The Live tab itself falls back to the first visible sport when
  // that one is hidden in My Sports. No saved sport (older installs): MLB, as before.
  const [initialSport, setInitialSport] = useState<Sport>('mlb');

  const { theme } = useTheme();

  const notificationListener = useRef<import('expo-notifications').Subscription | null>(null);
  const responseListener = useRef<import('expo-notifications').Subscription | null>(null);

  // Base orientation: portrait everywhere. app.json is now "default" (so field-game screens can opt
  // into LANDSCAPE via GameHost); this root lock keeps every OTHER screen portrait, unchanged.
  useEffect(() => { ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {}); }, []);

  // --- Gate keys (onboarding + cinematic). Shared state is loaded by the provider. ---
  useEffect(() => {
    async function initGate() {
      try {
        const [onboarding, seenCine, scrumSeen, savedSport] = await Promise.all([
          AsyncStorage.getItem('onboarding_complete'),
          AsyncStorage.getItem('seen_cinematic'),
          AsyncStorage.getItem('scrum_intro_seen'),
          AsyncStorage.getItem('user_sport'),
        ]);
        // Set before the gate opens, so the Live tab mounts with it (it reads initialSport once).
        const known = SPORTS.find(s => s.key === savedSport);
        if (known) setInitialSport(known.key);
        if (seenCine === 'true') setSeenCinematic(true);
        setScrumIntroSeen(scrumSeen === 'true');
        // Brief defer so the splash stays up until the first real frame is ready.
        setTimeout(() => setOnboardingComplete(onboarding === 'true'), 50);
      } catch (e) {
        console.warn('Gate init error:', e);
        setOnboardingComplete(false); // Still unblock the app if something fails
      }
    }
    initGate();
    initReviewPrompt();
  }, []);

  // Hide the native splash only once state AND fonts are ready, so the first
  // real content paints with Space Grotesk already loaded — no font-swap flash.
  useEffect(() => {
    if (hydrated && fontsLoaded && onboardingComplete !== null) {
      SplashScreen.hideAsync();
    }
  }, [hydrated, fontsLoaded, onboardingComplete]);

  useEffect(() => {
    // Skip in Expo Go — not supported since SDK 53
    if (Constants.appOwnership === 'expo') return;

    if (onboardingComplete && notificationsEnabled) {
      registerForPushNotificationsAsync().then(token => setExpoPushToken(token || ''));
    }

    // Re-arm starred-game kickoff alerts. Stars are persisted, but the OS's pending-notification
    // list is not guaranteed to survive a reinstall or a restore from backup — rescheduling by
    // stable identifier is idempotent, so this repairs that without ever double-notifying. Also
    // prunes games that have already started. Independent of `notificationsEnabled`, which governs
    // the daily quiz nudge; a game alert is something the user asked for one game at a time.
    resyncGameAlerts();
    // Followed teams must be RE-materialized, not just repaired: their fixtures roll forward, so
    // without this a team follow would stop notifying once its first few games had been played.
    resyncTeamAlerts();

    import('expo-notifications').then(Notifications => {
      notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
        console.log('Notification Received:', notification);
      });

      responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
        // gameId deep-link handling lives in the Live tab now; just log here.
        const gameId = response.notification.request.content.data?.gameId as string | undefined;
        if (gameId) { console.log('Notification tapped for game:', gameId); }
      });
    });

    return () => {
      if (notificationListener.current) notificationListener.current.remove();
      if (responseListener.current) responseListener.current.remove();
    };
  }, [onboardingComplete, notificationsEnabled]);

  // --- Conditional Returns (The Gatekeepers) ---
  if (!hydrated || !fontsLoaded || onboardingComplete === null) return null;

  if (!isAnimationComplete) {
    return (
      <MorphCinematic
        quick={seenCinematic}
        onComplete={() => {
          setAnimationComplete(true);
          AsyncStorage.setItem('seen_cinematic', 'true');
        }}
      />
    );
  }

  if (!scrumIntroSeen) {
    return (
      <ScrumIntro
        onComplete={() => {
          setScrumIntroSeen(true);
          AsyncStorage.setItem('scrum_intro_seen', 'true');
        }}
      />
    );
  }

  if (!onboardingComplete) {
    return <Onboarding language={language} onComplete={(l, s) => { trackFeature('onboarding.complete'); setLevel(l); setInitialSport(s); setOnboardingComplete(true); }} />;
  }

  // Match the navigation container's background to our theme so tab switches and
  // the initial paint never flash white.
  const navTheme = {
    ...(theme.statusBar === 'light-content' ? DarkTheme : DefaultTheme),
    colors: {
      ...(theme.statusBar === 'light-content' ? DarkTheme : DefaultTheme).colors,
      background: theme.background,
      card: theme.surface,
      border: theme.border,
      primary: theme.accent,
      text: theme.textPrimary,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        // 2.0 floating glass bar (components/ui2/GlassTabBar). It reads the immersive store itself
        // and renders nothing while a landscape piece is open. That store is an INPUT to the bar,
        // NOT a per-screen setOptions override, so no navigator re-render can reinstate the bar
        // underneath an open landscape piece. See lib/immersive.ts.
        tabBar={props => <GlassTabBar {...props} />}
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name={TAB_ICONS[route.name] ?? 'ellipse'} size={size} color={color} />
          ),
          tabBarActiveTintColor: theme.accent,
          tabBarInactiveTintColor: theme.textMuted,
          // Kept for the stock bar's code paths (initial height measure); the glass bar ignores it.
          tabBarStyle: immersive ? { display: 'none' as const } : undefined,
        })}>
        <Tab.Screen name="Live" options={{ tabBarLabel: 'Live' }}>
          {({ navigation }) => (
            <LiveScreen initialSport={initialSport} navigation={navigation} />
          )}
        </Tab.Screen>
        <Tab.Screen
          name="Coach's Corner"
          component={CoachesCornerScreen}
          // The glass bar wraps this label onto two lines when the pill is too narrow for one.
          options={{ tabBarLabel: "Coach's Corner" }}
        />
        <Tab.Screen name="Academy" component={AcademyScreen} options={{ tabBarLabel: 'Academy' }} />
        <Tab.Screen name="Settings" component={SettingsTab} options={{ tabBarLabel: 'Settings' }} />
        {/* DEV ONLY: the 2.0 Game parts preview (phase 2a). The tab exists only when __DEV__ is true,
            so a store build never has it; the screen is required inside this branch so a production
            bundle can drop it as dead code. */}
        {__DEV__ && (
          <Tab.Screen
            name="Preview"
            // eslint-disable-next-line @typescript-eslint/no-require-imports
            getComponent={() => require('./screens/Live2Preview').default}
            options={{ tabBarLabel: 'Preview' }}
          />
        )}
      </Tab.Navigator>
    </NavigationContainer>
  );
}
