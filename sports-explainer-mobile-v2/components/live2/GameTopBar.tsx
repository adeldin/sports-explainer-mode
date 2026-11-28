import type { ReactNode } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../lib/theme';
import { UI_STRINGS } from '../../lib/strings';
import type { Language } from '../../lib/api';
import { T, RADIUS } from '../ui2';

// The Game view's top bar: a back control to Today on the left, a small eyebrow in the middle
// (the matchup), and whatever the caller puts on the right (the camera button). Presentational.
export interface GameTopBarProps {
  onBack: () => void;
  eyebrow?: string;
  language: Language;
  right?: ReactNode;
}

export default function GameTopBar({ onBack, eyebrow, language, right }: GameTopBarProps) {
  const { theme } = useTheme();
  const S = UI_STRINGS[language];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 10 }}>
      <TouchableOpacity
        onPress={onBack}
        activeOpacity={0.75}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel={S.gvBackA11y}
        style={{
          flexDirection: 'row', alignItems: 'center', gap: 2, paddingLeft: 6, paddingRight: 12, height: 38,
          borderRadius: RADIUS.pill, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.borderStrong,
        }}>
        <Ionicons name="chevron-back" size={20} color={theme.textPrimary} />
        <T variant="small" weight="bold" tone="primary">{S.gvBack}</T>
      </TouchableOpacity>
      <T variant="eyebrow" numberOfLines={1} style={{ flex: 1, textAlign: 'center' }}>{eyebrow ?? ''}</T>
      {right ?? <View style={{ width: 38 }} />}
    </View>
  );
}
