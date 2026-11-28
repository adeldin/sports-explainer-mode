import type { ReactNode } from 'react';
import { ImageBackground, View, StyleProp, ViewStyle, ImageSourcePropType } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { darkTheme } from '../../lib/theme';
import { UI_STRINGS } from '../../lib/strings';
import type { Language, Sport } from '../../lib/api';
import type { ScoreHeader, SummaryTeam } from '../../lib/gameSummary';
import { T, RADIUS, withAlpha } from '../ui2';
import { teamColors } from './teamColor';

// The score as a poster: a stadium photo under a dark gradient, team colour bars, the huge score,
// a centre label ("Final", "Q4 7:20", "Halftime") and the score by period (baseball: by
// inning, then R H E). Sports without a photo get a plain dark gradient. The poster is dark
// in BOTH themes, so its text always uses the dark ("night game") tokens.
// Reference: the approved demo's .poster, .duel and .linescore (~/Desktop/sportswise-next).

// eslint-disable-next-line @typescript-eslint/no-require-imports
const FOOTBALL_PHOTO: ImageSourcePropType = require('../../assets/posters/football.jpg');
const PHOTOS: Partial<Record<Sport, ImageSourcePropType>> = { nfl: FOOTBALL_PHOTO, cfb: FOOTBALL_PHOTO };

export interface ScorePosterProps {
  header: ScoreHeader;
  sport: Sport;
  /** The state in the middle: "Final", "Q4 7:20", "won at 0:03". Translated by the caller. */
  centerLabel: string;
  language: Language;
  /** Small line at the top. Default: attendance when known. */
  eyebrow?: string;
  /** Draw one cell of the score table in marker yellow (the period that decided it). */
  highlight?: { side: 'away' | 'home'; period: number };
  style?: StyleProp<ViewStyle>;
}

const D = darkTheme; // the poster is always dark

function Side({ team, color, align, losing }: { team: SummaryTeam; color: string; align: 'left' | 'right'; losing: boolean }) {
  const right = align === 'right';
  return (
    <View style={{ flex: 1, minWidth: 0, alignItems: right ? 'flex-end' : 'flex-start', gap: 2 }}>
      <View style={{ flexDirection: right ? 'row-reverse' : 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ width: 10, height: 22, borderRadius: 3, backgroundColor: color }} />
        <T variant="head" style={{ color: D.textPrimary, fontSize: 26, lineHeight: 28, letterSpacing: 1 }}>{team.abbr}</T>
      </View>
      <T variant="score" adjustsFontSizeToFit numberOfLines={1} style={{ color: losing ? D.textMuted : D.textPrimary }}>
        {team.scoreText ?? team.score ?? ''}
      </T>
      {(team.shortName || team.record) ? (
        <T variant="small" numberOfLines={1} style={{ color: D.textSecondary, fontSize: 12, lineHeight: 16 }}>
          {[team.shortName, team.record].filter(Boolean).join(' · ')}
        </T>
      ) : null}
    </View>
  );
}

export default function ScorePoster({ header, sport, centerLabel, language, eyebrow, highlight, style }: ScorePosterProps) {
  const S = UI_STRINGS[language];
  const { away, home } = header;
  const colors = teamColors(away, home, 'dark', { away: D.textSecondary, home: D.textMuted });
  const final = header.completed;
  const awayLoses = final && away.score !== null && home.score !== null && away.score < home.score;
  const homeLoses = final && away.score !== null && home.score !== null && home.score < away.score;
  const top = eyebrow ?? (header.attendance ? S.psAttendance.replace('{n}', header.attendance.toLocaleString()) : '');
  const photo = PHOTOS[sport];
  const cols = header.periodLabels;
  // Baseball ends the table with R H E (runs, hits, errors) instead of one total column.
  const rhe = away.hits !== undefined && home.hits !== undefined;
  const totals = (t: SummaryTeam) => (rhe
    ? [{ k: 'r', v: t.score }, { k: 'h', v: t.hits ?? null }, { k: 'e', v: t.errors ?? null }]
    : [{ k: 't', v: t.score }]);
  const totalHeads = rhe ? [S.psRuns, S.psHits, S.psErrors] : [S.psTotal];

  const body = (
    <>
      <LinearGradient
        colors={[withAlpha(D.background, 0.62), withAlpha(D.background, 0.92)]}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
      />
      <View style={{ paddingTop: 18, paddingHorizontal: 16, paddingBottom: 14 }}>
        {top ? <T variant="eyebrow" style={{ color: D.textSecondary }}>{top}</T> : null}
        <View
          style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 10 }}
          accessible
          accessibilityLabel={`${away.name} ${away.scoreText ?? away.score ?? ''}, ${home.name} ${home.scoreText ?? home.score ?? ''}. ${centerLabel}`}>
          <Side team={away} color={colors.away} align="left" losing={awayLoses} />
          <T variant="head" numberOfLines={2} style={{ color: D.markerText, fontSize: 15, lineHeight: 17, letterSpacing: 1.5, paddingBottom: 30, textAlign: 'center', maxWidth: 96 }}>
            {centerLabel}
          </T>
          <Side team={home} color={colors.home} align="right" losing={homeLoses} />
        </View>

        {cols.length > 0 && (
          <View style={{ marginTop: 14 }} accessible accessibilityLabel={`${S.psByPeriod}. ${[away, home].map(t =>
            `${t.abbr} ${t.periods.map(p => p ?? '-').join(', ')}, ${totals(t).map((x, i) => `${totalHeads[i]} ${x.v ?? ''}`).join(', ')}`).join('. ')}`}>
            <View style={{ flexDirection: 'row', paddingVertical: 4 }}>
              <View style={{ flex: 1.4 }} />
              {cols.map(c => <Cell key={c} head>{c}</Cell>)}
              {totalHeads.map(h => <Cell key={`h-${h}`} head>{h}</Cell>)}
            </View>
            {[away, home].map(t => (
              <View key={t.side} style={{ flexDirection: 'row', paddingVertical: 5, borderTopWidth: 1, borderTopColor: withAlpha(D.textPrimary, 0.12) }}>
                <T variant="small" weight="bold" style={{ flex: 1.4, color: D.textPrimary, fontSize: 13 }}>{t.abbr}</T>
                {cols.map((c, i) => (
                  <Cell key={c} hot={highlight?.side === t.side && highlight.period === i + 1}>{t.periods[i] ?? '-'}</Cell>
                ))}
                {totals(t).map(x => <Cell key={x.k} total>{x.v ?? '-'}</Cell>)}
              </View>
            ))}
          </View>
        )}
      </View>
    </>
  );

  const frame: ViewStyle = { borderRadius: RADIUS.poster, overflow: 'hidden', backgroundColor: D.background };
  return photo ? (
    <ImageBackground source={photo} resizeMode="cover" imageStyle={{ borderRadius: RADIUS.poster }} style={[frame, style]}>
      {body}
    </ImageBackground>
  ) : (
    <View style={[frame, style]}>
      <LinearGradient
        colors={[D.surfaceAlt, D.background]}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
      />
      {body}
    </View>
  );
}

function Cell({ children, head, total, hot }: { children: ReactNode; head?: boolean; total?: boolean; hot?: boolean }) {
  return (
    <T
      variant={head ? 'eyebrow' : 'small'}
      tabular
      weight={total || hot ? 'bold' : 'medium'}
      style={{
        flex: 1, textAlign: 'center', fontSize: head ? 11 : 13,
        letterSpacing: head ? 0.8 : 0,
        color: hot ? D.markerText : head ? D.textSecondary : total ? D.textPrimary : withAlpha(D.textPrimary, 0.85),
      }}>
      {children}
    </T>
  );
}
