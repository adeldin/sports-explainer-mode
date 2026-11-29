import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// The live TV service the person watches through (a key from TV_SERVICES in lib/watchApps.ts), or
// '' for "each channel's own app". Kept on the phone only. A tiny store of its own so the watch
// button and the Settings row always agree without threading it through the app's shared state.

const KEY = 'tvService';
let value = '';
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(f => f());

AsyncStorage.getItem(KEY).then(v => { if (v) { value = v; emit(); } }).catch(() => {});

export function useTvService(): string {
  return useSyncExternalStore(
    cb => { listeners.add(cb); return () => { listeners.delete(cb); }; },
    () => value,
    () => value,
  );
}

export function setTvService(key: string): void {
  value = key;
  emit();
  (key ? AsyncStorage.setItem(KEY, key) : AsyncStorage.removeItem(KEY)).catch(() => {});
}
