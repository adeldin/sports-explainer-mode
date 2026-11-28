import { ScrollView, TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { useCallback, useMemo } from 'react';
import * as Haptics from 'expo-haptics';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Reanimated, {
  interpolateColor, useAnimatedRef, useAnimatedStyle, useSharedValue, withTiming,
} from 'react-native-reanimated';
import Sortable, { useItemContext, type SortableGridRenderItem } from 'react-native-sortables';
import { useTheme, Theme } from '../lib/theme';
import AppIcon from './AppIcon';

// Shared presentational sport/category strip — extracted from the byte-identical inline pickers in
// AcademyScreen + LiveScreen (and reused by Coach's Corner). Knows nothing about sports: it takes
// items + selectedKey + onSelect, so selection styling lives in ONE place.
//
// RND-66: pass onReorder to make the strip drag-to-reorder (only the Live tab does). Without it the
// strip renders the original plain ScrollView below, unchanged, so Academy and Coach's Corner are
// untouched.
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
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  return (
    <View style={[styles.tabsContainer, { marginBottom }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sportTabsContent}>
        {items.map(it => {
          const active = selectedKey === it.key;
          const isDisabled = !!it.disabled;
          return (
            <TouchableOpacity
              key={it.key}
              style={[styles.sportTab, active && styles.sportTabActive, isDisabled && styles.sportTabDisabled]}
              onPress={() => { if (!isDisabled) onSelect(it.key); }}
              activeOpacity={isDisabled ? 1 : 0.2}
              accessibilityState={{ disabled: isDisabled }}>
              <AppIcon emoji={it.emoji} size={20} style={styles.sportEmoji} />
              <Text style={[styles.sportLabel, active && styles.sportLabelActive]} numberOfLines={1}>{it.label}</Text>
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
// Horizontal grids need a fixed row height. 70 is the strip's own height (tabsContainer): a chip
// in the plain horizontal ScrollView is stretched to that height, so this keeps it the same size.
const ROW_HEIGHT = 70;
// A lifted chip is 1.08x, about 3px taller on each side, and carries a soft shadow. The ScrollView
// clips at its own edge, so it is made LIFT_ROOM taller top and bottom (negative margin outside,
// padding inside): nothing moves at rest, and the lifted chip is no longer cut flat.
const LIFT_ROOM = 8;

function SortableSportStrip({
  items, selectedKey, onSelect, marginBottom = 4, onReorder,
}: SportStripProps & { onReorder: (keys: string[]) => void }) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const scrollRef = useAnimatedRef<Reanimated.ScrollView>();

  const renderItem = useCallback<SortableGridRenderItem<SportStripItem>>(
    ({ item }) => (
      <SortableChip item={item} active={item.key === selectedKey} onSelect={onSelect} styles={styles} theme={theme} />
    ),
    [selectedKey, onSelect, styles, theme],
  );

  return (
    <View style={[styles.tabsContainer, { marginBottom }]}>
      <Reanimated.ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.sortableScroll}
        contentContainerStyle={styles.sortableTabsContent}>
        <Sortable.Grid
          rows={1}
          rowHeight={ROW_HEIGHT}
          columnGap={8}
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
  item, active, onSelect, styles, theme,
}: {
  item: SportStripItem;
  active: boolean;
  onSelect: (key: string) => void;
  styles: ReturnType<typeof makeStyles>;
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

  const restBorder = active ? theme.accent : theme.border;
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 1 - 0.8 * pressed.value,
    // Lifted: accent border (the library adds the soft shadow and the 1.08 grow).
    borderColor: interpolateColor(activationAnimationProgress.value, [0, 1], [restBorder, theme.accent]),
  }));

  return (
    <GestureDetector gesture={tap}>
      <Reanimated.View
        style={[styles.sportTab, active && styles.sportTabActive, styles.sortableTab, animatedStyle]}
        accessible
        accessibilityRole="button"
        accessibilityLabel={item.label}
        accessibilityState={{ selected: active }}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={e => { if (e.nativeEvent.actionName === 'activate') onSelect(item.key); }}>
        <AppIcon emoji={item.emoji} size={20} style={styles.sportEmoji} />
        <Text style={[styles.sportLabel, active && styles.sportLabelActive]} numberOfLines={1}>{item.label}</Text>
      </Reanimated.View>
    </GestureDetector>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  // Values copied EXACTLY from AcademyScreen/LiveScreen (marginBottom moved to the prop above so each
  // screen stays pixel-identical: Academy 4, Live 10).
  tabsContainer: { height: 70 },
  sportTabsContent: { paddingHorizontal: 16, gap: 8 },
  sportTab: { alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 14, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, minWidth: 64 },
  sportTabActive: { backgroundColor: t.surfaceActive, borderColor: t.accent },
  sportTabDisabled: { opacity: 0.4 },
  sportEmoji: { fontSize: 20 },
  sportLabel: { color: t.textSecondary, fontSize: 11, fontWeight: '700', marginTop: 2 },
  sportLabelActive: { color: t.accentText },
  // Sortable mode only: the grid owns the 8px gap (columnGap) and each cell is ROW_HEIGHT tall.
  sortableScroll: { marginVertical: -LIFT_ROOM },
  sortableTabsContent: { paddingHorizontal: 16, paddingVertical: LIFT_ROOM },
  sortableTab: { height: ROW_HEIGHT },
});
