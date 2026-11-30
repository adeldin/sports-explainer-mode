import { useState } from 'react';
import { View, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../lib/theme';
import { UI_STRINGS, UIStrings } from '../../lib/strings';
import type { Language, Sport } from '../../lib/api';
import type { LeaderCategory, PlayerLeader, SummaryTeam } from '../../lib/gameSummary';
import { playerStatNote } from '../../lib/statNotes';
import { Card, T, WhyMark, RADIUS, withAlpha } from '../ui2';
import { teamColors } from './teamColor';

// Players: one block per leader (name, team, role) with stat chips, value over label. A label
// can mean different things by role (baseball's H, R, BB and K are allowed by a pitcher), so the
// decode is looked up with the leader's category. Tapping a
// chip decodes it underneath (lib/statNotes.ts); one chip open at a time per player.
// Reference: the approved demo's .player, .chips, .chipb and .decode (~/Desktop/sportswise-next).

export interface PlayersPanelProps {
  leaders: PlayerLeader[];
  away: SummaryTeam;
  home: SummaryTeam;
  sport: Sport;
  language: Language;
  /** A line above the list ("These are the live lines so far"). */
  note?: string;
  /** Called when a stat chip is decoded (opened, not closed). */
  onDecode?: () => void;
  style?: StyleProp<ViewStyle>;
}

const ROLE: Record<LeaderCategory, keyof UIStrings> = {
  passing: 'ldPassing', rushing: 'ldRushing', receiving: 'ldReceiving',
  points: 'ldPoints', rebounds: 'ldRebounds', assists: 'ldAssists',
  goals: 'ldGoals', goalie: 'ldGoalie', batting: 'ldBatting', starter: 'ldStarter', relief: 'ldRelief',
  ownGoal: 'ldOwnGoal', keeper: 'ldKeeper',
};

export default function PlayersPanel({ leaders, away, home, sport, language, note, onDecode, style }: PlayersPanelProps) {
  const { theme } = useTheme();
  const S = UI_STRINGS[language];
  // Open chip per player block: key `${athleteId}|${category}` -> stat label.
  const [open, setOpen] = useState<Record<string, string | undefined>>({});
  if (!leaders.length) return null;
  const colors = teamColors(away, home, theme.mode, { away: theme.textSecondary, home: theme.textMuted });

  return (
    <Card style={style}>
      {note ? <T variant="small" style={{ marginBottom: 4, fontSize: 12.5 }}>{note}</T> : null}
      {leaders.map((pl, i) => {
        const key = `${pl.athleteId}|${pl.category}`;
        const role = (S[ROLE[pl.category]] as string).toUpperCase();
        const chosen = open[key];
        const chosenStat = pl.stats.find(s => s.label === chosen);
        const meaning = chosen ? playerStatNote(sport, chosen, pl.category) : null;
        return (
          <View key={key} style={{ paddingVertical: 14, paddingHorizontal: 2, borderTopWidth: i ? 1 : 0, borderTopColor: theme.border }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }} accessible
              accessibilityRole="header" accessibilityLabel={`${pl.name}, ${pl.teamAbbr}, ${role}`}>
              <T variant="body" weight="bold" numberOfLines={1} style={{ flex: 1, fontSize: 16 }}>{pl.name}</T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: pl.side === 'home' ? colors.home : colors.away }} />
                <T variant="eyebrow" style={{ fontSize: 11.5, letterSpacing: 0.9 }}>{`${pl.teamAbbr} · ${role}`}</T>
              </View>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 9 }}>
              {pl.stats.map(s => {
                const on = chosen === s.label;
                const can = !!playerStatNote(sport, s.label, pl.category);
                return (
                  <TouchableOpacity
                    key={s.label}
                    activeOpacity={0.75}
                    disabled={!can}
                    onPress={() => { Haptics.selectionAsync(); setOpen(o => ({ ...o, [key]: on ? undefined : s.label })); if (!on) onDecode?.(); }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on, disabled: !can }}
                    accessibilityLabel={S.plChipA11y.replace('{label}', s.label).replace('{value}', s.value)}
                    style={{
                      minWidth: 58, paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.chip,
                      borderWidth: on ? 2 : 1, borderColor: on ? theme.marker : theme.border,
                      backgroundColor: on ? withAlpha(theme.marker, 0.12) : theme.background,
                    }}>
                    <T variant="head" tabular style={{ fontSize: 22, lineHeight: 23 }}>{s.value}</T>
                    {can ? (
                      <WhyMark variant="eyebrow" tone="secondary">{s.label}</WhyMark>
                    ) : (
                      <T variant="eyebrow" style={{ fontSize: 10.5, letterSpacing: 0.8 }}>{s.label}</T>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
            <View style={{ marginTop: 9, minHeight: 22 }} accessibilityLiveRegion="polite">
              {meaning && chosenStat ? (
                <T variant="body" style={{ fontSize: 14, lineHeight: 20 }}>
                  <T variant="body" weight="bold" tone="marker" style={{ fontSize: 14, lineHeight: 20 }}>{`${chosenStat.value} ${chosenStat.label}. `}</T>
                  {meaning}
                </T>
              ) : (
                <T variant="small" style={{ fontSize: 12.5 }}>{S.plHint}</T>
              )}
            </View>
          </View>
        );
      })}
    </Card>
  );
}

