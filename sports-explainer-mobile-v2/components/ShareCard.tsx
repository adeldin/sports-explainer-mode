import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { brand } from '../lib/theme';
import { SportIcon, hasSportIcon, FONT, TILE_WHITE } from './ui2';

// The share PICTURE: its own fixed layout and brand colours (it is captured as an image, so it does
// not follow the phone's theme), but the 2.0 faces: the SPORTSWISE wordmark in the display face
// with "WISE" in orange, Figtree for the text, and drawn marks (the sport's hand-drawn icon on its
// white tile, Ionicons) in place of emoji.

interface Props {
  gameContext: string;
  rawPlay: string;
  simple: string;
  whyItMatters?: string;
  sport: string;
}

export default function ShareCard({ gameContext, rawPlay, simple, whyItMatters, sport }: Props) {
  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.appName}>Sports<Text style={styles.appNameAccent}>wise</Text></Text>
          <Text style={styles.tagline}>WATCH AND ASK WHY.</Text>
        </View>
        {hasSportIcon(sport) && (
          <View style={styles.sportTile}><SportIcon sport={sport} size={32} /></View>
        )}
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Game Context */}
      <Text style={styles.gameContext}>{gameContext}</Text>
      <View style={styles.playPill}>
        <Ionicons name="play" size={11} color="#9aa6bd" />
        <Text style={styles.playText}>{rawPlay}</Text>
      </View>

      {/* Explanation */}
      <View style={styles.explanationBox}>
        <Text style={styles.explanationText}>{simple}</Text>
      </View>

      {/* Why It Matters */}
      {whyItMatters ? (
        <View style={styles.whyBox}>
          <View style={styles.whyLabelRow}>
            <Ionicons name="bulb" size={12} color={brand.slateAccent} />
            <Text style={styles.whyLabel}>WHY IT MATTERS</Text>
          </View>
          <Text style={styles.whyText}>{whyItMatters}</Text>
        </View>
      ) : null}

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>sportswise.app</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 360,
    backgroundColor: brand.navy,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: brand.navySurface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  appName: { color: brand.white, fontFamily: FONT.displayBlack, fontSize: 24, lineHeight: 26, letterSpacing: 0.4, textTransform: 'uppercase' },
  appNameAccent: { color: brand.orange },
  tagline: { color: brand.orange, fontFamily: FONT.textBold, fontSize: 10, letterSpacing: 1.5, marginTop: 2 },
  sportTile: { width: 44, height: 44, borderRadius: 14, backgroundColor: TILE_WHITE, alignItems: 'center', justifyContent: 'center', marginLeft: 'auto' },
  divider: { height: 1, backgroundColor: brand.navySurface, marginBottom: 16 },
  gameContext: { color: brand.white, fontFamily: FONT.display, fontSize: 24, lineHeight: 26, textTransform: 'uppercase', marginBottom: 10 },
  playPill: {
    backgroundColor: brand.navySurface,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 16,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: '100%',
  },
  playText: { color: '#9aa6bd', fontFamily: FONT.textMedium, fontSize: 13, flexShrink: 1 },
  explanationBox: {
    backgroundColor: brand.navySurface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  explanationText: { color: '#f0f0f0', fontFamily: FONT.text, fontSize: 15, lineHeight: 24 },
  whyBox: {
    backgroundColor: brand.slate,
    borderLeftWidth: 3,
    borderLeftColor: brand.slateAccent,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  whyLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6 },
  whyLabel: { color: brand.slateAccent, fontFamily: FONT.textBold, fontSize: 10, letterSpacing: 1 },
  whyText: { color: brand.slateText, fontFamily: FONT.text, fontSize: 14, lineHeight: 22 },
  footer: { alignItems: 'center', marginTop: 8 },
  footerText: { color: '#4a5a78', fontFamily: FONT.textMedium, fontSize: 11 },
});