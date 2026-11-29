import { TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../lib/theme';
import T from './T';

// A quiet text link in the accent colour: an optional Ionicons mark before the label and a drawn
// chevron after it (in place of the old text arrows). For secondary "go somewhere" actions under a
// primary Cta, and for small "show all" style links. The caller owns haptics in onPress.
export interface TextLinkProps {
  label: string;
  onPress: () => void;
  /** An Ionicons name drawn before the label. */
  icon?: keyof typeof Ionicons.glyphMap;
  /** Default true: a chevron after the label. */
  chevron?: boolean;
  /** 'center' (default) or 'start'. */
  align?: 'center' | 'start';
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export default function TextLink({ label, onPress, icon, chevron = true, align = 'center', accessibilityLabel, style }: TextLinkProps) {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={[{
        flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 10,
        alignSelf: align === 'center' ? 'stretch' : 'flex-start',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
      }, style]}>
      {icon && <Ionicons name={icon} size={16} color={theme.accentText} />}
      <T variant="small" weight="bold" tone="accent" style={{ flexShrink: 1, textAlign: align === 'center' ? 'center' : 'left' }}>{label}</T>
      {chevron && <Ionicons name="chevron-forward" size={15} color={theme.accentText} />}
    </TouchableOpacity>
  );
}
