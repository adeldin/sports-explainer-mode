import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../lib/theme';
import { Language } from '../lib/api';
import { UI_STRINGS } from '../lib/strings';
import { TV_SERVICES } from '../lib/watchApps';
import { useTvService, setTvService } from '../lib/tvService';
import { T, Sheet, ListGroup, ListRow } from './ui2';

// "How do you watch live TV?": pick YouTube TV, Hulu + Live TV, Fubo, Sling or DIRECTV once, and
// the watch buttons for ordinary TV channels open that app. Opened from the pre-game card and from
// Settings. A pick closes the sheet.
export default function TvServiceSheet({ visible, onClose, language }: { visible: boolean; onClose: () => void; language: Language }) {
  const { theme } = useTheme();
  const S = UI_STRINGS[language];
  const current = useTvService();
  const pick = (key: string) => { Haptics.selectionAsync(); setTvService(key); onClose(); };
  const tick = <Ionicons name="checkmark" size={18} color={theme.accentText} />;
  return (
    <Sheet visible={visible} onClose={onClose} title={S.tvServiceTitle} closeLabel={S.back}>
      <ListGroup>
        <ListRow label={S.tvServiceOwn} onPress={() => pick('')} selected={!current} right={!current ? tick : <></>} />
        {TV_SERVICES.map(s => (
          <ListRow key={s.key} label={s.name} onPress={() => pick(s.key)} selected={current === s.key} right={current === s.key ? tick : <></>} />
        ))}
      </ListGroup>
      <T variant="small" tone="muted" style={{ marginTop: 12, marginHorizontal: 4 }}>{S.tvServiceHint}</T>
    </Sheet>
  );
}
