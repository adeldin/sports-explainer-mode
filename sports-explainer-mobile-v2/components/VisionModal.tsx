import { useMemo, useState } from 'react';
import {
  Modal, View, TouchableOpacity, Image, TextInput, ScrollView,
  ActivityIndicator, StyleSheet, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { useTheme, Theme } from '../lib/theme';
import { Sport, Level, Language, VisionGameContext, VisionResponse, fetchVision } from '../lib/api';
import { UI_STRINGS } from '../lib/strings';
import GlossaryText from './GlossaryText';
import { Ionicons } from '@expo/vector-icons';
import { Cta, Card, T, FONT } from './ui2';

// "Analyze what's on screen" (premium #2). Full-screen modal hosting the whole flow:
//   free → locked preview (no capture, no vision call) → onUnlock(presentPaywall)
//   Pro  → source → permission → resize → preview → analyze → result + ask-about-image
// The model/provider swap is entirely backend; nothing here changes when it does.
type Phase = 'source' | 'preview' | 'analyzing' | 'result';

interface Props {
  visible: boolean;
  onClose: () => void;
  isPro: boolean;
  sport: Sport;
  level: Level;
  language: Language;
  gameContext?: VisionGameContext;
  onUnlock: () => void;
}

export default function VisionModal({ visible, onClose, isPro, sport, level, language, gameContext, onUnlock }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const S = UI_STRINGS[language];

  const [phase, setPhase] = useState<Phase>('source');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [result, setResult] = useState<VisionResponse | null>(null);
  const [asks, setAsks] = useState<{ id: number; q: string; a: string | null }[]>([]);
  const [askText, setAskText] = useState('');
  const [asking, setAsking] = useState(false);
  const [permDenied, setPermDenied] = useState(false);
  const [error, setError] = useState(false);
  const [openTerm, setOpenTerm] = useState<{ term: string; def: string } | null>(null);
  const toggleGlossaryTerm = (t: { term: string; def: string }) =>
    setOpenTerm(prev => (prev && prev.term === t.term ? null : t));

  const reset = () => {
    setPhase('source'); setImageUri(null); setImageBase64(null); setResult(null);
    setAsks([]); setAskText(''); setAsking(false); setPermDenied(false); setError(false); setOpenTerm(null);
  };
  const close = () => { reset(); onClose(); };

  // Pick from camera or library → resize/compress → base64 (kept under the 4MB ceiling and
  // fast/cheap to upload, regardless of which provider the backend swaps in).
  const pick = async (source: 'camera' | 'library') => {
    setPermDenied(false); setError(false);
    try {
      const perm = source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) { setPermDenied(true); return; }
      const res = source === 'camera'
        ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
        : await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
      if (res.canceled || !res.assets?.[0]?.uri) return;
      const manipulated = await ImageManipulator.manipulateAsync(
        res.assets[0].uri,
        [{ resize: { width: 1280 } }],
        { compress: 0.6, format: ImageManipulator.SaveFormat.JPEG, base64: true },
      );
      setImageUri(manipulated.uri);
      setImageBase64(manipulated.base64 || null);
      setPhase('preview');
    } catch (e) {
      console.error('Vision capture error:', e);
      setError(true);
    }
  };

  const analyze = async () => {
    if (!imageBase64) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPhase('analyzing'); setError(false);
    try {
      const r = await fetchVision(imageBase64, 'explain', '', level, language, gameContext);
      setResult(r); setPhase('result');
    } catch (e) {
      console.error('Vision analyze error:', e);
      setError(true); setPhase('preview');
    }
  };

  const ask = async () => {
    const q = askText.trim();
    if (!q || !imageBase64 || asking) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const id = asks.length + 1; // sequential; asks are only appended, never removed
    setAskText(''); setAsking(true);
    setAsks(prev => [...prev, { id, q, a: null }]);
    try {
      const r = await fetchVision(imageBase64, 'ask', q, level, language, gameContext);
      setAsks(prev => prev.map(x => (x.id === id ? { ...x, a: r.text || S.visionError } : x)));
    } catch (e) {
      console.error('Vision ask error:', e);
      setAsks(prev => prev.map(x => (x.id === id ? { ...x, a: S.visionError } : x)));
    } finally {
      setAsking(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Ionicons name="camera" size={20} color={theme.accentText} />
            <T variant="title" style={styles.title}>{S.visionTitle}</T>
          </View>
          <TouchableOpacity onPress={close} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button" accessibilityLabel="Close">
            <Ionicons name="close" size={24} color={theme.textMuted} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          keyboardDismissMode="interactive">
          {!isPro ? (
            // FREE — locked preview. Shows the value; NO capture, NO vision call.
            <Card style={styles.lockedCard}>
              <Ionicons name="camera" size={44} color={theme.accentText} accessibilityElementsHidden importantForAccessibility="no" />
              <T variant="title" style={styles.lockedTitle}>{S.visionLockedTitle}</T>
              <T variant="small" tone="secondary" style={styles.lockedBody}>{S.visionLockedBody}</T>
              <Cta label={S.visionUnlock} icon="sparkles" size="lg" onPress={onUnlock} style={{ marginTop: 8 }} />
            </Card>
          ) : permDenied ? (
            <Card style={styles.lockedCard}>
              <T variant="small" tone="secondary" style={styles.lockedBody}>{S.visionPermissionDenied}</T>
              <Cta size="lg" label="Settings" icon="settings-outline" haptic={false} style={styles.btn}
                onPress={() => Linking.openSettings()} />
              <Cta size="lg" tone="quiet" label={S.visionRetake} icon="refresh" haptic={false} style={styles.btn} onPress={() => setPermDenied(false)} />
            </Card>
          ) : phase === 'source' ? (
            <View style={styles.sourceWrap}>
              <T variant="small" tone="secondary" style={styles.lockedBody}>{S.visionLockedBody}</T>
              <Cta size="lg" label={S.visionTakePhoto} icon="camera-outline" haptic={false} style={styles.btn} onPress={() => pick('camera')} />
              <Cta size="lg" tone="quiet" label={S.visionChoosePhoto} icon="images-outline" haptic={false} style={styles.btn} onPress={() => pick('library')} />
              {error && <T variant="small" style={styles.errorText}>{S.visionError}</T>}
            </View>
          ) : (
            <>
              {imageUri && <Image source={{ uri: imageUri }} style={styles.preview} resizeMode="contain" />}

              {phase === 'preview' && (
                <View>
                  <Cta size="lg" label={S.visionAnalyze} icon="scan-outline" haptic={false} style={styles.btn} onPress={analyze} />
                  <Cta size="lg" tone="quiet" label={S.visionRetake} icon="refresh" haptic={false} style={styles.btn} onPress={reset} />
                  {error && <T variant="small" style={styles.errorText}>{S.visionError}</T>}
                </View>
              )}

              {phase === 'analyzing' && (
                <View style={styles.analyzing}>
                  <ActivityIndicator color={theme.accent} />
                  <T variant="small" tone="muted" style={styles.analyzingText}>{S.visionAnalyzing}</T>
                </View>
              )}

              {phase === 'result' && result && (
                <Card style={styles.resultCard}>
                  <GlossaryText text={result.text} sport={sport} baseStyle={styles.resultText} weight="medium"
                    language={language} styles={styles} onToggleTerm={toggleGlossaryTerm} />

                  {asks.map(item => (
                    <View key={item.id} style={styles.askBlock}>
                      <T variant="small" tone="accent" weight="bold" style={styles.askQ}>{item.q}</T>
                      {item.a === null
                        ? <T variant="small" tone="muted" style={styles.analyzingText}>{S.visionAnalyzing}</T>
                        : <GlossaryText text={item.a} sport={sport} baseStyle={styles.askA}
                            language={language} styles={styles} onToggleTerm={toggleGlossaryTerm} />}
                    </View>
                  ))}

                  {openTerm && (
                    <View style={styles.glossaryDefBox}>
                      <View style={styles.glossaryDefHeader}>
                        <T variant="body" tone="accent" weight="bold" style={styles.glossaryDefTerm}>{openTerm.term}</T>
                        <TouchableOpacity onPress={() => { Haptics.selectionAsync(); setOpenTerm(null); }}
                          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                          accessibilityRole="button" accessibilityLabel="Close">
                          <Ionicons name="close" size={18} color={theme.textMuted} />
                        </TouchableOpacity>
                      </View>
                      <T variant="small" tone="primary" style={styles.glossaryDefText}>{openTerm.def}</T>
                    </View>
                  )}

                  {/* No nested KeyboardAvoidingView — inside a ScrollView it can't lift the
                      input. The ScrollView's automaticallyAdjustKeyboardInsets (below) scrolls
                      the focused field above the keyboard, which also works in a pageSheet. */}
                  <View style={styles.askRow}>
                    <TextInput
                      style={styles.askInput}
                      value={askText}
                      onChangeText={setAskText}
                      placeholder={S.visionAskPlaceholder}
                      placeholderTextColor={theme.placeholderText}
                      returnKeyType="send"
                      onSubmitEditing={ask}
                      editable={!asking}
                    />
                    <TouchableOpacity style={[styles.askSend, (!askText.trim() || asking) && styles.askSendDisabled]}
                      onPress={ask} disabled={!askText.trim() || asking}>
                      <Ionicons name="arrow-up" size={20} color="#ffffff" />
                    </TouchableOpacity>
                  </View>

                  <Cta size="lg" tone="quiet" label={S.visionRetake} icon="refresh" haptic={false} style={styles.btn} onPress={reset} />
                </Card>
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const makeStyles = (t: Theme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: t.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: t.border },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  title: { fontSize: 19, lineHeight: 24 },
  body: { padding: 16, gap: 12 },
  lockedCard: { padding: 24, alignItems: 'center', gap: 12 },
  lockedTitle: { fontSize: 19, lineHeight: 24, textAlign: 'center' },
  lockedBody: { fontSize: 14, lineHeight: 21, textAlign: 'center' },
  sourceWrap: { gap: 12 },
  btn: { marginTop: 8 },
  errorText: { color: t.warn, textAlign: 'center', marginTop: 10 },
  preview: { width: '100%', height: 240, borderRadius: 16, backgroundColor: t.surface, marginBottom: 8 },
  analyzing: { alignItems: 'center', gap: 10, paddingVertical: 24 },
  analyzingText: { fontSize: 14, fontStyle: 'italic', marginTop: 8 },
  resultCard: { padding: 18 },
  resultText: { fontSize: 16, lineHeight: 24 },
  askBlock: { marginTop: 14, borderTopWidth: 1, borderTopColor: t.border, paddingTop: 12 },
  askQ: { marginBottom: 6 },
  askA: { lineHeight: 23 },
  askRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16 },
  askInput: { flex: 1, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, color: t.textPrimary, fontSize: 14, fontFamily: FONT.text },
  askSend: { width: 40, height: 40, borderRadius: 20, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' },
  askSendDisabled: { backgroundColor: t.border },
  // Glossary (mirrors PlayCard/RecapCard)
  glossaryTerm: { color: t.accent, textDecorationLine: 'underline', textDecorationStyle: 'solid' },
  glossaryDefBox: { marginTop: 14, padding: 14, backgroundColor: t.surfaceAlt, borderRadius: 16, borderWidth: 1, borderColor: t.border },
  glossaryDefHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  glossaryDefTerm: { flex: 1 },
  glossaryDefText: { fontSize: 14, lineHeight: 21 },
});
