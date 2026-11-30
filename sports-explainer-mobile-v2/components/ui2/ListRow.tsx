import { ReactNode } from 'react';
import { View, TouchableOpacity, Switch, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../lib/theme';
import T from './T';
import { RADIUS } from './tokens';

// Settings-style list parts, generic for any tab (Settings, My Sports, a future account page).
//
//   <ListGroup>                      a card that holds rows, with hairline dividers between them
//     <ListRow ... />                a tappable row: optional icon, label, optional detail, chevron
//     <SwitchRow ... />              a row with a label, an optional line under it and a switch
//   </ListGroup>
//
// Icons are Ionicons names, drawn in the accent colour on a soft tile, the same way the tab bar
// and the Today view draw non-sport icons. No emoji.

export interface ListGroupProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** A card holding rows. Children that are null or false are skipped, so conditional rows work. */
export function ListGroup({ children, style }: ListGroupProps) {
  const { theme } = useTheme();
  const rows = (Array.isArray(children) ? children.flat() : [children]).filter(Boolean);
  return (
    <View
      style={[{
        backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border,
        borderRadius: RADIUS.card, overflow: 'hidden',
      }, style]}>
      {rows.map((row, i) => (
        <View key={i} style={i > 0 ? { borderTopWidth: 1, borderTopColor: theme.border } : undefined}>
          {row}
        </View>
      ))}
    </View>
  );
}

function RowIcon({ name }: { name: keyof typeof Ionicons.glyphMap }) {
  const { theme } = useTheme();
  return (
    <View
      style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: theme.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden>
      <Ionicons name={name} size={18} color={theme.accentText} />
    </View>
  );
}

export interface ListRowProps {
  label: string;
  /** A second, quieter line under the label. */
  detail?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  /** Without it the row is plain text (a status line) and has no chevron. */
  onPress?: () => void;
  /** Drawn on the right in place of the chevron (a tick, a value). */
  right?: ReactNode;
  /** A selected row (a picked option) gets the active fill. */
  selected?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export function ListRow({ label, detail, icon, onPress, right, selected, accessibilityLabel, accessibilityHint }: ListRowProps) {
  const { theme } = useTheme();
  const body = (
    <>
      {icon && <RowIcon name={icon} />}
      <View style={{ flex: 1 }}>
        <T variant="body" weight="semi">{label}</T>
        {detail ? <T variant="small" tone="secondary" style={{ marginTop: 1 }}>{detail}</T> : null}
      </View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={theme.textMuted} /> : null)}
    </>
  );
  const box: ViewStyle = {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52,
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: selected ? theme.surfaceActive : 'transparent',
  };
  if (!onPress) {
    return <View style={box} accessible accessibilityLabel={accessibilityLabel ?? (detail ? `${label}. ${detail}` : label)}>{body}</View>;
  }
  return (
    <TouchableOpacity
      style={box}
      activeOpacity={0.7}
      onPress={() => { Haptics.selectionAsync(); onPress(); }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (detail ? `${label}. ${detail}` : label)}
      accessibilityHint={accessibilityHint}
      accessibilityState={selected !== undefined ? { selected } : undefined}>
      {body}
    </TouchableOpacity>
  );
}

export interface SwitchRowProps {
  label: string;
  detail?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel?: string;
}

export function SwitchRow({ label, detail, icon, value, onValueChange, accessibilityLabel }: SwitchRowProps) {
  const { theme } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 16, paddingVertical: 12 }}>
      {icon && <RowIcon name={icon} />}
      {/* The label takes the remaining width and wraps, so a long string never pushes the switch off. */}
      <View style={{ flex: 1 }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <T variant="body" weight="semi">{label}</T>
        {detail ? <T variant="small" tone="secondary" style={{ marginTop: 1 }}>{detail}</T> : null}
      </View>
      <Switch
        style={{ flexShrink: 0 }}
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.borderStrong, true: theme.accent }}
        thumbColor="#fff"
        accessibilityLabel={accessibilityLabel ?? (detail ? `${label}. ${detail}` : label)}
      />
    </View>
  );
}
