// PURE rules for the "Update available" nudge. No React, no storage, no network, so
// scripts/test-update-nudge.mjs can check every case. The runtime side is lib/appUpdate.ts.

export const HIDE_DAYS_AFTER_CLOSE = 7;
export const MAX_CLOSES_PER_VERSION = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

// "1.10.0" -> [1, 10, 0]. Anything that is not plain numbers with dots (1 to 4 parts) -> null.
export function parseVersion(v: unknown): number[] | null {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  if (!/^\d{1,4}(\.\d{1,4}){0,3}$/.test(s)) return null;
  return s.split('.').map(Number);
}

// Number by number, missing parts count as 0 (1.10 equals 1.10.0). -1, 0 or 1; null if either is bad.
export function compareVersions(a: unknown, b: unknown): -1 | 0 | 1 | null {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  if (!pa || !pb) return null;
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i] ?? 0;
    const y = pb[i] ?? 0;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

// The newest version for this platform from the server answer, or null (off, missing or garbled).
export function latestFromResponse(json: unknown, platform: string): string | null {
  if (!json || typeof json !== 'object') return null;
  const v = (json as Record<string, unknown>)[platform];
  return parseVersion(v) ? (v as string).trim() : null;
}

// True only when both versions are valid and the installed one is strictly older.
// A test build newer than the server value, or any bad value, is never "behind".
export function isBehind(installed: unknown, latest: unknown): boolean {
  return compareVersions(installed, latest) === -1;
}

export interface NudgeRecord {
  version: string | null;      // the newest version this record is about
  lastShownDay: string | null; // local day key YYYY-MM-DD the banner last showed
  dismissCount: number;        // X presses for `version`
  hiddenUntil: number | null;  // ms timestamp; banner stays hidden until then
}

export const EMPTY_RECORD: NudgeRecord = { version: null, lastShownDay: null, dismissCount: 0, hiddenUntil: null };

export function loadNudgeRecord(raw: string | null): NudgeRecord {
  if (!raw) return { ...EMPTY_RECORD };
  try {
    const o = JSON.parse(raw) as Partial<NudgeRecord> | null;
    if (!o || typeof o !== 'object') return { ...EMPTY_RECORD };
    return {
      version: typeof o.version === 'string' ? o.version : null,
      lastShownDay: typeof o.lastShownDay === 'string' ? o.lastShownDay : null,
      dismissCount: typeof o.dismissCount === 'number' && o.dismissCount >= 0 ? Math.floor(o.dismissCount) : 0,
      hiddenUntil: typeof o.hiddenUntil === 'number' ? o.hiddenUntil : null,
    };
  } catch {
    return { ...EMPTY_RECORD };
  }
}

// Local calendar day, so "once per day" follows the user's own midnight.
export function dayKey(now: number): string {
  const d = new Date(now);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// A record about an older "newest" version does not count against a newer one: start again.
export function recordFor(record: NudgeRecord, latest: string): NudgeRecord {
  return record.version === latest ? record : { ...EMPTY_RECORD, version: latest };
}

export type BannerReason = 'ok' | 'not-behind' | 'tapped-this-session' | 'closed-too-often' | 'hidden' | 'shown-today';

export function decideBanner(input: {
  installed: string | null;
  latest: string | null;
  record: NudgeRecord;
  tappedThisSession: boolean;
  now: number;
}): { show: boolean; reason: BannerReason } {
  const { installed, latest, tappedThisSession, now } = input;
  if (!latest || !isBehind(installed, latest)) return { show: false, reason: 'not-behind' };
  if (tappedThisSession) return { show: false, reason: 'tapped-this-session' };
  const r = recordFor(input.record, latest);
  if (r.dismissCount >= MAX_CLOSES_PER_VERSION) return { show: false, reason: 'closed-too-often' };
  if (r.hiddenUntil !== null && now < r.hiddenUntil) return { show: false, reason: 'hidden' };
  if (r.lastShownDay === dayKey(now)) return { show: false, reason: 'shown-today' };
  return { show: true, reason: 'ok' };
}

export function afterShown(record: NudgeRecord, latest: string, now: number): NudgeRecord {
  return { ...recordFor(record, latest), lastShownDay: dayKey(now) };
}

export function afterClose(record: NudgeRecord, latest: string, now: number): NudgeRecord {
  const r = recordFor(record, latest);
  return { ...r, dismissCount: r.dismissCount + 1, hiddenUntil: now + HIDE_DAYS_AFTER_CLOSE * DAY_MS };
}
