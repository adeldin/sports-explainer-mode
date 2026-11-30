import { memo } from 'react';
import { SvgXml } from 'react-native-svg';
import { SPORT_ICON_XML, SPORT_ICON_FOR } from '../../lib/sportIconsXml';

// The hand-drawn 2.0 sport icon for a sport, league or category key (nfl, cfb, epl, rugby, ...).
// Renders nothing for a key with no drawing; check hasSportIcon() first if you need a fallback.
// Draw it on a white tile (SportTile): the drawings use white fills that rely on it.
export function sportIconXml(key: string): string | undefined {
  const k = SPORT_ICON_FOR[key];
  return k ? SPORT_ICON_XML[k] : undefined;
}

export function hasSportIcon(key: string): boolean {
  return !!sportIconXml(key);
}

export interface SportIconProps {
  sport: string;
  size?: number;
}

function SportIcon({ sport, size = 48 }: SportIconProps) {
  const xml = sportIconXml(sport);
  if (!xml) return null;
  return <SvgXml xml={xml} width={size} height={size} accessible={false} />;
}

export default memo(SportIcon);
