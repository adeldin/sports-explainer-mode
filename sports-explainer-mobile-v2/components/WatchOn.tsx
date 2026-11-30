import { useMemo, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Linking, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { T, TextLink } from './ui2';
import { useTheme, Theme } from '../lib/theme';
import { Language } from '../lib/api';
import { UI_STRINGS } from '../lib/strings';
import { groupBroadcasts, storeUrls, tvServiceFor, anyServiceTakes, type WatchApp } from '../lib/watchApps';
import { useTvService } from '../lib/tvService';
import TvServiceSheet from './TvServiceSheet';
import { trackFeature } from '../lib/usage';

// Shared "where to watch" element — same info, two weights matched to context:
//  • prominent — pre-game TuneInCard hero. A channel whose games stream in a known app is a REAL
//    button ("Watch on CBS", with an open mark): a tap opens that app, or its store page when the
//    app is not on the phone. (Anthony, 2026-11-29: the old row looked like a button and did
//    nothing.) Channels with no known app are a plain fact line, like the date and the stadium.
//    Lives INSIDE the card's padding (no own horizontal margin).
//  • quiet — live card: a recessive one-line reference label (a drawn TV mark, then {networks}, muted, no fill/
//    border/accent), so it's findable near the score without competing with the PlayCard (the
//    teaching star). Rendered directly in the page scroll → owns its horizontal margin.
// Returns null when there's no broadcast data (caller can render unconditionally).
interface Props {
  broadcasts?: string[];
  language: Language;
  variant?: 'prominent' | 'quiet';
}

/** Opens the app when it is on the phone; otherwise its web page (iPhone, apps with an iosLink)
 *  or its page in the App Store or Google Play. See lib/watchApps.ts for why there are two routes. */
export async function openWatchApp(app: WatchApp): Promise<void> {
  const os = Platform.OS === 'ios' ? 'ios' : 'android';
  const tries = os === 'ios' && app.iosLink ? [app.iosLink, ...storeUrls(app, os)] : [...app.schemes, ...storeUrls(app, os)];
  for (const url of tries) {
    try {
      await Linking.openURL(url);
      return;
    } catch {
      // Not installed (or this link name is not the app's): try the next one.
    }
  }
}

export default function WatchOn({ broadcasts, language, variant = 'prominent' }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];
  const service = tvServiceFor(useTvService());
  const [picking, setPicking] = useState(false);
  if (!broadcasts?.length) return null;
  if (variant === 'quiet') {
    return (
      <View style={styles.quietRow}>
        <Ionicons name="tv-outline" size={14} color={theme.textSecondary} />
        <T variant="small" weight="semi" tone="secondary" style={{ flexShrink: 1, fontSize: 12, lineHeight: 16 }} numberOfLines={1}>
          {broadcasts.join(', ')}
        </T>
      </View>
    );
  }
  const groups = groupBroadcasts(broadcasts, service);
  // Only a game on an ordinary TV channel (or an ESPN one) can be watched through a service.
  const onTv = broadcasts.some(anyServiceTakes);
  const buttons = groups.filter(g => g.app);
  const plain = groups.find(g => !g.app);
  return (
    <View style={styles.block}>
      {buttons.map(g => {
        const label = `${S.tuneInWatchOn} ${g.channels.join(', ')}`;
        return (
          <TouchableOpacity
            key={g.app!.key}
            style={styles.button}
            activeOpacity={0.75}
            onPress={() => { Haptics.selectionAsync(); trackFeature('game.watch.open'); openWatchApp(g.app!); }}
            accessibilityRole="link"
            accessibilityLabel={`${label}. ${g.app!.name}`}>
            <Ionicons name="tv-outline" size={17} color={theme.accentText} />
            <T variant="body" weight="bold" tone="accent" style={{ flex: 1 }}>{label}</T>
            {service && g.app!.key === service.key ? (
              <T variant="small" weight="semi" tone="accent" numberOfLines={1} style={{ flexShrink: 1 }}>{service.name}</T>
            ) : null}
            <Ionicons name="open-outline" size={17} color={theme.accentText} />
          </TouchableOpacity>
        );
      })}
      {plain ? (
        <View style={styles.plainRow}>
          <Ionicons name="tv-outline" size={15} color={theme.textMuted} />
          <T variant="small" weight="semi" tone="secondary" style={{ flexShrink: 1 }}>{`${S.tuneInWatchOn} ${plain.channels.join(', ')}`}</T>
        </View>
      ) : null}
      {onTv ? (
        <TextLink
          label={service ? S.tvServiceOpensIn.replace('{app}', service.name) : S.tvServicePrompt}
          onPress={() => setPicking(true)}
          align="start"
          style={{ paddingVertical: 4 }}
        />
      ) : null}
      <TvServiceSheet visible={picking} onClose={() => setPicking(false)} language={language} />
    </View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  // Prominent (pre-game hero). The button keeps the old accent-bordered look, now with an open mark
  // at its end because it does something; a channel without an app is a fact line in the same
  // style as the card's date, stadium and weather lines.
  block: { marginTop: 12, gap: 8 },
  button: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12, backgroundColor: t.surfaceActive, borderWidth: 1, borderColor: t.accent },
  plainRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  // Quiet (live) — muted, no chrome, small; a reference label that recedes behind the PlayCard.
  quietRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginHorizontal: 16, marginTop: 2, marginBottom: 10 },
});
