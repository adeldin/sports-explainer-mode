import { ReactNode, useEffect, useState } from 'react';
import {
  Animated, Easing, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, TouchableOpacity, View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../lib/theme';
import T from './T';
import { RADIUS, SPACE } from './tokens';

// A bottom sheet built only from React Native's own Modal and Animated, so it runs in Expo Go on
// both platforms with no extra native module. The scrim fades, the panel slides up; closing plays
// the slide down before the Modal unmounts. Android back closes it (onRequestClose).
//
// Safe area: SafeAreaView gets no insets inside a plain Modal (see FilterSheet), so the bottom inset
// comes from the useSafeAreaInsets() hook, which reads the app's provider through React context.
export interface SheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  /** Spoken label for the close button. Callers pass translated copy. Default 'Close'. */
  closeLabel?: string;
  /** Wrap the content in a ScrollView. Default true. */
  scroll?: boolean;
  /** Largest share of the screen height the panel may take. Default 0.88. */
  maxHeightRatio?: number;
}

export default function Sheet({ visible, onClose, title, children, closeLabel = 'Close', scroll = true, maxHeightRatio = 0.88 }: SheetProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [progress] = useState(() => new Animated.Value(0));
  const [mounted, setMounted] = useState(visible);
  // Opening mounts at once (a render-time update, not an effect); closing unmounts only after the
  // slide-down finishes, and never if the sheet was reopened meanwhile.
  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    let current = true;
    if (visible) {
      Animated.timing(progress, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    } else {
      Animated.timing(progress, { toValue: 0, duration: 200, easing: Easing.in(Easing.cubic), useNativeDriver: true })
        .start(() => { if (current) setMounted(false); }); // never leave an invisible Modal up
    }
    return () => { current = false; };
  }, [visible, progress]);

  if (!mounted) return null;

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] });

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <Animated.View style={{ flex: 1, backgroundColor: theme.scrim, opacity: progress }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityRole="button" accessibilityLabel={closeLabel} />
      </Animated.View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        pointerEvents="box-none"
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
        <Animated.View
          accessibilityViewIsModal
          style={{
            transform: [{ translateY }],
            maxHeight: height * maxHeightRatio,
            backgroundColor: theme.surface,
            borderTopLeftRadius: RADIUS.poster, borderTopRightRadius: RADIUS.poster,
            borderWidth: 1, borderBottomWidth: 0, borderColor: theme.border,
            paddingBottom: Math.max(insets.bottom, 12),
          }}>
          {/* Grabber: a visual cue only. */}
          <View style={{ alignItems: 'center', paddingTop: 8, paddingBottom: 4 }} importantForAccessibility="no-hide-descendants">
            <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: theme.borderStrong }} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACE.gutter, paddingBottom: 8, minHeight: 44 }}>
            <View style={{ flex: 1 }}>
              {title ? <T variant="display" style={{ fontSize: 32, lineHeight: 32 }} accessibilityRole="header">{title}</T> : null}
            </View>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel={closeLabel}
              style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: theme.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="close" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>
          {scroll
            ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: SPACE.gutter, paddingBottom: 8 }}>{children}</ScrollView>
            : <View style={{ paddingHorizontal: SPACE.gutter }}>{children}</View>}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
