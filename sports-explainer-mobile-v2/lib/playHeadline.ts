// Derive the Play Card's one-line headline from play text the app ALREADY has — no
// backend call, no added latency (Step D, locked decision). Pure + testable.
//
// Order: prefer the real ESPN play description; else the first sentence of the lesson
// ("THE PLAY" body); else the caller's localized fallback. Never empty/undefined.
// Visual truncation is the UI's job (numberOfLines) — this returns the chosen text.

// Lowercased placeholders that are NOT real play descriptions (the backend's default
// play/context strings + the "Latest Play" label) — these fall through to the lesson.
const GENERIC_PLAY = new Set([
  'a key play just happened',
  'live game in progress',
  'latest play',
]);

// Words that end in a full stop without ending the sentence ("The No. 4 Bulldogs", "St. Louis").
const ABBREV = new Set(['no', 'nos', 'vs', 'st', 'jr', 'sr', 'dr', 'mr', 'mrs', 'ms', 'mt', 'ft', 'u.s']);

/** The first sentence of a text. Shared by the play headline and the Today hero's recap line. */
export function firstSentence(text: string): string {
  // A stop, "!" or "?" followed by a space or the end closes the sentence (so "95.4" does not),
  // unless the stop belongs to an abbreviation ("No."), an initial ("J. Fette"), or the next word
  // starts in lower case. Falls back to the whole text when nothing closes it.
  const s = (text ?? '').trim();
  const re = /[.!?]+(?=\s|$)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    const end = m.index + m[0].length;
    if (m[0] === '.') {
      const word = (/([A-Za-z.]+)$/.exec(s.slice(0, m.index))?.[1] ?? '');
      const next = s.slice(end).trimStart().charAt(0);
      const initial = /^[A-Z]$/.test(word);
      const lower = next !== '' && next === next.toLowerCase() && next !== next.toUpperCase();
      if (next !== '' && (ABBREV.has(word.toLowerCase()) || initial || lower)) continue;
    }
    return s.slice(0, end).trim();
  }
  return s;
}

export function derivePlayHeadline(
  playText: string | undefined,   // result.rawPlay ?? result.playType (ESPN description)
  simple: string | undefined,     // result.simple (the lesson body of THE PLAY)
  fallback: string,               // localized "A key play just happened"-style string
): string {
  const pt = (playText ?? '').trim();
  if (pt && !GENERIC_PLAY.has(pt.toLowerCase())) return pt;
  const sm = (simple ?? '').trim();
  if (sm) return firstSentence(sm);
  return fallback;
}
