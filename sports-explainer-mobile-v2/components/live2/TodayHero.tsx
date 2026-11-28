import type { ReactNode } from 'react';
import { View, Image, Text, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../lib/theme';
import { UI_STRINGS } from '../../lib/strings';
import type { Language } from '../../lib/api';
import { Card, T, Cta, LiveDot, SPACE } from '../ui2';

// The selected game as the hero card at the top of Today (docs/DESIGN-2.0.md, "2b. Regroup
// LiveScreen"). Presentational only: the Live screen passes the game, the body for its state (the
// play and its explanation with the level pills, the recap line, or the free-limit card) and the
// "Open the game" action. It fetches nothing and owns no state.
// Reference: the approved demo's #heroLive and #heroStory (~/Desktop/sportswise-next).

export interface HeroGame {
  homeTeam: string;
  awayTeam: string;
  homeScore: string;
  awayScore: string;
  homeLogo?: string;
  awayLogo?: string;
  homeFlag?: string;
  awayFlag?: string;
  status: string;
  state?: string;
}

export interface TodayHeroProps {
  game: HeroGame;
  language: Language;
  /** The state body under the score (the play, the recap line, the limit card). */
  children?: ReactNode;
  onOpen: () => void;
  style?: StyleProp<ViewStyle>;
}

export function TeamMark({ logo, flag, size = 22 }: { logo?: string; flag?: string; size?: number }) {
  if (logo) return <Image source={{ uri: logo }} style={{ width: size, height: size }} resizeMode="contain" alt="" />;
  if (flag) {
    return flag.startsWith('http')
      ? <Image source={{ uri: flag }} style={{ width: size, height: size }} resizeMode="contain" alt="" />
      : <Text style={{ fontSize: size * 0.8 }}>{flag}</Text>;
  }
  return null;
}

export default function TodayHero({ game, language, children, onOpen, style }: TodayHeroProps) {
  const { theme } = useTheme();
  const S = UI_STRINGS[language];
  const live = game.state === 'in';
  const final = game.state === 'post';
  const eyebrow = live ? `${S.gvLive} · ${game.status}` : final ? S.gvFinal : game.status;

  return (
    <Card hero style={[{ marginHorizontal: SPACE.gutter, marginBottom: SPACE.block }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {live && <LiveDot />}
        <T variant="eyebrow" tone={live ? 'live' : 'secondary'} numberOfLines={1} style={{ flex: 1 }}>{eyebrow}</T>
      </View>

      <View
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}
        accessible
        accessibilityLabel={`${game.awayTeam} ${game.awayScore}, ${game.homeTeam} ${game.homeScore}. ${eyebrow}`}>
        <TeamMark logo={game.awayLogo} flag={game.awayFlag} size={26} />
        <T variant="head" numberOfLines={1} style={{ fontSize: 30, lineHeight: 32 }}>{game.awayTeam}</T>
        <T variant="head" tabular style={{ fontSize: 30, lineHeight: 32 }}>{game.awayScore}</T>
        <T variant="small" tone="muted" style={{ marginHorizontal: 2 }}>·</T>
        <T variant="head" tabular style={{ fontSize: 30, lineHeight: 32 }}>{game.homeScore}</T>
        <T variant="head" numberOfLines={1} style={{ fontSize: 30, lineHeight: 32 }}>{game.homeTeam}</T>
        <TeamMark logo={game.homeLogo} flag={game.homeFlag} size={26} />
      </View>

      {children ? <View style={{ marginTop: 12, gap: 10 }}>{children}</View> : null}

      <View style={{ marginTop: 14, borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 14 }}>
        <Cta label={S.gvOpenGame} icon="arrow-forward" onPress={onOpen} />
      </View>
    </Card>
  );
}
