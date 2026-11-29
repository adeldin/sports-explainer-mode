import type { ReactNode } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../lib/theme';
import T from './T';
import { RADIUS } from './tokens';

// The top bar of a page pushed inside a tab (My Sports inside Settings, for example): a back pill
// on the left, the page title in the display face in the middle, and an optional slot on the right.
// Same back pill as the Live tab's Game view. Callers pass translated words.
export interface PageTopBarProps {
  title: string;
  onBack: () => void;
  /** The word on the back pill ("Back"). */
  backLabel: string;
  /** Spoken label for the back pill. Default backLabel. */
  backAccessibilityLabel?: string;
  right?: ReactNode;
}

export default function PageTopBar({ title, onBack, backLabel, backAccessibilityLabel, right }: PageTopBarProps) {
  const { theme } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12 }}>
      <View style={{ flex: 1, alignItems: 'flex-start' }}>
        <TouchableOpacity
          onPress={() => { Haptics.selectionAsync(); onBack(); }}
          activeOpacity={0.75}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={backAccessibilityLabel ?? backLabel}
          style={{
            flexDirection: 'row', alignItems: 'center', gap: 2, paddingLeft: 6, paddingRight: 12, height: 38,
            borderRadius: RADIUS.pill, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.borderStrong,
          }}>
          <Ionicons name="chevron-back" size={20} color={theme.textPrimary} />
          <T variant="small" weight="bold" tone="primary">{backLabel}</T>
        </TouchableOpacity>
      </View>
      <T variant="head" accessibilityRole="header" numberOfLines={1} style={{ fontSize: 28, lineHeight: 30 }}>{title}</T>
      <View style={{ flex: 1, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}
