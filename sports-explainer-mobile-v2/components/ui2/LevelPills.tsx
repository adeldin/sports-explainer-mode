import { StyleProp, ViewStyle } from 'react-native';
import type { Level, Language } from '../../lib/api';
import { UI_STRINGS } from '../../lib/strings';
import Segments, { SegmentOption } from './Segments';

// The explanation level choice, drawn as Segments. It uses the app's REAL four levels and their
// existing translated labels from lib/strings.ts (Rookie, Beginner, Intermediate, Expert in
// English), the same labels Settings and onboarding show. No new level names are introduced here.
// The pills use a tighter side padding (8) so the four English names fit a phone-width card (the
// Today hero, the Formations cards) without the last pill running off the edge. Spare room is still
// shared out, so in a wide row (Settings, onboarding) they look as before. The row scrolls sideways
// only when the four names still do not fit at full size (long German or French names, large
// text), so no label is shrunk.
export const LEVEL_ORDER: Level[] = ['kid', 'beginner', 'intermediate', 'expert'];

export interface LevelPillsProps {
  /** null: nothing picked yet (no pill is active), as on the first onboarding step. */
  value: Level | null;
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
      // Segments marks the option whose key equals value; null matches none.
      value={value as Level}
      onChange={onChange}
      accessibilityLabel={S.secExpertise}
      // One text size for all four in every language ("Intermediate" used to shrink to fit).
      scrollable
      pillPadding={8}
      style={style}
    />
  );
}
