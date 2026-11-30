import { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useTheme } from '../../lib/theme';
import { useImmersive } from '../../lib/immersive';
import T from './T';
import { FONT, RADIUS, SPACE, withAlpha } from './tokens';

// The 2.0 tab bar: a floating pill above the safe area, blurred, the active tab an orange pill with
// its icon and label, the others icon and label in muted text. Passed to the navigator through its
// `tabBar` prop (App.tsx).
//
// Immersive mode: it reads lib/immersive.ts itself and renders nothing while a landscape piece is
// open. That store is an INPUT to rendering, so no navigator re-render can bring the bar back over a
// landscape module (the reason the store exists; see the comment there).
//
// It floats over the screens, so a screen's last content must clear it: scroll views add
// useTabBarSpace() to their bottom padding, and full-height views end with <TabBarSpacer />.
//
// Keyboard: hidden while the keyboard is up. On Android the window resizes for the keyboard, and a
// bar pinned to the bottom would otherwise ride up and cover the "Ask anything" box.
//
// Android blur: expo-blur's Android blur is experimental (docs warn of performance and graphical
// issues), so Android uses its semi-transparent fallback with a stronger tint. Set
// ANDROID_REAL_BLUR to true to try the real blur on a device.
const ANDROID_REAL_BLUR = false;

export const TAB_BAR_HEIGHT = 62;
const BAR_GAP = 8;     // between the pill and the safe-area edge
const CLEARANCE = 12;  // breathing room above the pill for the content behind it

function bottomOffset(insetBottom: number) {
  return insetBottom + BAR_GAP;
}

/** How much of the bottom of the screen the floating bar covers (0 while it is hidden). */
export function useTabBarSpace(): number {
  const insets = useSafeAreaInsets();
  const immersive = useImmersive();
  if (immersive) return 0;
  return TAB_BAR_HEIGHT + bottomOffset(insets.bottom) + CLEARANCE;
}

/** An empty block the height the bar covers. End a full-height (non-scrolling) view with it. */
export function TabBarSpacer() {
  const h = useTabBarSpace();
  return <View style={{ height: h }} pointerEvents="none" />;
}

function useKeyboardUp() {
  const [up, setUp] = useState(false);
  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const a = Keyboard.addListener(showEvt, () => setUp(true));
    const b = Keyboard.addListener(hideEvt, () => setUp(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  return up;
}

export default function GlassTabBar({ state, descriptors, navigation, insets }: BottomTabBarProps) {
  const { theme } = useTheme();
  const immersive = useImmersive();
  const keyboardUp = useKeyboardUp();
  if (immersive || keyboardUp) return null;

  const dark = theme.mode === 'dark';
  const realBlur = Platform.OS === 'ios' || ANDROID_REAL_BLUR;
  // No real blur (Android): a see-through bar lets the text behind it show as a smudge and the bar
  // melts into cards of the same colour. So it is solid there, one step lighter than a card.
  const tint = realBlur ? withAlpha(theme.surface, dark ? 0.62 : 0.66) : theme.surfaceAlt;

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: bottomOffset(insets.bottom), left: SPACE.gutter, right: SPACE.gutter }]}>
      <View style={[styles.shadow, { shadowOpacity: dark ? 0.45 : 0.14 }, !realBlur && { backgroundColor: tint, elevation: 10 }]}>
        <View style={[styles.pill, { borderColor: realBlur ? theme.border : theme.borderStrong }]}>
          <BlurView
            intensity={dark ? 40 : 55}
            tint={dark ? 'dark' : 'light'}
            experimentalBlurMethod={ANDROID_REAL_BLUR ? 'dimezisBlurView' : 'none'}
            style={StyleSheet.absoluteFill}
          />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: tint }]} />
          <View style={styles.row} accessibilityRole="tablist">
            {state.routes.map((route, index) => {
              const { options } = descriptors[route.key];
              const focused = state.index === index;
              const label = typeof options.tabBarLabel === 'string'
                ? options.tabBarLabel
                : (options.title ?? route.name);
              const color = focused ? theme.onAccent : theme.textMuted;

              const onPress = () => {
                // Same events the stock bar emits, so each screen's "tap the active tab to go back
                // to the top" listener (Academy, Coach's Corner) keeps working.
                const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
              };
              const onLongPress = () => navigation.emit({ type: 'tabLongPress', target: route.key });

              return (
                <Pressable
                  key={route.key}
                  onPress={onPress}
                  onLongPress={onLongPress}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: focused }}
                  accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
                  testID={options.tabBarButtonTestID}
                  style={({ pressed }) => [
                    styles.item,
                    focused && { backgroundColor: theme.accent },
                    pressed && !focused && { opacity: 0.6 },
                  ]}>
                  {options.tabBarIcon?.({ focused, color, size: 20 })}
                  <T
                    variant="small"
                    numberOfLines={2}
                    style={[styles.label, { color, fontFamily: focused ? FONT.textBold : FONT.textSemi }]}>
                    {label}
                  </T>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute' },
  shadow: {
    borderRadius: RADIUS.pill,
    shadowColor: '#000', shadowRadius: 14, shadowOffset: { width: 0, height: 6 },
  },
  pill: {
    height: TAB_BAR_HEIGHT, borderRadius: RADIUS.pill, borderWidth: 1, overflow: 'hidden',
  },
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 5, gap: 4 },
  item: {
    flex: 1, height: '100%', borderRadius: RADIUS.pill,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, gap: 1,
  },
  // Full tab width, not the text's own width: the face changes weight when a tab becomes active,
  // and Android kept the narrower measured width and clipped the last letter ("Academ").
  label: { fontSize: 10.5, lineHeight: 12, textAlign: 'center', alignSelf: 'stretch' },
});
