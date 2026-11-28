import { ActivityIndicator, TouchableOpacity, View, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../lib/theme';
import T from './T';
import { FONT, RADIUS } from './tokens';

// The primary action: an orange pill button. Orange is for actions and brand only.
export interface CtaProps {
  label: string;
  onPress: () => void;
  /** An Ionicons name drawn before the label. */
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  loading?: boolean;
  /** 'lg' fills the width (a sheet or screen action); 'md' sizes to its label. Default 'md'. */
  size?: 'md' | 'lg';
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

export default function Cta({ label, onPress, icon, disabled, loading, size = 'md', accessibilityLabel, accessibilityHint, style }: CtaProps) {
  const { theme } = useTheme();
  const off = disabled || loading;
  const lg = size === 'lg';
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={off}
      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      style={[{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        alignSelf: lg ? 'stretch' : 'flex-start',
        minHeight: lg ? 52 : 44, paddingHorizontal: lg ? 24 : 18,
        borderRadius: RADIUS.pill, backgroundColor: theme.accent, opacity: disabled ? 0.45 : 1,
      }, style]}>
      {loading
        ? <ActivityIndicator color={theme.onAccent} />
        : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {icon && <Ionicons name={icon} size={lg ? 19 : 17} color={theme.onAccent} />}
            <T variant="body" tone="onAccent" style={{ fontFamily: FONT.textBold, fontSize: lg ? 16 : 15 }} numberOfLines={1}>{label}</T>
          </View>
        )}
    </TouchableOpacity>
  );
}
