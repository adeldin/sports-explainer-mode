import { View, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import type { Level, Language } from '../../lib/api';
import { UI_STRINGS } from '../../lib/strings';
import { useTheme } from '../../lib/theme';
import T from './T';
import { RADIUS } from './tokens';
import { LEVEL_ORDER } from './LevelPills';

// What each level means, shown next to LevelPills wherever a level is picked (Settings and the first
// onboarding step). All four levels with their existing translated one-line descriptions; the picked
// one is in full colour with a tick, the others are quiet. Pass onChange and a tap on a row picks
// that level too (people tap the row they just read); without it the card is only a legend.
// Uses only existing strings (lvlKid ... lvlExpertDesc).
export interface LevelGuideProps {
  value: Level | null;
  language: Language;
  /** A tap on a row picks that level. */
  onChange?: (level: Level) => void;
  style?: StyleProp<ViewStyle>;
}

export default function LevelGuide({ value, language, onChange, style }: LevelGuideProps) {
  const { theme } = useTheme();
  const S = UI_STRINGS[language] ?? UI_STRINGS.en;
  const text: Record<Level, { label: string; desc: string }> = {
    kid: { label: S.lvlKid, desc: S.lvlKidDesc },
    beginner: { label: S.lvlBeginner, desc: S.lvlBeginnerDesc },
    intermediate: { label: S.lvlInter, desc: S.lvlInterDesc },
    expert: { label: S.lvlExpert, desc: S.lvlExpertDesc },
  };
  return (
    <View
      style={[{
        backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border,
        borderRadius: RADIUS.card, paddingHorizontal: 16, paddingVertical: 6,
      }, style]}>
      {LEVEL_ORDER.map((k, i) => {
        const on = k === value;
        const rowStyle: ViewStyle = {
          flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10,
          borderTopWidth: i > 0 ? 1 : 0, borderTopColor: theme.border,
        };
        const inner = (
          <>
            <View style={{ flex: 1 }}>
              <T variant="body" weight="bold" tone={on ? 'primary' : 'secondary'}>{text[k].label}</T>
              <T variant="small" tone={on ? 'secondary' : 'muted'}>{text[k].desc}</T>
            </View>
            {on && <Ionicons name="checkmark-circle" size={22} color={theme.accent} />}
          </>
        );
        if (onChange) {
          return (
            <TouchableOpacity
              key={k}
              activeOpacity={0.7}
              onPress={() => { if (!on) { Haptics.selectionAsync(); onChange(k); } }}
              accessibilityRole="radio"
              accessibilityLabel={`${text[k].label}. ${text[k].desc}`}
              accessibilityState={{ selected: on }}
              style={rowStyle}>
              {inner}
            </TouchableOpacity>
          );
        }
        return (
          <View
            key={k}
            accessible
            accessibilityLabel={`${text[k].label}. ${text[k].desc}`}
            accessibilityState={{ selected: on }}
            style={rowStyle}>
            {inner}
          </View>
        );
      })}
    </View>
  );
}
