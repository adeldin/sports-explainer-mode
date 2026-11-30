import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'system' | 'dark' | 'light';

export interface Theme {
  mode: 'dark' | 'light';
  statusBar: 'light-content' | 'dark-content';

  background: string;
  surface: string;
  surfaceAlt: string;
  surfaceActive: string;
  border: string;
  borderStrong: string;

  textPrimary: string;
  textSecondary: string;
  // Secondary text tuned for DARK surfaces (field-module chrome / navy cards). Since the 2.0 tokens
  // the dark textSecondary is already light enough on navy, so both themes set this equal to
  // textSecondary. Kept so existing screens still compile.
  textSecondaryOnDark: string;
  textMuted: string;
  placeholderText: string;

  accent: string;
  accentText: string;
  onAccent: string;
  // Teal "discovery" accent — reserved for the Watch Next card so it reads as a
  // distinct "next action," not another orange explanation card. Not used elsewhere.
  accentCool: string;
  accentCoolLight: string;

  // 2.0: marker yellow means "the coach can explain this" (and the one moment a screen wants the
  // eye on). Orange stays for actions and brand only. markerText is the marker used AS text (darker
  // in light mode so it reads on white); onMarker is text drawn ON a marker fill.
  marker: string;
  markerText: string;
  onMarker: string;

  live: string;
  liveSoftBg: string;
  warn: string;
  warnBg: string;

  explanationBg: string;
  stripe: string;
  insightBg: string;
  insightBorder: string;
  insightLabel: string;
  insightText: string;
  ruleBg: string;
  ruleBorder: string;
  ruleLabel: string;
  ruleText: string;

  scrim: string;
}

// Raw brand palette — single source of truth for the navy/orange identity.
// Themed UI should use the Theme tokens below; the static, non-themed assets
// (share image, splash) reference these directly so they always render the
// brand regardless of the user's light/dark setting.
export const brand = {
  navy: '#0d1b3e',
  navyDeep: '#0a1733',
  navySurface: '#1a2d52',
  navyAlt: '#142544',
  slate: '#1e2c4d',
  slateAccent: '#9ab4e0',
  slateText: '#c2d4ee',
  orange: '#E87722',
  amber: '#F5A623',
  white: '#ffffff',
};

export const darkTheme: Theme = {
  mode: 'dark',
  statusBar: 'light-content',
  background: '#0A1226',
  surface: '#111C38',
  surfaceAlt: '#17254A',
  surfaceActive: '#1D2E5A',
  border: '#1F2B4D',
  borderStrong: '#2C3B63',
  textPrimary: '#F4F6FA',
  textSecondary: '#97A3BF',
  textSecondaryOnDark: '#97A3BF',
  textMuted: '#7C89A8',
  placeholderText: '#8b94a8',
  accent: '#F08A2E',
  accentText: '#F6A04D',
  onAccent: '#1B0E00',
  accentCool: '#14B8A6',
  accentCoolLight: '#2DD4BF',
  marker: '#FFD23F',
  markerText: '#FFD23F',
  onMarker: '#1A1400',
  live: '#FF5A4D',
  liveSoftBg: '#2A1214',
  warn: '#ff5400',
  warnBg: '#241406',
  explanationBg: '#0a1733',
  stripe: 'rgba(255,255,255,0.13)',
  insightBg: '#2a3a5e',
  insightBorder: '#3d527d',
  insightLabel: '#9ab4e0',
  insightText: '#c2d4ee',
  ruleBg: '#2a1a0a',
  ruleBorder: '#4a2f14',
  ruleLabel: '#E87722',
  ruleText: '#ffc9a0',
  scrim: 'rgba(4,8,20,0.55)',
};

export const lightTheme: Theme = {
  mode: 'light',
  statusBar: 'dark-content',
  background: '#EEF1F6',
  surface: '#FFFFFF',
  surfaceAlt: '#E6EAF2',
  surfaceActive: '#FCEBDD',
  border: '#DCE1EA',
  borderStrong: '#C9D0DC',
  textPrimary: '#0E1B3D',
  textSecondary: '#586583',
  textSecondaryOnDark: '#586583',
  textMuted: '#7F8AA3',
  placeholderText: '#8896a8',
  accent: '#E87722',
  accentText: '#C2570A',
  onAccent: '#1B0E00',
  accentCool: '#14B8A6',
  accentCoolLight: '#2DD4BF',
  marker: '#F2B705',
  markerText: '#8A5F00',
  onMarker: '#1A1400',
  live: '#D92B1E',
  liveSoftBg: '#FCE4E2',
  warn: '#d9480f',
  warnBg: '#fff3e8',
  explanationBg: '#ffffff',
  stripe: 'rgba(0,0,0,0.08)',
  insightBg: '#eef4ff',
  insightBorder: '#d6e4ff',
  insightLabel: '#0055ff',
  insightText: '#234a8f',
  ruleBg: '#fff1e3',
  ruleBorder: '#ffd9b8',
  ruleLabel: '#C2521A',
  ruleText: '#8a3f14',
  scrim: 'rgba(14,27,61,0.28)',
};

interface Ctx {
  mode: ThemeMode;
  theme: Theme;
  setMode: (m: ThemeMode) => void;
}

const ThemeContext = createContext<Ctx>({ mode: 'system', theme: darkTheme, setMode: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme(); // 'light' | 'dark' | null
  const [mode, setModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    AsyncStorage.getItem('theme_mode').then((v) => {
      if (v === 'system' || v === 'dark' || v === 'light') setModeState(v);
    });
  }, []);

  const setMode = (m: ThemeMode) => {
    setModeState(m);
    AsyncStorage.setItem('theme_mode', m);
  };

  const resolved: 'dark' | 'light' = mode === 'system' ? (system === 'light' ? 'light' : 'dark') : mode;
  const theme = resolved === 'light' ? lightTheme : darkTheme;

  const value = useMemo(() => ({ mode, theme, setMode }), [mode, theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
