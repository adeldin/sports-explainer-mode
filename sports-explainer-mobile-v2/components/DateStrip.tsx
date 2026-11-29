import { ScrollView, TouchableOpacity, View, StyleSheet, useWindowDimensions } from 'react-native';
import { useMemo, useRef, useEffect } from 'react';
import { useTheme, Theme } from '../lib/theme';
import { T } from './ui2';

// Event-model date strip — a horizontal row of the current sport's GAME-DAYS (from
// discoverGameDays), mounted below SportStrip. Days may be non-consecutive: the gaps ARE the
// signal (a World Cup rest day, an MLB off-day), so we render exactly the game-days rather than a
// consecutive calendar. Presentational only — the caller owns the day set, the selection, and what
// a tap does (setSelectedDate → refetch). Mirrors SportStrip's navy card + orange-accent-active.
const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CELL_W = 64;
const GAP = 8;

export interface DateStripProps {
  days: string[];        // sorted dashed YYYY-MM-DD — the sport's game-days (+ today as the home anchor)
  selectedDay: string;   // the active dashed day (accented)
  todayDay: string;      // dashed today — labeled "TODAY" and centered on mount
  onSelect: (day: string) => void;
  marginBottom?: number;
}

export default function DateStrip({ days, selectedDay, todayDay, onSelect, marginBottom = 10 }: DateStripProps) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const scrollRef = useRef<ScrollView>(null);
  // useWindowDimensions, NOT Dimensions.get('window'): the imperative read goes stale. Caught on a
  // simulator running this very build, where it reported 956x440 (landscape) while the screen was
  // genuinely 440x956 — the hook was right and the getter was wrong. A stale width here scrolls the
  // strip to the wrong offset, so the selected date is not centred. Same class of bug already fixed
  // in Onboarding.tsx and ScrumIntro.tsx; this was the last caller left.
  const { width: viewport } = useWindowDimensions();

  // Center the selected (or today) cell when the strip mounts or the day set changes. Fixed cell
  // width makes the offset exact; a 0ms defer lets layout settle before scrolling.
  useEffect(() => {
    const idx = days.indexOf(selectedDay);
    if (idx < 0) return;
    const x = Math.max(0, idx * (CELL_W + GAP) - (viewport - CELL_W) / 2);
    const t = setTimeout(() => scrollRef.current?.scrollTo({ x, animated: false }), 0);
    return () => clearTimeout(t);
  }, [days, selectedDay, viewport]);

  const parse = (day: string) => {
    const [y, m, d] = day.split('-').map(Number);
    const dt = new Date(y, m - 1, d, 12);
    return { wd: WEEKDAYS[dt.getDay()], label: `${MONTHS[dt.getMonth()]} ${dt.getDate()}` };
  };

  return (
    <View style={[styles.container, { marginBottom }]}>
      <ScrollView ref={scrollRef} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.content}>
        {days.map(day => {
          const active = day === selectedDay;
          const { wd, label } = parse(day);
          return (
            <TouchableOpacity
              key={day}
              style={[styles.cell, active && styles.cellActive]}
              activeOpacity={0.2}
              onPress={() => onSelect(day)}>
              <T variant="eyebrow" style={[styles.top, active && styles.topActive]}>{day === todayDay ? 'TODAY' : wd}</T>
              <T variant="small" weight="bold" style={[styles.bottom, active && styles.bottomActive]}>{label}</T>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  container: { height: 58 },
  content: { paddingHorizontal: 16, gap: GAP },
  cell: { width: CELL_W, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: 12, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border },
  cellActive: { backgroundColor: t.surfaceActive, borderColor: t.accent },
  // Both labels take the cell's full width, centred, not their own measured width: when a label
  // changed (a weekday becoming "TODAY") Android kept the old narrower width and cut the last letter
  // ("TODA"). Same cure as the tab bar's labels.
  top: { color: t.textSecondary, fontSize: 10, lineHeight: 13, letterSpacing: 0.5, alignSelf: 'stretch', textAlign: 'center' },
  topActive: { color: t.accentText },
  bottom: { color: t.textPrimary, fontSize: 13, lineHeight: 17, marginTop: 2, alignSelf: 'stretch', textAlign: 'center' },
  bottomActive: { color: t.accentText },
});
