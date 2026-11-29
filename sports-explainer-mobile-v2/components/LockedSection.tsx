import { useMemo } from 'react';
import { View, StyleSheet, DimensionValue } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Theme } from '../lib/theme';
import { T } from './ui2';

// Shared "locked Pro section" teaser: a section title (a padlock icon when locked; 2.0 draws it
// with Ionicons, not the old padlock emoji) over greyed placeholder
// bars: a STATIC skeleton, never real content. Extracted from RecapCard so the recap's Pro-narrative
// locks AND the capped-play tease share ONE visual ("locked headers = Pro content", learned once).
// When `locked` is false the caller supplies the real body via children (RecapCard's unlocked Pro
// sections). `alignSelf: 'stretch'` lets the % bars span full width even inside a flex-start card.
interface Props {
  label: string;
  locked?: boolean;
  children?: React.ReactNode;
  barWidths?: DimensionValue[];
}

export default function LockedSection({ label, locked = true, children, barWidths = ['92%', '78%'] }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  return (
    <View style={styles.section}>
      <View style={styles.titleRow} accessible accessibilityLabel={label}>
        {locked && <Ionicons name="lock-closed" size={12} color={theme.accentText} />}
        <T variant="eyebrow" tone="accent" style={{ flexShrink: 1 }}>{label}</T>
      </View>
      {locked ? (
        <View style={styles.lockedBars}>
          {barWidths.map((w, i) => <View key={i} style={[styles.lockedBar, { width: w }]} />)}
        </View>
      ) : children}
    </View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  section: { alignSelf: 'stretch', marginTop: 14, borderTopWidth: 1, borderTopColor: t.border, paddingTop: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  // Locked teaser bars (suggest hidden prose without revealing / generating it).
  lockedBars: { gap: 8, marginTop: 2 },
  lockedBar: { height: 12, borderRadius: 999, backgroundColor: t.border, opacity: 0.6 },
});
