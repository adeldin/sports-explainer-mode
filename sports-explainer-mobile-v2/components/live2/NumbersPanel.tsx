import { useState } from 'react';
import { View, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../lib/theme';
import { UI_STRINGS, UIStrings } from '../../lib/strings';
import type { Language, Sport } from '../../lib/api';
import type { SummaryTeam, TeamStatKey, TeamStatRow } from '../../lib/gameSummary';
import { teamStatNote } from '../../lib/statNotes';
import { Card, T, WhyMark, CoachNote, Cta } from '../ui2';
import { teamColors } from './teamColor';

// Numbers: the team stats side by side. Each row shows both values, the stat's name with the
// marker underline (the coach can explain it), and two bars growing out from the centre. A tap
// opens the fixed definition under the row (lib/statNotes.ts) and, when the caller passes onAsk,
// a button that asks the coach why this number mattered in this game. One row open at a time.
// Reference: the approved demo's .stat, .bars, .note and .legend (~/Desktop/sportswise-next).

export interface NumbersPanelProps {
  stats: TeamStatRow[];
  away: SummaryTeam;
  home: SummaryTeam;
  sport: Sport;
  language: Language;
  /** Sends a ready-made question through the normal ask flow. Without it, no button. */
  onAsk?: (question: string) => void;
  /** A line above the legend ("These are the live numbers so far"). */
  note?: string;
  /** Called when a row's definition is opened (not when it is closed). */
  onNoteOpen?: (key: TeamStatKey) => void;
  style?: StyleProp<ViewStyle>;
}

const LABEL: Record<TeamStatKey, keyof UIStrings> = {
  totalYards: 'stTotalYards',
  yardsPerPlay: 'stYardsPerPlay',
  thirdDownEff: 'stThirdDowns',
  rushingYards: 'stRushingYards',
  netPassingYards: 'stPassingYards',
  totalPenaltiesYards: 'stPenalties',
  sacksYardsLost: 'stTimesSacked',
  turnovers: 'stTurnovers',
  possessionTime: 'stPossession',
  fieldGoalPct: 'stFgPct',
  threePointFieldGoalPct: 'st3pPct',
  freeThrowPct: 'stFtPct',
  totalRebounds: 'stRebounds',
  assists: 'stAssists',
  pointsInPaint: 'stPaint',
  fastBreakPoints: 'stFastBreak',
  largestLead: 'stLargestLead',
  shotsOnGoal: 'stShotsOnGoal',
  powerPlay: 'stPowerPlay',
  faceoffPct: 'stFaceoffPct',
  hockeyHits: 'stHockeyHits',
  blockedShots: 'stBlockedShots',
  penaltyMinutes: 'stPenaltyMinutes',
  giveaways: 'stGiveaways',
  takeaways: 'stTakeaways',
  baseHits: 'stBaseHits',
  errors: 'stErrors',
  leftOnBase: 'stLeftOnBase',
  battingStrikeouts: 'stStrikeouts',
  walks: 'stWalks',
  homeRuns: 'stHomeRuns',
  risp: 'stRisp',
  possessionPct: 'stBallPossession',
  totalShots: 'stShots',
  shotsOnTarget: 'stShotsOnTarget',
  corners: 'stCorners',
  fouls: 'stFouls',
  offsides: 'stOffsides',
  yellowCards: 'stYellowCards',
  redCards: 'stRedCards',
  saves: 'stSaves',
};

export function statLabel(S: UIStrings, row: TeamStatRow): string {
  return (S[LABEL[row.key]] as string) || row.label;
}

export default function NumbersPanel({ stats, away, home, sport, language, onAsk, note, onNoteOpen, style }: NumbersPanelProps) {
  const { theme } = useTheme();
  const S = UI_STRINGS[language];
  const [open, setOpen] = useState<TeamStatKey | null>(null);
  if (!stats.length) return null;
  const colors = teamColors(away, home, theme.mode, { away: theme.textSecondary, home: theme.textMuted });

  return (
    <Card style={style}>
      {note ? <T variant="small" style={{ marginBottom: 10, fontSize: 12.5 }}>{note}</T> : null}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 2, paddingBottom: 4 }}
        accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {[{ t: away, c: colors.away }, { t: home, c: colors.home }].map(({ t, c }, i) => (
          <View key={t.side} style={{ flexDirection: i ? 'row-reverse' : 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: c }} />
            <T variant="head" style={{ fontSize: 16, lineHeight: 18, letterSpacing: 1 }}>{t.abbr}</T>
          </View>
        ))}
      </View>

      {stats.map((row, i) => {
        const label = statLabel(S, row);
        const isOpen = open === row.key;
        const max = Math.max(row.awayValue, row.homeValue) || 1;
        const awayLeads = row.lowerIsBetter ? row.awayValue < row.homeValue : row.awayValue > row.homeValue;
        const homeLeads = row.lowerIsBetter ? row.homeValue < row.awayValue : row.homeValue > row.awayValue;
        const definition = teamStatNote(sport, row.key);
        const question = S.nbAskQ
          .replace('{stat}', label).replace('{away}', away.shortName || away.abbr).replace('{av}', row.away)
          .replace('{home}', home.shortName || home.abbr).replace('{hv}', row.home);
        return (
          <View key={row.key} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: theme.border }}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => { Haptics.selectionAsync(); setOpen(isOpen ? null : row.key); if (!isOpen && definition) onNoteOpen?.(row.key); }}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              accessibilityLabel={S.nbRowA11y.replace('{stat}', label).replace('{away}', away.abbr).replace('{av}', row.away).replace('{home}', home.abbr).replace('{hv}', row.home)}
              accessibilityHint={definition ? S.nbRowHint : undefined}
              style={{ paddingVertical: 12, paddingHorizontal: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <T variant="head" tabular tone={awayLeads ? 'primary' : 'secondary'} style={{ width: 72, fontSize: 26, lineHeight: 28 }} numberOfLines={1} adjustsFontSizeToFit>
                  {row.away}
                </T>
                <View style={{ flex: 1, alignItems: 'center' }}>
                  <WhyMark variant="small" style={{ alignSelf: 'center' }}>{label}</WhyMark>
                </View>
                <T variant="head" tabular tone={homeLeads ? 'primary' : 'secondary'} style={{ width: 72, fontSize: 26, lineHeight: 28, textAlign: 'right' }} numberOfLines={1} adjustsFontSizeToFit>
                  {row.home}
                </T>
              </View>
              <View style={{ flexDirection: 'row', gap: 4, marginTop: 6 }}>
                <Bar pct={row.awayValue / max} color={colors.away} track={theme.surfaceAlt} fromRight />
                <Bar pct={row.homeValue / max} color={colors.home} track={theme.surfaceAlt} />
              </View>
            </TouchableOpacity>
            {isOpen && definition ? (
              <CoachNote
                lead={label}
                style={{ marginBottom: 12, marginHorizontal: 2 }}
                footer={onAsk ? (
                  <Cta label={S.nbAsk} icon="chatbubble-ellipses" onPress={() => onAsk(question)} style={{ marginTop: 8 }} />
                ) : undefined}>
                {definition}
              </CoachNote>
            ) : null}
          </View>
        );
      })}
    </Card>
  );
}

function Bar({ pct, color, track, fromRight }: { pct: number; color: string; track: string; fromRight?: boolean }) {
  const w = `${Math.round(Math.max(0, Math.min(1, pct)) * 100)}%` as const;
  return (
    <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: track, overflow: 'hidden', flexDirection: 'row', justifyContent: fromRight ? 'flex-end' : 'flex-start' }}>
      <View style={{ width: w, height: '100%', borderRadius: 3, backgroundColor: color }} />
    </View>
  );
}
