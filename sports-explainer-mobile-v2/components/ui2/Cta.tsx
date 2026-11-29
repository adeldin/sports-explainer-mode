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
  /** 'accent' (default) is the orange primary action. 'quiet' is a secondary action on the same
   *  pill: surface fill, border, primary text (Reset, Skip-like choices next to a primary). */
  tone?: 'accent' | 'quiet';
  /** Default true: a light tap on press. False where the button replaced one that had no haptic,
   *  so moving an old button onto Cta does not change how it feels. */
  haptic?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

export default function Cta({ label, onPress, icon, disabled, loading, size = 'md', tone = 'accent', haptic = true, accessibilityLabel, accessibilityHint, style }: CtaProps) {
  const { theme } = useTheme();
  const off = disabled || loading;
  const lg = size === 'lg';
  const quiet = tone === 'quiet';
  const fg = quiet ? theme.textPrimary : theme.onAccent;
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={off}
      onPress={() => { if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      style={[{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        alignSelf: lg ? 'stretch' : 'flex-start',
        minHeight: lg ? 52 : 44, paddingHorizontal: lg ? 24 : 18,
        borderRadius: RADIUS.pill, backgroundColor: quiet ? theme.surface : theme.accent, opacity: disabled ? 0.45 : 1,
      }, quiet && { borderWidth: 1, borderColor: theme.borderStrong }, style]}>
      {loading
        ? <ActivityIndicator color={fg} />
        : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {icon && <Ionicons name={icon} size={lg ? 19 : 17} color={fg} />}
            <T variant="body" tone={quiet ? 'primary' : 'onAccent'} style={{ fontFamily: FONT.textBold, fontSize: lg ? 16 : 15 }} numberOfLines={1}>{label}</T>
          </View>
        )}
    </TouchableOpacity>
  );
}
