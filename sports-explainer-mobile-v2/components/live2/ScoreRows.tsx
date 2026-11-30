import { View, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../lib/theme';
import { UI_STRINGS } from '../../lib/strings';
import type { Language } from '../../lib/api';
import { Card, T, LiveDot, SPACE, withAlpha } from '../ui2';
import { TeamMark, HeroGame } from './TodayHero';

// The day's games as score rows on Today, one per game (replaces the sideways row of game cards).
// Presentational only: the Live screen decides what a tap and a star tap do, so selection, the
// "open the game on a second tap" rule and the favourite question box all stay in LiveScreen.

export interface RowGame extends HeroGame {
  id: string;
  isLive: boolean;
  /** Raw ESPN state when known: 'pre' | 'in' | 'post'. A game that has not started shows no score. */
  state?: string;
}

export interface ScoreRowsProps<G extends RowGame> {
  games: G[];
  selectedId: string | null;
  isFavorite: (g: G) => boolean;
  onPress: (g: G) => void;
  onToggleFavorite: (g: G) => void;
  language: Language;
  /** The status line for a row. Default: the game's own status. The Live screen passes the
   *  phone-local start time for a game that has not started (ESPN's detail is Eastern time). */
  statusText?: (g: G) => string;
  style?: StyleProp<ViewStyle>;
}

export default function ScoreRows<G extends RowGame>({ games, selectedId, isFavorite, onPress, onToggleFavorite, language, statusText, style }: ScoreRowsProps<G>) {
  const { theme } = useTheme();
  const S = UI_STRINGS[language];
  if (!games.length) return null;

  return (
    <Card padding={0} style={[{ marginHorizontal: SPACE.gutter, marginBottom: SPACE.block }, style]}>
      {games.map((g, i) => {
        const sel = g.id === selectedId;
        const fav = isFavorite(g);
        const status = statusText ? statusText(g) : g.status;
        // Not started: no 0 and 0 (it reads as a real score). The start time on the right says it all.
        const notStarted = g.state === 'pre';
        const side = (abbr: string, score: string, logo?: string, flag?: string) => (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 22, alignItems: 'center' }}><TeamMark logo={logo} flag={flag} size={20} /></View>
            <T variant="body" weight="bold" numberOfLines={1} style={{ flex: 1, fontSize: 15.5 }}>{abbr}</T>
            <T variant="head" tabular style={{ fontSize: 22, lineHeight: 24, minWidth: 30, textAlign: 'right' }}>{notStarted ? '' : score}</T>
          </View>
        );
        return (
          <View
            key={g.id}
            style={{
              flexDirection: 'row', alignItems: 'center',
              borderTopWidth: i ? 1 : 0, borderTopColor: theme.border,
              backgroundColor: sel ? withAlpha(theme.accent, 0.1) : 'transparent',
              borderLeftWidth: 4, borderLeftColor: sel ? theme.accent : 'transparent',
            }}>
            <TouchableOpacity
              style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingLeft: 12 }}
              activeOpacity={0.75}
              onPress={() => onPress(g)}
              accessibilityRole="button"
              accessibilityState={{ selected: sel }}
              accessibilityLabel={notStarted
                ? `${g.awayTeam}, ${g.homeTeam}. ${status}`
                : `${g.awayTeam} ${g.awayScore}, ${g.homeTeam} ${g.homeScore}. ${g.isLive ? `${S.gvLive}, ` : ''}${status}`}
              accessibilityHint={sel ? S.gvRowHint : undefined}>
              <View style={{ flex: 1, gap: 4 }}>
                {side(g.awayTeam, g.awayScore, g.awayLogo, g.awayFlag)}
                {side(g.homeTeam, g.homeScore, g.homeLogo, g.homeFlag)}
              </View>
              <View style={{ width: 92, alignItems: 'flex-end', gap: 4 }}>
                {g.isLive ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <LiveDot size={7} />
                    <T variant="eyebrow" tone="live" style={{ fontSize: 10.5 }}>{S.gvLive}</T>
                  </View>
                ) : null}
                {status ? <T variant="small" numberOfLines={2} style={{ fontSize: 12.5, lineHeight: 16, textAlign: 'right' }}>{status}</T> : null}
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onToggleFavorite(g)}
              style={{ paddingHorizontal: 12, paddingVertical: 16 }}
              hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}>
              <Ionicons name={fav ? 'star' : 'star-outline'} size={19} color={fav ? '#ffcc00' : theme.textMuted} />
            </TouchableOpacity>
          </View>
        );
      })}
    </Card>
  );
}
