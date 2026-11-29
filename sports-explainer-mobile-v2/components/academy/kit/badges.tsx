import { View, StyleProp, ViewStyle } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../../lib/theme';
import { SportIcon, TILE_WHITE, withAlpha } from '../../ui2';

// Small drawn marks the Academy and its games share: the rank badge, the game icon and a mini sport
// tile. They replace the emoji the 1.x chrome used (docs/DESIGN-2.0.md rule 5: no emoji as icons).

// Correct and wrong stay a fixed green and red in both themes (parity 8.2).
export const GOOD = '#34C759';
export const BAD = '#FF3B30';

// Rank name (lib/appState RANKS) to a drawn badge. One icon family for the five ranks so they read
// as a set: a sprout for Rookie, then stars, a trophy and a crown, the same ladder the emoji showed.
const RANK_ICON: Record<string, keyof typeof MaterialCommunityIcons.glyphMap> = {
  Rookie: 'sprout',
  Starter: 'star-outline',
  'All-Star': 'star-shooting',
  Champion: 'trophy',
  Legend: 'crown',
};

export function RankBadge({ rank, size = 18, color }: { rank: string; size?: number; color?: string }) {
  const { theme } = useTheme();
  return (
    <MaterialCommunityIcons
      name={RANK_ICON[rank] ?? 'sprout'}
      size={size}
      color={color ?? theme.accent}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}

/** The rank badge inside a soft orange disc (rank card, rank-up moment). */
export function RankDisc({ rank, size = 48, onAccent }: { rank: string; size?: number; onAccent?: boolean }) {
  const { theme } = useTheme();
  return (
    <View style={{
      width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center',
      backgroundColor: onAccent ? withAlpha('#FFFFFF', 0.28) : withAlpha(theme.accent, 0.16),
    }}>
      <RankBadge rank={rank} size={Math.round(size * 0.56)} color={onAccent ? theme.onAccent : theme.accent} />
    </View>
  );
}

// Academy game id (lib/academyGames) to its icon. Coach's Corner pieces are not listed: their frame
// shows the sport's own drawn icon instead.
const GAME_ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  quiz: 'help-circle',
  'term-match': 'link',
  'read-the-score': 'tv',
  'crest-rush': 'shield',
  'kit-clash': 'color-palette',
  'higher-or-lower': 'swap-vertical',
  'signal-decoder': 'flag',
  'zone-tap': 'locate',
  jeopardy: 'apps',
};

export function hasGameIcon(id: string): boolean {
  return !!GAME_ICON[id];
}

/** A game's icon on a soft orange rounded square (home tiles, the featured card, the game frame). */
export function GameIcon({ id, size = 44, style }: { id: string; size?: number; style?: StyleProp<ViewStyle> }) {
  const { theme } = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{
        width: size, height: size, borderRadius: Math.round(size * 0.32), alignItems: 'center', justifyContent: 'center',
        backgroundColor: withAlpha(theme.accent, 0.14),
      }, style]}>
      <Ionicons name={GAME_ICON[id] ?? 'school'} size={Math.round(size * 0.52)} color={theme.accentText} />
    </View>
  );
}

/** The drawn sport icon on a small white tile (the drawings need white behind them). */
export function MiniSportTile({ sport, size = 26 }: { sport: string; size?: number }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size, height: size, borderRadius: Math.max(6, Math.round(size * 0.3)), backgroundColor: TILE_WHITE,
        alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
      }}>
      <SportIcon sport={sport} size={Math.round(size * 0.82)} />
    </View>
  );
}

