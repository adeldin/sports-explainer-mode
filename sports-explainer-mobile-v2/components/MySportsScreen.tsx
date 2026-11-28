import { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Switch, Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import Reanimated, { interpolateColor, useAnimatedRef, useAnimatedStyle } from 'react-native-reanimated';
import Sortable, { useItemContext, type SortableGridRenderItem } from 'react-native-sortables';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, Theme } from '../lib/theme';
import { useTabBarSpace } from './ui2/GlassTabBar';
import { useAppState } from '../lib/appState';
import { UI_STRINGS } from '../lib/strings';
import { SPORTS, orderSports, type SportTab } from '../lib/sports';
import SportTile from './ui2/SportTile';
import { trackFeature } from '../lib/usage';

// Shared state comes from AppStateProvider; the only prop is the navigation hook
// (the stack owns the back action).
interface Props {
  navigation: { goBack: () => void };
}

const SPORT_BY_KEY = new Map<string, SportTab>(SPORTS.map(s => [s.key, s]));

// RND-66: rows are dragged to reorder (the up/down arrows are gone). Same hold time and growth as
// the Live tab strip so the two feel the same. A short vertical swipe still scrolls the list: the
// library gives up on a row if the finger moves 5px before the hold ends.
const HOLD_MS = 330;

export default function MySportsScreen({ navigation }: Props) {
  const { language, orderedSports, sportVisibility, setOrderedSports, setSportVisibility } = useAppState();
  const { theme } = useTheme();
  const tabSpace = useTabBarSpace(); // room for the floating 2.0 tab bar
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];

  // The editor works in bare key order; orderedSports holds the resolved SportTab[].
  const order = orderedSports.map(s => s.key);
  const visibility = sportVisibility;

  const isVisible = (key: string) => visibility[key] !== false;
  const visibleCount = order.filter(isVisible).length;

  // Kept for screen readers (they cannot drag): the row's 'Move up' / 'Move down' actions.
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrderedSports(orderSports(next));
  };

  const toggle = (key: string) => {
    // Guard: never let the user hide the last visible sport.
    if (isVisible(key) && visibleCount <= 1) {
      Alert.alert(S.keepOneSport);
      return;
    }
    setSportVisibility({ ...visibility, [key]: !isVisible(key) });
  };

  const reset = () => {
    setOrderedSports(orderSports(SPORTS.map(s => s.key)));
    setSportVisibility(Object.fromEntries(SPORTS.map(s => [s.key, true])));
  };

  const scrollRef = useAnimatedRef<Reanimated.ScrollView>();

  const renderRow: SortableGridRenderItem<string> = ({ item: key, index }) => {
    const s = SPORT_BY_KEY.get(key);
    if (!s) return null;
    return (
      <SportRow
        sport={s}
        visible={isVisible(key)}
        onToggle={() => toggle(key)}
        canMoveUp={index > 0}
        canMoveDown={index < order.length - 1}
        onMove={dir => move(index, dir)}
        moveUpLabel={S.moveUp}
        moveDownLabel={S.moveDown}
        styles={styles}
        theme={theme}
      />
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{S.mySports}</Text>
          <View style={{ width: 36 }} />
        </View>

        <Text style={styles.hint}>{S.mySportsHint}</Text>

        <Reanimated.ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          style={styles.list}
          contentContainerStyle={[styles.listContent, { paddingBottom: tabSpace }]}>
          <Sortable.Grid
            columns={1}
            rowGap={8}
            data={order}
            keyExtractor={k => k}
            renderItem={renderRow}
            scrollableRef={scrollRef}
            dragActivationDelay={HOLD_MS}
            activeItemScale={1.08}
            inactiveItemOpacity={1}
            overDrag="vertical"
            onDragStart={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}
            onDragEnd={({ fromIndex, toIndex, indexToKey }) => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (fromIndex === toIndex) return;
              setOrderedSports(orderSports(indexToKey));
              trackFeature('sports.reorder.settings');
            }}
          />
          {/* The grid has no gap after its last row; this keeps the old 8px row margin above Reset. */}
          <View style={{ height: 8 }} />

          <TouchableOpacity style={styles.resetBtn} onPress={reset}>
            <Text style={styles.resetText}>{S.resetDefault}</Text>
          </TouchableOpacity>
        </Reanimated.ScrollView>
      </View>
    </SafeAreaView>
  );
}

function SportRow({
  sport, visible, onToggle, canMoveUp, canMoveDown, onMove, moveUpLabel, moveDownLabel, styles, theme,
}: {
  sport: SportTab;
  visible: boolean;
  onToggle: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (dir: -1 | 1) => void;
  moveUpLabel: string;
  moveDownLabel: string;
  styles: ReturnType<typeof makeStyles>;
  theme: Theme;
}) {
  const { activationAnimationProgress } = useItemContext();
  // Lifted: accent border (the library adds the soft shadow and the 1.08 grow). At rest: unchanged.
  const liftStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(activationAnimationProgress.value, [0, 1], [theme.border, theme.accent]),
  }));
  const actions = [
    ...(canMoveUp ? [{ name: 'moveUp', label: moveUpLabel }] : []),
    ...(canMoveDown ? [{ name: 'moveDown', label: moveDownLabel }] : []),
  ];
  return (
    <Reanimated.View style={[styles.row, liftStyle]}>
      <View
        style={styles.rowMain}
        accessible
        accessibilityLabel={sport.label}
        accessibilityActions={actions}
        onAccessibilityAction={e => {
          if (e.nativeEvent.actionName === 'moveUp') onMove(-1);
          if (e.nativeEvent.actionName === 'moveDown') onMove(1);
        }}>
        {/* 2.0: the hand-drawn icon on a small white tile (40, not the strip's 64: this is a list
            of about fourteen rows, and 64 would nearly double each row's height). */}
        <SportTile sport={sport.key} emoji={sport.emoji} size={40} showRing={false} />
        <Text style={[styles.name, !visible && styles.nameHidden]} numberOfLines={1} ellipsizeMode="tail">{sport.label}</Text>
      </View>
      {/* Grip mark: two columns of three dots, a cue that the row can be dragged. */}
      <View style={styles.grip} accessible={false} importantForAccessibility="no-hide-descendants">
        {[0, 1, 2].map(r => (
          <View key={r} style={styles.gripRow}>
            <View style={styles.gripDot} />
            <View style={styles.gripDot} />
          </View>
        ))}
      </View>
      <Switch
        value={visible}
        onValueChange={onToggle}
        trackColor={{ false: theme.borderStrong, true: theme.accent }}
        thumbColor="#fff"
      />
    </Reanimated.View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: t.background },
  content: { flex: 1, paddingHorizontal: 24, paddingTop: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: t.surfaceAlt, justifyContent: 'center', alignItems: 'center' },
  backText: { color: t.textPrimary, fontSize: 24, lineHeight: 26, marginTop: -2 },
  title: { color: t.textPrimary, fontSize: 22, fontWeight: '900' },
  // marginBottom 8 moved to the grid's rowGap (RND-66).
  // A lifted row is 1.08x (about 15px wider each side, 3px taller). The list clips at its own edge,
  // so it reaches out into the screen's side padding and gives the same room back inside: nothing
  // moves at rest, and the lifted row keeps its border and round corners.
  list: { marginHorizontal: -24, marginTop: -8 },
  listContent: { paddingHorizontal: 24, paddingTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, gap: 10 },
  rowMain: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  hint: { color: t.textMuted, fontSize: 13, fontWeight: '600', textAlign: 'center', marginTop: -14, marginBottom: 14 },
  name: { color: t.textPrimary, fontSize: 14, fontWeight: '700', flex: 1 },
  nameHidden: { color: t.textMuted },
  grip: { gap: 3, paddingHorizontal: 4 },
  gripRow: { flexDirection: 'row', gap: 3 },
  gripDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: t.textMuted },
  resetBtn: { marginTop: 20, marginBottom: 40, paddingVertical: 14, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: t.border, backgroundColor: t.surface },
  resetText: { color: t.textSecondary, fontSize: 15, fontWeight: '700' },
});
