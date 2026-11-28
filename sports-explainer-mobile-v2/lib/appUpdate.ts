// "Update available" nudge: runtime side. The rules are the pure functions in lib/updateDecision.ts.
//
// On a fresh launch, and when the app comes back after 30+ minutes in the background, we ask
// /api/app-version for the newest version for this platform (4 second limit). Everything fails
// silent: no network, an error, a slow or garbled answer, or an installed version that is newer
// than the server value all mean "nothing to show". Nothing here can block the app.
//
// Banner state lives in AsyncStorage under 'update_nudge' (see NudgeRecord).
//
// Testing (development builds only): start Expo with EXPO_PUBLIC_UPDATE_TEST_LATEST=9.9.9 to
// pretend the server said 9.9.9. Release builds ignore it.
import { useSyncExternalStore } from 'react';
import { AppState, Linking, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { API_URL } from './api';
import {
  NudgeRecord, afterClose, afterShown, decideBanner, isBehind, latestFromResponse, loadNudgeRecord,
} from './updateDecision';

export const APP_STORE_ID = '6781028656'; // SportsWise App Store ID (App Store Connect)
export const ANDROID_PACKAGE = 'com.adeldin.sportswise';
const IOS_STORE_URL = `itms-apps://apps.apple.com/app/id${APP_STORE_ID}`;
const ANDROID_STORE_URL = `market://details?id=${ANDROID_PACKAGE}`;
const ANDROID_WEB_URL = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;

const STORAGE_KEY = 'update_nudge';
const VERSION_URL = API_URL.replace('/api/explain', '/api/app-version');
const TIMEOUT_MS = 4000;
const SESSION_GAP_MS = 30 * 60 * 1000;

export interface UpdateStatus {
  latest: string | null; // newest version, set only while this install is behind it
  showBanner: boolean;
}

let status: UpdateStatus = { latest: null, showBanner: false };
let tappedThisSession = false;
let started = false;
let checking = false;
let backgroundedAt: number | null = null;
const listeners = new Set<() => void>();

const installedVersion = (): string | null => Constants.expoConfig?.version ?? null;
const isStorePlatform = Platform.OS === 'ios' || Platform.OS === 'android';

function setStatus(next: UpdateStatus) {
  status = next;
  listeners.forEach(l => { try { l(); } catch {} });
}

async function readRecord(): Promise<NudgeRecord> {
  try { return loadNudgeRecord(await AsyncStorage.getItem(STORAGE_KEY)); } catch { return loadNudgeRecord(null); }
}

async function writeRecord(r: NudgeRecord): Promise<void> {
  try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(r)); } catch {}
}

async function fetchLatest(installed: string): Promise<string | null> {
  const testLatest = __DEV__ ? process.env.EXPO_PUBLIC_UPDATE_TEST_LATEST : undefined;
  if (testLatest) return latestFromResponse({ [Platform.OS]: testLatest }, Platform.OS);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const url = `${VERSION_URL}?p=${encodeURIComponent(Platform.OS)}&v=${encodeURIComponent(installed)}`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return latestFromResponse(await res.json(), Platform.OS);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function check(): Promise<void> {
  if (checking || !isStorePlatform) return;
  checking = true;
  try {
    const installed = installedVersion();
    if (!installed) return;
    const latest = await fetchLatest(installed);
    if (!latest || !isBehind(installed, latest)) {
      setStatus({ latest: null, showBanner: false });
      return;
    }
    const record = await readRecord();
    const d = decideBanner({ installed, latest, record, tappedThisSession, now: Date.now() });
    setStatus({ latest, showBanner: d.show });
  } catch {
    // Never let the nudge affect the app.
  } finally {
    checking = false;
  }
}

function start() {
  if (started) return;
  started = true;
  void check();
  try {
    AppState.addEventListener('change', state => {
      if (state === 'active') {
        if (backgroundedAt !== null && Date.now() - backgroundedAt >= SESSION_GAP_MS) {
          tappedThisSession = false; // a new session
          void check();
        }
        backgroundedAt = null;
      } else if (backgroundedAt === null) {
        backgroundedAt = Date.now();
      }
    });
  } catch { /* no AppState: the launch check is enough */ }
}

// Current status; starts the background check the first time any screen uses it.
function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  start();
  return () => { listeners.delete(listener); };
}
const getStatus = () => status;

export function useUpdateStatus(): UpdateStatus {
  return useSyncExternalStore(subscribe, getStatus, getStatus);
}

// The banner was really drawn on screen: counts as today's showing.
export function markBannerShown(): void {
  const latest = status.latest;
  if (!latest) return;
  void (async () => { await writeRecord(afterShown(await readRecord(), latest, Date.now())); })();
}

// X: hidden for 7 days, and one of the 3 closes allowed for this version.
export function closeBanner(): void {
  const latest = status.latest;
  setStatus({ ...status, showBanner: false });
  if (!latest) return;
  void (async () => { await writeRecord(afterClose(await readRecord(), latest, Date.now())); })();
}

// Opens this app's store page. Hides the banner for the rest of this session. Fails quietly.
export function openStorePage(): void {
  tappedThisSession = true;
  setStatus({ ...status, showBanner: false });
  try {
    if (Platform.OS === 'ios') {
      Linking.openURL(IOS_STORE_URL).catch(() => {});
    } else if (Platform.OS === 'android') {
      Linking.openURL(ANDROID_STORE_URL).catch(() => { Linking.openURL(ANDROID_WEB_URL).catch(() => {}); });
    }
  } catch {}
}
