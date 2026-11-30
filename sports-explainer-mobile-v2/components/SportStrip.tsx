import { ScrollView, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Reanimated, {
  interpolateColor, useAnimatedRef, useAnimatedStyle, useSharedValue, withTiming,
} from 'react-native-reanimated';
import Sortable, { useItemContext, type SortableGridRenderItem } from 'react-native-sortables';
import { useTheme, Theme } from '../lib/theme';
import SportTile, { tileOuterSize } from './ui2/SportTile';
import T from './ui2/T';
import { withAlpha } from './ui2/tokens';

// Shared presentational sport/category strip — extracted from the byte-identical inline pickers in
// AcademyScreen + LiveScreen (and reused by Coach's Corner). Knows nothing about sports: it takes
// items + selectedKey + onSelect, so selection styling lives in ONE place.
//
// RND-66: pass onReorder to make the strip drag-to-reorder (only the Live tab does). Without it the
// strip renders the original plain ScrollView below, unchanged, so Academy and Coach's Corner are
// untouched.
//
// 2.0: each chip is a white sport tile (components/ui2/SportTile) with the hand-drawn icon, the
// label underneath. A key with no 2.0 drawing keeps its old art on the same tile. The tile is the
// doc's 64 by 64; with its selection ring and the label that needs a 92px row, so the strip grew
// from 70 to 92 (see ROW_HEIGHT).
export interface SportStripItem {
  key: string;        // the selection key (sport key, category key — caller's choice)
  emoji: string;
  label: string;
  disabled?: boolean; // optional: render dimmed + untappable (Coach's Corner level-gating). Default false.
}

interface SportStripProps {
  items: SportStripItem[];
  selectedKey: string;
  onSelect: (key: string) => void;
  // Academy used marginBottom:4, Live used 10 — kept identical per-screen via this prop (default 4).
  marginBottom?: number;
  // Optional: called after a drag that changed the order, with the item keys in their new order.
  onReorder?: (keys: string[]) => void;
}

export default function SportStrip(props: SportStripProps) {
  if (props.onReorder) return <SortableSportStrip {...props} onReorder={props.onReorder} />;
  return <PlainSportStrip {...props} />;
}

function PlainSportStrip({
  items, selectedKey, onSelect, marginBottom = 4,
}: SportStripProps) {
  return (
    <View style={[styles.tabsContainer, { marginBottom }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sportTabsContent}>
        {items.map(it => {
          const active = selectedKey === it.key;
          const isDisabled = !!it.disabled;
          return (
            <TouchableOpacity
              key={it.key}
              style={styles.sportTab}
              onPress={() => { if (!isDisabled) onSelect(it.key); }}
              activeOpacity={isDisabled ? 1 : 0.2}
              accessibilityRole="button"
              accessibilityLabel={it.label}
              accessibilityState={{ disabled: isDisabled, selected: active }}>
              <SportTile sport={it.key} emoji={it.emoji} size={TILE} selected={active} dimmed={isDisabled} />
              <T variant="small" tone={active ? 'accent' : 'secondary'} weight="semi" style={styles.sportLabel} numberOfLines={1}>{it.label}</T>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

// ── Drag-to-reorder strip (RND-66) ────────────────────────────────────────────────────────────
// How tap, hold and scroll stay apart:
// - The library's item gesture waits HOLD_MS before it picks a chip up, and gives up if the finger
//   moves 5px first, so a sideways swipe is left to the ScrollView and scrolls as before.
// - The tap is a gesture-handler Tap that must finish within TAP_MAX_MS (shorter than HOLD_MS) and
//   10px. A hold that turns into a drag has already outlived the tap, so letting go after a drag
//   (or after a long hold that never moved) can never change the sport.
const HOLD_MS = 330;
const TAP_MAX_MS = 290;
// Horizontal grids need a fixed row height; it is also the strip's own height (tabsContainer).
// 2.0: the 64px tile plus its 5px ring room each side (74), a 4px gap and a 14px label line = 92.
// (It was 70 with the old emoji chips; a 64px tile and a label cannot fit in 70.)
const TILE = 64;
const LABEL_GAP = 4;
const LABEL_LINE = 14;
const ROW_HEIGHT = tileOuterSize(TILE) + LABEL_GAP + LABEL_LINE;
// A lifted chip is 1.08x, about 3px taller on each side, and carries a soft shadow. The ScrollView
// clips at its own edge, so it is made LIFT_ROOM taller top and bottom (negative margin outside,
// padding inside): nothing moves at rest, and the lifted chip is no longer cut flat.
const LIFT_ROOM = 8;
// Sortable strip: the gap between tiles and the padding at each end of the row.
const GAP = 8;
const EDGE = 16;

function SortableSportStrip({
  items, selectedKey, onSelect, marginBottom = 4, onReorder,
}: SportStripProps & { onReorder: (keys: string[]) => void }) {
  const { theme } = useTheme();
  const scrollRef = useAnimatedRef<Reanimated.ScrollView>();

  // Keep the selected sport in view. The app can open on a sport far along the strip (the one
  // picked in first run, or the first one left after My Sports hides the rest) and its tile sat
  // cut off at the screen edge. Only scrolls when the tile is not fully visible, so a tap on a
  // tile already in view never moves the strip. Tile positions are worked out from the fixed
  // tile width (a label wider than its tile would be a few points off, which is fine here).
  const offsetX = useRef(0);
  const viewportW = useRef(0);
  const selectedIndex = items.findIndex(it => it.key === selectedKey);
  const reveal = useCallback((animated: boolean) => {
    const vw = viewportW.current;
    if (!vw || selectedIndex < 0) return;
    const left = EDGE + selectedIndex * (tileOuterSize(TILE) + GAP);
    const right = left + tileOuterSize(TILE);
    let to: number | null = null;
    if (left - EDGE < offsetX.current) to = Math.max(0, left - EDGE);
    else if (right + EDGE > offsetX.current + vw) to = right + EDGE - vw;
    if (to !== null) scrollRef.current?.scrollTo({ x: to, animated });
  }, [selectedIndex, scrollRef]);
  useEffect(() => { reveal(true); }, [reveal]);

  const renderItem = useCallback<SortableGridRenderItem<SportStripItem>>(
    ({ item }) => (
      <SortableChip item={item} active={item.key === selectedKey} onSelect={onSelect} theme={theme} />
    ),
    [selectedKey, onSelect, theme],
  );

  return (
    <View style={[styles.tabsContainer, { marginBottom }]}>
      <Reanimated.ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={32}
        onScroll={e => { offsetX.current = e.nativeEvent.contentOffset.x; }}
        onLayout={e => {
          const first = !viewportW.current;
          viewportW.current = e.nativeEvent.layout.width;
          if (first) reveal(false);
        }}
        style={styles.sortableScroll}
        contentContainerStyle={styles.sortableTabsContent}>
        <Sortable.Grid
          rows={1}
          rowHeight={ROW_HEIGHT}
          columnGap={GAP}
          data={items}
          keyExtractor={it => it.key}
          renderItem={renderItem}
          scrollableRef={scrollRef}
          autoScrollDirection="horizontal"
          dragActivationDelay={HOLD_MS}
          activeItemScale={1.08}
          inactiveItemOpacity={1}
          overDrag="horizontal"
          onDragStart={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}
          onDragEnd={({ fromIndex, toIndex, indexToKey }) => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            if (fromIndex !== toIndex) onReorder(indexToKey);
          }}
        />
      </Reanimated.ScrollView>
    </View>
  );
}

function SortableChip({
  item, active, onSelect, theme,
}: {
  item: SportStripItem;
  active: boolean;
  onSelect: (key: string) => void;
  theme: Theme;
}) {
  const { gesture: dragGesture, activationAnimationProgress } = useItemContext();
  const pressed = useSharedValue(0);

  const tap = useMemo(
    () => Gesture.Tap()
      .maxDuration(TAP_MAX_MS)
      .maxDistance(10)
      .simultaneousWithExternalGesture(dragGesture)
      .runOnJS(true)
      // Same dim-on-press as the plain strip's TouchableOpacity (activeOpacity 0.2).
      .onBegin(() => { pressed.set(1); })
      .onFinalize(() => { pressed.set(withTiming(0, { duration: 150 })); })
      .onStart(() => { onSelect(item.key); }),
    [dragGesture, item.key, onSelect, pressed],
  );

  // Lifted: the tile's accent ring shows (the library adds the 1.08 grow). At rest the ring is
  // the accent when selected and invisible otherwise.
  const restRing = active ? theme.accent : withAlpha(theme.accent, 0);
  const pressStyle = useAnimatedStyle(() => ({ opacity: 1 - 0.8 * pressed.value }));
  const ringStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(activationAnimationProgress.value, [0, 1], [restRing, theme.accent]),
  }));

  return (
    <GestureDetector gesture={tap}>
      <Reanimated.View
        style={[styles.sportTab, styles.sortableTab, pressStyle]}
        accessible
        accessibilityRole="button"
        accessibilityLabel={item.label}
        accessibilityState={{ selected: active }}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={e => { if (e.nativeEvent.actionName === 'activate') onSelect(item.key); }}>
        <SportTile sport={item.key} emoji={item.emoji} size={TILE} selected={active} ringStyle={ringStyle} />
        <T variant="small" tone={active ? 'accent' : 'secondary'} weight="semi" style={styles.sportLabel} numberOfLines={1}>{item.label}</T>
      </Reanimated.View>
    </GestureDetector>
  );
}

// Layout only: the colours now live in SportTile and T, which read the theme themselves.
const styles = StyleSheet.create({
  // marginBottom comes from the prop (Academy 4, Live 10), unchanged.
  tabsContainer: { height: ROW_HEIGHT },
  sportTabsContent: { paddingHorizontal: 16, gap: 8 },
  sportTab: { alignItems: 'center', minWidth: tileOuterSize(TILE) },
  sportLabel: { fontSize: 11.5, lineHeight: LABEL_LINE, marginTop: LABEL_GAP, textAlign: 'center' },
  // Sortable mode only: the grid owns the 8px gap (columnGap) and each cell is ROW_HEIGHT tall.
  sortableScroll: { marginVertical: -LIFT_ROOM },
  sortableTabsContent: { paddingHorizontal: EDGE, paddingVertical: LIFT_ROOM },
  sortableTab: { height: ROW_HEIGHT },
});
