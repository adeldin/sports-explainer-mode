import { StyleProp, ViewStyle, View, Platform } from 'react-native';
import Reanimated, { AnimatedStyle } from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';
import AppIcon from '../AppIcon';
import SportIcon, { hasSportIcon } from './SportIcon';
import { TILE_WHITE } from './tokens';

// A sport tile: WHITE in both themes, rounded (radius 20 at 64), the icon at about 78 percent,
// a soft shadow. Selected: a 3px accent ring with a 2px gap. The ring's room is always reserved so
// selecting a tile never shifts the layout. A key with no 2.0 drawing falls back to its old art
// (emoji or the iconAssets image) on the same white tile.
//
// Presentational only: it has no press handling of its own, so it can sit inside a parent that
// owns the gestures (the drag-to-rearrange strip). Give the parent the accessibility role and label.
export const RING = 3;
export const RING_GAP = 2;

export interface SportTileProps {
  sport: string;
  /** Fallback art when the key has no 2.0 drawing. */
  emoji?: string;
  size?: number;
  selected?: boolean;
  dimmed?: boolean;
  /** Draw the ring area at all. Off for small tiles in lists. Default true. */
  showRing?: boolean;
  /** Extra (animated) style for the ring, e.g. a lifted-while-dragging colour. */
  ringStyle?: StyleProp<ViewStyle> | AnimatedStyle<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}

/** Outer width/height of a tile including the ring room. */
export function tileOuterSize(size: number, showRing = true) {
  return showRing ? size + 2 * (RING + RING_GAP) : size;
}

export default function SportTile({
  sport, emoji, size = 64, selected = false, dimmed = false, showRing = true, ringStyle, style,
}: SportTileProps) {
  const { theme } = useTheme();
  const radius = Math.round((size * 20) / 64);
  const icon = Math.round(size * 0.78);

  const tile = (
    <View
      style={{
        width: size, height: size, borderRadius: radius, backgroundColor: TILE_WHITE,
        alignItems: 'center', justifyContent: 'center',
        // Soft shadow. On a light background the tile also needs an edge; a hairline border does it.
        borderWidth: theme.mode === 'light' ? 1 : 0, borderColor: theme.border,
        ...Platform.select({
          ios: { shadowColor: '#000', shadowOpacity: theme.mode === 'dark' ? 0.35 : 0.12, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
          android: { elevation: 3 },
        }),
      }}>
      {hasSportIcon(sport)
        ? <SportIcon sport={sport} size={icon} />
        : emoji ? <AppIcon emoji={emoji} size={Math.round(size * 0.5)} style={{ fontSize: Math.round(size * 0.5) }} /> : null}
    </View>
  );

  if (!showRing) return <View style={[{ opacity: dimmed ? 0.4 : 1 }, style]}>{tile}</View>;

  return (
    <Reanimated.View
      style={[
        {
          padding: RING_GAP, borderWidth: RING, borderRadius: radius + RING + RING_GAP,
          borderColor: selected ? theme.accent : 'transparent', opacity: dimmed ? 0.4 : 1,
        },
        ringStyle as StyleProp<ViewStyle>,
        style,
      ]}>
      {tile}
    </Reanimated.View>
  );
}
