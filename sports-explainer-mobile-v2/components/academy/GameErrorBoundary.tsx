import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T, RADIUS } from '../ui2';
import { clearHappyMoment } from '../../lib/reviewPrompt';

/**
 * A module that throws must not take the app down with it.
 *
 * Coach's Corner / Academy pieces are self-contained: each one owns its own geometry,
 * its own animation loop and its own authored data. A bad coordinate or a missing field
 * in ONE piece is a bug in that piece — it is not a reason for the user to lose the app.
 * This boundary catches the throw, keeps the host chrome (back button) alive, and shows
 * what actually happened so a tester can report something better than "it crashed."
 *
 * Deliberately NOT a silent fallback: the error text is on screen. A screenshot of this
 * card is a bug report. Silent recovery would hide exactly the failures we most need to
 * see while the field modules are new.
 */
type Props = { children: React.ReactNode; title?: string };
type State = { error: Error | null };

export default class GameErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    clearHappyMoment();
    // Console is the dev-build path; the on-screen card below is the TestFlight path.
    console.error(`[Coach's Corner] ${this.props.title ?? 'module'} crashed:`, error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return <>{this.props.children}</>;

    // Always the dark navy card, in both themes, so a screenshot reads the same from any phone.
    return (
      <ScrollView style={styles.wrap} contentContainerStyle={styles.content}>
        <View style={styles.iconDisc}>
          <Ionicons name="construct" size={28} color="#F08A2E" />
        </View>
        <T variant="head" style={styles.title}>This one's broken</T>
        <T variant="body" style={styles.blurb}>
          {this.props.title ? `"${this.props.title}" ` : 'This module '}
          hit an error and stopped. The rest of the app is fine, tap back to keep going.
        </T>
        <View style={styles.errBox}>
          <T variant="eyebrow" style={styles.errLabel}>WHAT WENT WRONG</T>
          <Text style={styles.errText} selectable>{error.message || String(error)}</Text>
        </View>
        <T variant="small" style={styles.hint}>Screenshot this and send it over. The text above says exactly what to fix.</T>
      </ScrollView>
    );
  }
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#0A1226' },
  content: { padding: 24, alignItems: 'center', justifyContent: 'center', flexGrow: 1 },
  iconDisc: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(240,138,46,0.16)', marginBottom: 14 },
  title: { color: '#F4F6FA', fontSize: 30, lineHeight: 32, marginBottom: 8, textAlign: 'center' },
  blurb: { color: '#97A3BF', textAlign: 'center', marginBottom: 20 },
  errBox: { alignSelf: 'stretch', backgroundColor: '#111C38', borderRadius: RADIUS.card, borderWidth: 1, borderColor: '#1F2B4D', padding: 16, marginBottom: 16 },
  errLabel: { color: '#7C89A8', marginBottom: 8 },
  errText: { color: '#ff8a80', fontSize: 12, fontWeight: '600', fontFamily: 'Courier', lineHeight: 18 },
  hint: { color: '#7C89A8', textAlign: 'center' },
});
