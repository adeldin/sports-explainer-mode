import { ReactNode } from 'react';
import { View, TextInput, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../lib/theme';
import { T, FONT, RADIUS, withAlpha } from '../ui2';

// Small presentational helpers shared by the Coach's Corner explorers (Formations, Coach Speak,
// Stat Geek). Built only from ui2 parts and theme tokens so the explorers read as the same app as
// the Live tab. Coach's Corner only; nothing here is a general ui2 part.

/** The search box at the top of Coach Speak and Stat Geek. No autocorrect, a clear button while
 *  typing on iPhone, and the keyboard's key reads "search". */
export function SearchField({ value, onChangeText, placeholder, style }: {
  value: string;
  onChangeText: (s: string) => void;
  placeholder: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  return (
    <View style={[{
      flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 46,
      backgroundColor: theme.surface, borderRadius: RADIUS.pill, borderWidth: 1, borderColor: theme.borderStrong,
      paddingHorizontal: 14,
    }, style]}>
      <Ionicons name="search" size={17} color={theme.textMuted} />
      <TextInput
        style={{ flex: 1, color: theme.textPrimary, fontFamily: FONT.textMedium, fontSize: 15, paddingVertical: 11 }}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        clearButtonMode="while-editing"
        accessibilityLabel={placeholder}
      />
    </View>
  );
}

/** An eyebrow label over a paragraph ("WHAT IT MEANS", "WHY IT MATTERS"). */
export function Field({ label, children }: { label: string; children: string }) {
  return (
    <View style={{ gap: 3 }}>
      <T variant="eyebrow" tone="muted">{label}</T>
      <T variant="body" tone="secondary" style={{ fontSize: 14.5, lineHeight: 21 }}>{children}</T>
    </View>
  );
}

/** A quote set apart as speech: an orange bar down its left side, the label, the line in italics.
 *  Used for "YOU'LL HEAR" (Coach Speak) and "SOUNDS LIKE" (Stat Geek). */
export function Quote({ label, children }: { label: string; children: string }) {
  const { theme } = useTheme();
  return (
    <View style={{ marginTop: 4, paddingLeft: 12, borderLeftWidth: 3, borderLeftColor: theme.accent, gap: 3 }}>
      <T variant="eyebrow" tone="accent">{label}</T>
      <T variant="body" style={{ fontSize: 14.5, lineHeight: 21, fontStyle: 'italic' }}>{children}</T>
    </View>
  );
}

/** A tick box row for the Stat Geek filter and sort panels. Light haptic tick on every tap. */
export function CheckRow({ label, checked, count, onPress, radio }: {
  label: string;
  checked: boolean;
  count?: number;
  onPress: () => void;
  /** One-of-many (the sort list) instead of a tick box. */
  radio?: boolean;
}) {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      onPress={() => { Haptics.selectionAsync(); onPress(); }}
      activeOpacity={0.7}
      accessibilityRole={radio ? 'radio' : 'checkbox'}
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 }}>
      <View style={{
        width: 22, height: 22, borderRadius: radio ? 11 : 7, borderWidth: 1.5,
        borderColor: checked ? theme.accent : theme.borderStrong,
        backgroundColor: checked ? theme.accent : 'transparent',
        alignItems: 'center', justifyContent: 'center',
      }}>
        {checked && <Ionicons name="checkmark" size={15} color={theme.onAccent} />}
      </View>
      <T variant="body" weight="semi" style={{ flex: 1 }}>{label}</T>
      {count !== undefined && <T variant="small" tone="muted" tabular>{String(count)}</T>}
    </TouchableOpacity>
  );
}

/** A soft round badge holding a non-sport icon (piece tiles, the Today's Call card). */
export function IconBadge({ name, size = 22, tone = 'accent' }: {
  name: keyof typeof Ionicons.glyphMap;
  size?: number;
  tone?: 'accent' | 'marker';
}) {
  const { theme } = useTheme();
  const c = tone === 'marker' ? theme.marker : theme.accent;
  const box = size + 20;
  return (
    <View style={{
      width: box, height: box, borderRadius: box / 2, alignItems: 'center', justifyContent: 'center',
      backgroundColor: withAlpha(c, 0.16),
    }}>
      <Ionicons name={name} size={size} color={tone === 'marker' ? theme.markerText : theme.accentText} />
    </View>
  );
}

/** A wrapping row of pills (formation tabs, Coach Speak categories). */
export function PillRow({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;
}
