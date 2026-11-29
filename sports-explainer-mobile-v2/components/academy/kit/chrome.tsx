import { ReactNode } from 'react';
import { View, ScrollView, TouchableOpacity, ActivityIndicator, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../lib/theme';
import type { Level } from '../../../lib/api';
import { T, Card, Pill, Cta, Segments, RADIUS, FONT, withAlpha } from '../../ui2';
import { MarkerCircle } from '../../ui2/CoachNote';
import { FE } from '../../FieldEngine';
import { GOOD, BAD } from './badges';

// The 2.0 game chrome every Academy game and Coach's Corner piece shares. Each part keeps the exact
// props of the 1.x part it replaces (FieldEngine's ScenarioPills, DifficultyTabs, VerdictCard and
// NextButton), so a game switches by changing one import line and none of its logic moves.
// The field and court drawings themselves stay in FieldEngine, unchanged.

// ── Scenario pills ─────────────────────────────────────────────────────────
// Unselected pills are neutral; the picked one is filled orange (a selected filter is filled).
export function ScenarioPills<K extends string>({ items, currentKey, onSelect, wrap = false }: {
  items: { key: K; name: string }[]; currentKey: K; onSelect: (key: K) => void; wrap?: boolean;
}) {
  const pills = items.map(it => {
    const on = it.key === currentKey;
    return (
      <Pill
        key={it.key}
        label={it.name}
        tone={on ? 'accent' : 'neutral'}
        active={on}
        onPress={() => onSelect(it.key)}
      />
    );
  });
  if (wrap) return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{pills}</View>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 2 }}>
      {pills}
    </ScrollView>
  );
}

// ── Depth tabs ─────────────────────────────────────────────────────────────
// Re-read the same explanation at another depth. Local to the card: never the app-wide level.
// Game content is English only, so these four names are English too ('kid' shows as Rookie).
const DEPTHS: { key: Level; label: string }[] = [
  { key: 'kid', label: 'Rookie' },
  { key: 'beginner', label: 'Beginner' },
  { key: 'intermediate', label: 'Intermediate' },
  { key: 'expert', label: 'Expert' },
];

export function DifficultyTabs({ level, onSelect, compact = false }: { level: Level; onSelect: (l: Level) => void; compact?: boolean }) {
  return (
    <Segments
      options={DEPTHS}
      value={level}
      onChange={onSelect}
      compact
      accessibilityLabel="Explanation depth"
      style={{ marginVertical: compact ? 6 : 10 }}
    />
  );
}

// ── Result tag ─────────────────────────────────────────────────────────────
// A small chip: green for right, red for wrong, neutral for the tier. Light chip, dark text, so it
// reads on both themes (the same fixed chip colours the 1.x card used).
export function ResultTag({ text, kind }: { text: string; kind: 'good' | 'bad' | 'neutral' }) {
  const c = kind === 'good' ? { bg: FE.goodBg, fg: FE.good } : kind === 'bad' ? { bg: FE.badBg, fg: FE.bad } : { bg: FE.modeBg, fg: FE.mode };
  return (
    <View style={{ backgroundColor: c.bg, borderRadius: RADIUS.pill, paddingHorizontal: 10, paddingVertical: 4 }}>
      <T variant="eyebrow" style={{ color: c.fg, letterSpacing: 0.8 }} numberOfLines={1}>{text}</T>
    </View>
  );
}

// ── Explanation card (the 1.x VerdictCard) ────────────────────────────────
// Result tag and tier tag, the ruling as a bold lead next to the marker circle (marker yellow means
// "the coach explains this"), the depth tabs, then the explanation at the picked depth.
// compact (landscape side column): no circle, a one-line title that shrinks to fit, tighter type.
export function VerdictCard({ visible, correct, tagText, modeText, title, level, onSelectLevel, body, compact = false }: {
  visible: boolean; correct: boolean; tagText: string; modeText: string; title: string;
  level: Level; onSelectLevel: (l: Level) => void; body: string; compact?: boolean;
}) {
  if (!visible) return null;
  return (
    <Card padding={compact ? 12 : 16} style={{ marginTop: compact ? 0 : 14, borderRadius: compact ? 18 : RADIUS.card }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: compact ? 6 : 10 }}>
        <ResultTag text={tagText} kind={correct ? 'good' : 'bad'} />
        {!!modeText && <ResultTag text={modeText} kind="neutral" />}
      </View>
      {compact ? (
        <T
          variant="body"
          weight="bold"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          style={{ fontSize: 14.5, lineHeight: 19 }}>
          {title}
        </T>
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <MarkerCircle size={30} />
          <T variant="body" weight="bold" style={{ flex: 1, fontSize: 16, lineHeight: 21 }}>{title}</T>
        </View>
      )}
      <DifficultyTabs level={level} onSelect={onSelectLevel} compact={compact} />
      <T variant={compact ? 'small' : 'body'} tone="secondary" style={compact ? { fontSize: 12.5, lineHeight: 18 } : { fontSize: 14.5, lineHeight: 22 }}>
        {body}
      </T>
    </Card>
  );
}

// ── Next button ────────────────────────────────────────────────────────────
// 'filled' is the orange Cta; 'outline' is the quieter orange-edged pill. A trailing arrow in the
// label is drawn as an icon instead, so labels like "Next board →" keep their wording.
export function NextButton({ visible, label, onPress, variant = 'outline', style }: {
  visible: boolean; label: string; onPress: () => void; variant?: 'outline' | 'filled'; style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  if (!visible) return null;
  const arrow = /\s*→\s*$/.test(label);
  const text = label.replace(/\s*→\s*$/, '');
  if (variant === 'filled') {
    return <Cta label={text} icon={arrow ? 'arrow-forward' : undefined} onPress={onPress} style={[{ minHeight: 42 }, style]} />;
  }
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={text}
      style={[{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, alignSelf: 'flex-start',
        minHeight: 38, paddingHorizontal: 16, borderRadius: RADIUS.pill,
        borderWidth: 1.5, borderColor: theme.accent, backgroundColor: withAlpha(theme.accent, 0.08),
      }, style]}>
      <T variant="small" tone="accent" style={{ fontFamily: FONT.textBold }} numberOfLines={1}>{text}</T>
      {arrow && <Ionicons name="arrow-forward" size={15} color={theme.accentText} />}
    </TouchableOpacity>
  );
}

// ── Answer option ──────────────────────────────────────────────────────────
// One answer row. idle: a surface row; correct: green with a tick; wrong: red with a cross;
// dim: faded (the options nobody picked, where a game dims them). `children` replaces the label
// (a crest tile, for example).
export type AnswerState = 'idle' | 'correct' | 'wrong' | 'dim';

export function AnswerOption({ label, state = 'idle', disabled, onPress, children, center, compact, accessibilityLabel, style }: {
  label?: string;
  state?: AnswerState;
  disabled?: boolean;
  onPress: () => void;
  children?: ReactNode;
  center?: boolean;
  compact?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  const judged = state === 'correct' || state === 'wrong';
  const fill = state === 'correct' ? GOOD : state === 'wrong' ? BAD : theme.surface;
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled, selected: judged }}
      style={[{
        flexDirection: 'row', alignItems: 'center', justifyContent: center ? 'center' : 'space-between', gap: 10,
        minHeight: compact ? 44 : 52, paddingHorizontal: compact ? 12 : 16, paddingVertical: compact ? 9 : 13,
        borderRadius: 16, borderWidth: 1.5,
        borderColor: judged ? fill : theme.border, backgroundColor: fill,
        opacity: state === 'dim' ? 0.5 : 1,
      }, style]}>
      {children ?? (
        <T
          variant="body"
          weight="semi"
          style={[{ flexShrink: 1, fontSize: compact ? 14 : 15.5, lineHeight: compact ? 19 : 21 }, center && { textAlign: 'center' }, judged && { color: '#FFFFFF', fontFamily: FONT.textBold }]}>
          {label}
        </T>
      )}
      {judged && !children && (
        <Ionicons name={state === 'correct' ? 'checkmark' : 'close'} size={18} color="#FFFFFF" />
      )}
    </TouchableOpacity>
  );
}

// ── State card ─────────────────────────────────────────────────────────────
// Loading, offline, empty and error states: an icon (or a spinner), the message, and an optional
// action. One look for every game.
export function StateCard({ icon, loading, title, body, actionLabel, onAction, style }: {
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  title?: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  return (
    <Card padding={22} style={[{ alignItems: 'center', gap: 12 }, style]}>
      {loading ? (
        <ActivityIndicator color={theme.accent} />
      ) : icon ? (
        <View style={{ width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: withAlpha(theme.accent, 0.14) }}>
          <Ionicons name={icon} size={26} color={theme.accentText} />
        </View>
      ) : null}
      {!!title && <T variant="title" style={{ textAlign: 'center', fontSize: 19, lineHeight: 24 }}>{title}</T>}
      <T variant="body" tone="secondary" style={{ textAlign: 'center' }}>{body}</T>
      {!!actionLabel && onAction && <Cta label={actionLabel} onPress={onAction} style={{ alignSelf: 'center' }} />}
    </Card>
  );
}

// ── Prompt ─────────────────────────────────────────────────────────────────
// The question line above a game's picture.
export function Prompt({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ marginBottom: 12 }, style]}>
      <T variant="body" weight="bold" style={{ fontSize: 17, lineHeight: 23 }}>{children}</T>
    </View>
  );
}

// ── Countdown bar ──────────────────────────────────────────────────────────
export function TimerTrack({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  return (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: theme.surfaceAlt, overflow: 'hidden', marginBottom: 12 }}>
      {children}
    </View>
  );
}

// ── Call button ────────────────────────────────────────────────────────────
// A piece's decision button ("Call Run", "Go for it", "Review"). Fully round like every 2.0 button.
// `color` keeps a piece's own semantic hue (teal Run beside orange Pass, for example); left out it
// is the orange accent. `stretch` fills the width (the landscape side column).
export function CallButton({ label, onPress, color, disabled, dim, stretch, selected, icon, style, textStyle, accessibilityLabel }: {
  label: string;
  onPress: () => void;
  color?: string;
  disabled?: boolean;
  /** Faded while disabled (after the call). Default: follows `disabled`. */
  dim?: boolean;
  stretch?: boolean;
  /** Drawn with a ring (the call the user made, once revealed). */
  selected?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}) {
  const { theme } = useTheme();
  const bg = color ?? theme.accent;
  const fg = color ? '#FFFFFF' : theme.onAccent;
  const faded = dim ?? disabled;
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled, selected: !!selected }}
      style={[{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
        minHeight: 44, paddingVertical: 9, paddingHorizontal: 20, borderRadius: RADIUS.pill,
        backgroundColor: bg, opacity: faded ? 0.4 : 1,
      }, stretch && { alignSelf: 'stretch' }, selected && { borderWidth: 2.5, borderColor: theme.textPrimary }, style]}>
      {icon && <Ionicons name={icon} size={16} color={fg} />}
      <T variant="body" style={[{ fontFamily: FONT.textBold, fontSize: 14.5, lineHeight: 19, color: fg, textAlign: 'center' }, textStyle]}>{label}</T>
    </TouchableOpacity>
  );
}

// ── Tool button ────────────────────────────────────────────────────────────
// A quiet secondary action (Reset, Replay, Show me): a neutral outlined pill with an optional icon.
export function ToolButton({ label, onPress, icon, disabled, style, accessibilityLabel }: {
  label: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      // A touch area a little larger than the pill: Reset and "watch again" had 8 to 10 points of
      // extra margin in 1.12, lost when they moved to this shared button (parity checklist line 1450).
      hitSlop={10}
      activeOpacity={0.8}
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      style={[{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, alignSelf: 'flex-start',
        minHeight: 38, paddingHorizontal: 14, borderRadius: RADIUS.pill,
        borderWidth: 1, borderColor: theme.borderStrong, backgroundColor: theme.surface, opacity: disabled ? 0.45 : 1,
      }, style]}>
      {icon && <Ionicons name={icon} size={15} color={theme.textSecondary} />}
      <T variant="small" tone="secondary" style={{ fontFamily: FONT.textSemi }} numberOfLines={1}>{label}</T>
    </TouchableOpacity>
  );
}

// ── Readout ────────────────────────────────────────────────────────────────
// Neutral information in a soft pill (a count, a score state, the situation). Never a grade.
// Wraps onto more lines when it must (unlike Pill, which is one line).
export function Readout({ children, icon, oneLine, style }: {
  children: ReactNode;
  icon?: keyof typeof Ionicons.glyphMap;
  oneLine?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  return (
    <View style={[{
      flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
      backgroundColor: theme.surfaceAlt, borderWidth: 1, borderColor: theme.border, borderRadius: RADIUS.pill,
      paddingHorizontal: 12, paddingVertical: 6,
    }, style]}>
      {icon && <Ionicons name={icon} size={14} color={theme.textSecondary} />}
      <T variant="small" tone="secondary" style={{ fontFamily: FONT.textSemi, flexShrink: 1, fontSize: 12.5, lineHeight: 17 }} numberOfLines={oneLine ? 1 : undefined}>
        {children}
      </T>
    </View>
  );
}

// ── Hint ───────────────────────────────────────────────────────────────────
// A small instruction line (what to tap, what happens next), optionally led by an icon.
export function Hint({ children, icon, center, style }: {
  children: ReactNode;
  icon?: keyof typeof Ionicons.glyphMap;
  center?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { theme } = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 6 }, center && { justifyContent: 'center' }, style]}>
      {icon && <Ionicons name={icon} size={14} color={theme.textSecondary} />}
      <T variant="small" tone="secondary" style={[{ flexShrink: 1, fontSize: 12.5, lineHeight: 18 }, center && { textAlign: 'center' }]}>{children}</T>
    </View>
  );
}
