import { useState, type ReactNode } from 'react';
import { ImageBackground, View, StyleProp, ViewStyle, ImageSourcePropType } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { darkTheme } from '../../lib/theme';
import { UI_STRINGS } from '../../lib/strings';
import type { Language, Sport } from '../../lib/api';
import type { ScoreHeader, SummaryTeam } from '../../lib/gameSummary';
import { T, RADIUS, withAlpha } from '../ui2';
import { teamColors } from './teamColor';
import { TeamMark } from './TodayHero';

// The score as a poster: a stadium photo under a dark gradient, team colour bars, the huge score,
// a centre label ("Final", "Q4 7:20", "Halftime", soccer's "67'" or "FT (pens)") and the score by
// period (baseball: by inning, then R H E; soccer: by half, then the penalty shootout after the
// total when there was one). Each team's crest shows small after its letters and large and faint
// with its score. Sports without a photo get a plain dark gradient. The poster is dark
// in BOTH themes, so its text always uses the dark ("night game") tokens.
// Reference: the approved demo's .poster, .duel and .linescore (~/Desktop/sportswise-next).

// One night-stadium photo per kind of sport, all made in the same style (empty ground, floodlights,
// dark navy sky, no people, words or logos). Tennis and golf have no Game view, so no photo.
/* eslint-disable @typescript-eslint/no-require-imports */
const PHOTO = {
  football: require('../../assets/posters/football.jpg') as ImageSourcePropType,
  basketball: require('../../assets/posters/basketball.jpg') as ImageSourcePropType,
  hockey: require('../../assets/posters/hockey.jpg') as ImageSourcePropType,
  baseball: require('../../assets/posters/baseball.jpg') as ImageSourcePropType,
  soccer: require('../../assets/posters/soccer.jpg') as ImageSourcePropType,
  rugby: require('../../assets/posters/rugby.jpg') as ImageSourcePropType,
  cricket: require('../../assets/posters/cricket.jpg') as ImageSourcePropType,
};
/* eslint-enable @typescript-eslint/no-require-imports */
const PHOTOS: Partial<Record<Sport, ImageSourcePropType>> = {
  nfl: PHOTO.football, cfb: PHOTO.football,
  nba: PHOTO.basketball, wnba: PHOTO.basketball, cbb: PHOTO.basketball,
  nhl: PHOTO.hockey,
  mlb: PHOTO.baseball,
  soccer: PHOTO.soccer, worldcup: PHOTO.soccer, epl: PHOTO.soccer, laliga: PHOTO.soccer, seriea: PHOTO.soccer, bundesliga: PHOTO.soccer,
  rugby: PHOTO.rugby, mlr: PHOTO.rugby, nationscup: PHOTO.rugby, sixnations: PHOTO.rugby, nationschamp: PHOTO.rugby,
  superrugby: PHOTO.rugby, championscup: PHOTO.rugby, challengecup: PHOTO.rugby,
  cricket: PHOTO.cricket,
};

export interface ScorePosterProps {
  header: ScoreHeader;
  sport: Sport;
  /** The state in the middle: "Final", "Q4 7:20", "won at 0:03". Translated by the caller. */
  centerLabel: string;
  language: Language;
  /** Small line at the top. Default: attendance when known. */
  eyebrow?: string;
  /** Each team's crest or flag, from the day's game list (the same marks the Today rows show).
   *  Falls back to the crest in the summary data. */
  marks?: { away?: TeamMarkSource; home?: TeamMarkSource };
  /** Draw one cell of the score table in marker yellow (the period that decided it). */
  highlight?: { side: 'away' | 'home'; period: number };
  style?: StyleProp<ViewStyle>;
}

export interface TeamMarkSource { logo?: string; flag?: string }

const D = darkTheme; // the poster is always dark
// Each team's crest appears twice (Anthony, 2026-11-29): small and sharp after the team's letters,
// and big and faint with the score. The big one is never half under the digits: a score of two or
// more digits has it centred behind them, wider than the digits so it shows all round; a one-digit
// score (soccer, hockey, baseball) leaves room, so it sits whole beside the digit, on the side
// toward the middle of the poster. The team letters and the name line are drawn above it (zIndex).
const MARK_BEHIND = 140;
const POSTER_PAD = 16; // the poster's side padding
const MARK_BESIDE = 92;
const MARK_SMALL = 24;
const MARK_OPACITY = 0.22;

function Side({ team, color, align, losing, mark }: { team: SummaryTeam; color: string; align: 'left' | 'right'; losing: boolean; mark?: TeamMarkSource }) {
  const right = align === 'right';
  const logo = mark?.logo ?? team.logo;
  const flag = mark?.flag;
  const hasMark = !!(logo || flag);
  const scoreText = String(team.scoreText ?? team.score ?? '');
  const beside = scoreText.length <= 1;
  // The crest behind the digits is as wide as they are plus the poster's own edge padding on each
  // side, so a narrow score ("17") never pushes it past the poster's edge, where it was cut off.
  const [scoreW, setScoreW] = useState(0);
  const behindSize = scoreW ? Math.max(96, Math.min(MARK_BEHIND, Math.round(scoreW) + 2 * POSTER_PAD)) : MARK_BEHIND;
  const hidden = { pointerEvents: 'none' as const, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };
  return (
    <View style={{ flex: 1, minWidth: 0, alignItems: right ? 'flex-end' : 'flex-start', gap: 2 }}>
      <View style={{ flexDirection: right ? 'row-reverse' : 'row', alignItems: 'center', gap: 8, zIndex: 1 }}>
        <View style={{ width: 10, height: 22, borderRadius: 3, backgroundColor: color }} />
        <T variant="head" style={{ color: D.textPrimary, fontSize: 26, lineHeight: 28, letterSpacing: 1 }}>{team.abbr}</T>
        {hasMark ? <View {...hidden}><TeamMark logo={logo} flag={flag} size={MARK_SMALL} onDark /></View> : null}
      </View>
      <View style={{ alignSelf: 'stretch', flexDirection: right ? 'row-reverse' : 'row', alignItems: 'center', gap: 14 }}>
        <View
          style={{ flexShrink: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center' }}
          onLayout={e => setScoreW(e.nativeEvent.layout.width)}>
          {hasMark && !beside ? (
            <View {...hidden} style={{ position: 'absolute', opacity: MARK_OPACITY }}>
              <TeamMark logo={logo} flag={flag} size={behindSize} onDark />
            </View>
          ) : null}
          {/* The score is drawn on the face's own full line (120 for a 100px size) and pulled back in
              with margins. On a line shorter than the face (the variant's 92) the iPhone sets the digits
              about 9px higher than Android does: their tops were cut off, then ran into the team name. */}
          <T variant="score" adjustsFontSizeToFit numberOfLines={1} style={{ color: losing ? D.textMuted : D.textPrimary, lineHeight: 120, marginTop: -14, marginBottom: -14 }}>
            {scoreText}
          </T>
        </View>
        {hasMark && beside ? (
          <View {...hidden} style={{ opacity: MARK_OPACITY }}>
            <TeamMark logo={logo} flag={flag} size={MARK_BESIDE} onDark />
          </View>
        ) : null}
      </View>
      {(team.shortName || team.record) ? (
        <T variant="small" numberOfLines={1} style={{ color: D.textSecondary, fontSize: 12, lineHeight: 16, zIndex: 1 }}>
          {[team.shortName, team.record].filter(Boolean).join(' · ')}
        </T>
      ) : null}
    </View>
  );
}

export default function ScorePoster({ header, sport, centerLabel, language, eyebrow, marks, highlight, style }: ScorePosterProps) {
  const S = UI_STRINGS[language];
  const { away, home } = header;
  const colors = teamColors(away, home, 'dark', { away: D.textSecondary, home: D.textMuted });
  const final = header.completed;
  // A soccer match level after 90 or 120 minutes is decided by the shootout.
  const so = away.shootout != null && home.shootout != null && away.score === home.score;
  const a = so ? away.shootout! : away.score, b = so ? home.shootout! : home.score;
  const awayLoses = final && a !== null && b !== null && a < b;
  const homeLoses = final && a !== null && b !== null && b < a;
  const top = eyebrow ?? (header.attendance ? S.psAttendance.replace('{n}', header.attendance.toLocaleString()) : '');
  const photo = PHOTOS[sport];
  const cols = header.periodLabels;
  // Baseball ends the table with R H E (runs, hits, errors) instead of one total column.
  const rhe = away.hits !== undefined && home.hits !== undefined;
  // Soccer adds the shootout after the total (it is not part of the score).
  const pens = away.shootout != null && home.shootout != null;
  const totals = (t: SummaryTeam) => (rhe
    ? [{ k: 'r', v: t.score }, { k: 'h', v: t.hits ?? null }, { k: 'e', v: t.errors ?? null }]
    : pens ? [{ k: 't', v: t.score }, { k: 'p', v: t.shootout ?? null }] : [{ k: 't', v: t.score }]);
  const totalHeads = rhe ? [S.psRuns, S.psHits, S.psErrors] : pens ? [S.psTotal, S.psPens] : [S.psTotal];

  const body = (
    <>
      <LinearGradient
        colors={[withAlpha(D.background, 0.62), withAlpha(D.background, 0.92)]}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
      />
      <View style={{ paddingTop: 18, paddingHorizontal: POSTER_PAD, paddingBottom: 14 }}>
        {top ? <T variant="eyebrow" style={{ color: D.textSecondary }}>{top}</T> : null}
        <View
          style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 10 }}
          accessible
          accessibilityLabel={`${away.name} ${away.scoreText ?? away.score ?? ''}, ${home.name} ${home.scoreText ?? home.score ?? ''}. ${centerLabel}`}>
          <Side team={away} color={colors.away} align="left" losing={awayLoses} mark={marks?.away} />
          <T variant="head" numberOfLines={2} style={{ color: D.markerText, fontSize: 15, lineHeight: 17, letterSpacing: 1.5, paddingBottom: 30, textAlign: 'center', maxWidth: 96 }}>
            {centerLabel}
          </T>
          <Side team={home} color={colors.home} align="right" losing={homeLoses} mark={marks?.home} />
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
