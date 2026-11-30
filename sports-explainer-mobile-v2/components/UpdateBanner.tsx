// Slim "A new version is available" card at the top of the Live tab. It sits in the normal layout
// flow (above the sport strip), so it pushes content down and never covers anything. It renders
// nothing unless lib/appUpdate.ts decided this session should see it.
import { useEffect, useMemo, useRef } from 'react';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T, RADIUS, SPACE } from './ui2';
import { useTheme, Theme } from '../lib/theme';
import { UIStrings } from '../lib/strings';
import { closeBanner, markBannerShown, openStorePage, useUpdateStatus } from '../lib/appUpdate';
import { trackFeature } from '../lib/usage';

export default function UpdateBanner({ S }: { S: UIStrings }) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { latest, showBanner } = useUpdateStatus();
  const markedFor = useRef<string | null>(null);

  useEffect(() => {
    if (showBanner && latest && markedFor.current !== latest) {
      markedFor.current = latest;
      markBannerShown();
      trackFeature('update.shown');
    }
  }, [showBanner, latest]);

  if (!showBanner || !latest) return null;

  return (
    <View style={styles.card} accessibilityRole="summary">
      <View style={styles.info}>
        <T variant="body" weight="bold" style={styles.text}>{S.updateBanner}</T>
        <TouchableOpacity
          style={styles.updateBtn}
          onPress={() => { trackFeature('update.tap'); openStorePage(); }}
          accessibilityRole="button"
          accessibilityLabel={Platform.OS === 'ios' ? S.updateA11yIos : S.updateA11yAndroid}>
          <T variant="body" weight="bold" tone="onAccent">{S.updateButton}</T>
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        style={styles.closeBtn}
        onPress={closeBanner}
        accessibilityRole="button"
        accessibilityLabel={S.updateDismiss}>
        <Ionicons name="close" size={20} color={theme.textSecondaryOnDark} />
      </TouchableOpacity>
    </View>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  // Same card language as the Live tab's inline notices (capInline): surface, thin border, orange edge.
  card: {
    flexDirection: 'row', alignItems: 'flex-start', marginHorizontal: SPACE.gutter, marginBottom: 10,
    paddingVertical: 12, paddingLeft: 14, paddingRight: 4, backgroundColor: t.surface, borderRadius: RADIUS.card,
    borderWidth: 1, borderColor: t.border,
  },
  info: { flex: 1, minWidth: 0 },
  text: { lineHeight: 21 },
  // Same shape as the app's orange buttons; dark text on orange keeps contrast above 4.5 to 1.
  updateBtn: {
    alignSelf: 'flex-start', marginTop: 10, minHeight: 44, minWidth: 44, justifyContent: 'center',
    alignItems: 'center', backgroundColor: t.accent, borderRadius: RADIUS.pill, paddingVertical: 10, paddingHorizontal: 18,
  },
  closeBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
});
