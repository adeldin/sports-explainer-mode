import { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { useTheme } from '../lib/theme';
import { useAppState } from '../lib/appState';
import type { Level } from '../lib/api';
import ZoomableField from './ZoomableField';
import FormationDiagram from './FormationDiagram';
import { FE } from './FieldEngine';
import { CANONICAL_FORMATIONS, synthTeam } from '../lib/canonicalFormations';
import { FormationKey, FORMATION_EXPLANATIONS } from '../lib/formationExplanations';
import { Card, T, Pill, LevelPills, SPACE } from './ui2';
import { PillRow } from './coachesCorner/parts';

const FORMATIONS = Object.keys(CANONICAL_FORMATIONS) as FormationKey[];
const GK_C = '#8e44ad'; // matches the keeper dot drawn by FormationDiagram (art colours are fixed)

// Soccer "Formations" piece, the browser. Tap a formation pill to see its shape on the shared tall
// pitch, then the COACH'S READ for it at the chosen level.
//
// PORTRAIT by design: there is no call to make, so it is mounted directly by CoachesCornerScreen
// with its own back bar (not via GameHost). Pinch to zoom (ZoomableField) covers close reading.
//
// Level state is LOCAL, seeded from the app level: flipping a level here re-reads the explanation
// without changing the user's app-wide level. The pitch art (FormationDiagram) is unchanged in 2.0.
export default function FormationBrowser() {
  const { theme } = useTheme();
  const { level: appLevel, language } = useAppState();
  const [selected, setSelected] = useState<FormationKey>(FORMATIONS[0]);
  const [level, setLevel] = useState<Level>(appLevel);

  const legend = (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 14 }}>
      {([['Outfield', FE.orange], ['Keeper', GK_C]] as [string, string][]).map(([lbl, c]) => (
        <View key={lbl} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c }} />
          <T variant="small" tone="secondary">{lbl}</T>
        </View>
      ))}
      {/* The pitch is drawn tall, attacking up the screen (FormationDiagram labels it "attacking ↑").
          1.12 said "Own goal left · attacking right", left over from an older sideways drawing. */}
      <T variant="small" tone="muted">Own goal at the bottom · attacking up</T>
    </View>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{ paddingHorizontal: SPACE.gutter, paddingTop: 8, paddingBottom: 40, gap: 14 }}
      keyboardShouldPersistTaps="handled">
      <PillRow>
        {FORMATIONS.map(f => (
          <Pill
            key={f}
            label={f}
            tone="accent"
            active={f === selected}
            // Pill gives the light haptic tick itself.
            onPress={() => setSelected(f)}
            accessibilityLabel={`Formation ${f}`}
          />
        ))}
      </PillRow>

      <ZoomableField>
        <FormationDiagram team={synthTeam(selected)} />
      </ZoomableField>

      {legend}

      <T variant="body" tone="secondary">Pick a formation to see its shape and what it does well.</T>

      {/* COACH'S READ: the same content as 1.12 (FORMATION_EXPLANATIONS at the chosen level). The
          formation chip is marker yellow: this block is the coach explaining it. */}
      <Card padding={18} style={{ gap: 12 }}>
        <Pill label={selected} tone="marker" />
        <T variant="eyebrow" tone="muted">{`Coach's read · ${selected}`}</T>
        <LevelPills value={level} onChange={setLevel} language={language} />
        <T variant="body">{FORMATION_EXPLANATIONS[selected]?.[level] ?? ''}</T>
      </Card>
    </ScrollView>
  );
}
