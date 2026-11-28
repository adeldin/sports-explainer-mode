import { StyleProp, ViewStyle } from 'react-native';
import type { Level, Language } from '../../lib/api';
import { UI_STRINGS } from '../../lib/strings';
import Segments, { SegmentOption } from './Segments';

// The explanation level choice, drawn as Segments. It uses the app's REAL four levels and their
// existing translated labels from lib/strings.ts (Rookie, Beginner, Intermediate, Expert in
// English), the same labels Settings and onboarding show. No new level names are introduced here.
export const LEVEL_ORDER: Level[] = ['kid', 'beginner', 'intermediate', 'expert'];

export interface LevelPillsProps {
  value: Level;
  onChange: (level: Level) => void;
  language: Language;
  style?: StyleProp<ViewStyle>;
}

export default function LevelPills({ value, onChange, language, style }: LevelPillsProps) {
  const S = UI_STRINGS[language] ?? UI_STRINGS.en;
  const label: Record<Level, string> = {
    kid: S.lvlKid, beginner: S.lvlBeginner, intermediate: S.lvlInter, expert: S.lvlExpert,
  };
  const options: SegmentOption<Level>[] = LEVEL_ORDER.map(k => ({ key: k, label: label[k] }));
  return (
    <Segments
      options={options}
      value={value}
      onChange={onChange}
      accessibilityLabel={S.secExpertise}
      style={style}
    />
  );
}
