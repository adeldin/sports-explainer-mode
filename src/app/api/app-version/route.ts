import { NextRequest, NextResponse, after } from 'next/server';
import { redisCmd } from '../_lib/redis';
import { LATEST_APP_VERSIONS } from './latest';

// Newest app version for the "Update available" nudge. Public, no key, nothing about the user.
//
//   GET /api/app-version?p=ios&v=1.11.0   ->  {"ios":"1.10.0","android":"1.10.0"}
//
// The numbers live in ./latest.ts (a website change, not an app release). p and v are optional:
// when both are valid we add 1 to today's tally for that platform and version (no device id,
// user id, IP or header is read or stored). Counting is best-effort and runs after the answer
// is sent, so a database problem never slows or breaks the check.
//
// Storage: one hash per UTC day, key appver:v1:YYYY-MM-DD, field "<platform>|<version>", 60 days.
// GET ?counts=N (1..60) reads the tallies back as plain text, summed over the last N days.

// CORS: identical to /api/feedback and /api/usage.
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const KEY_PREFIX = 'appver:v1:';
const TTL_SECONDS = 5184000; // 60 days
const DAY_MS = 86400000;
const PLATFORMS = new Set(['ios', 'android']);
const VERSION_RE = /^\d{1,4}(\.\d{1,4}){0,3}$/;

const dayKey = (d: Date) => `${KEY_PREFIX}${d.toISOString().slice(0, 10)}`;

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;

  const countsParam = params.get('counts');
  if (countsParam !== null) return readCounts(countsParam);

  const p = params.get('p');
  const v = params.get('v');
  if (p && v && PLATFORMS.has(p) && VERSION_RE.test(v)) {
    after(async () => {
      try {
        const key = dayKey(new Date());
        const n = await redisCmd(['HINCRBY', key, `${p}|${v}`, 1]);
        if (Number(n) === 1) await redisCmd(['EXPIRE', key, TTL_SECONDS]);
      } catch { /* counting pauses; the app never notices */ }
    });
  }

  // private: the phone may keep it for 10 minutes, but the CDN must not, or the counts stop.
  return NextResponse.json(
    { ios: LATEST_APP_VERSIONS.ios, android: LATEST_APP_VERSIONS.android },
    { headers: { ...corsHeaders, 'Cache-Control': 'private, max-age=600' } },
  );
}

// Upstash REST returns HGETALL as a flat [field, value, field, value, ...] array.
function parseHash(result: unknown): [string, number][] {
  if (Array.isArray(result)) {
    const out: [string, number][] = [];
    for (let i = 0; i + 1 < result.length; i += 2) out.push([String(result[i]), Number(result[i + 1])]);
    return out;
  }
  if (result && typeof result === 'object') {
    return Object.entries(result as Record<string, unknown>).map(([k, val]) => [k, Number(val)]);
  }
  return [];
}

async function readCounts(raw: string) {
  const headers = { ...corsHeaders, 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' };
  const n = parseInt(raw, 10);
  const days = Math.min(60, Math.max(1, Number.isFinite(n) ? n : 14));
  const now = Date.now();
  const dates = Array.from({ length: days }, (_, i) => new Date(now - (days - 1 - i) * DAY_MS));
  const from = dates[0].toISOString().slice(0, 10);
  const to = dates[dates.length - 1].toISOString().slice(0, 10);
  const title = `SportsWise version checks, ${from} to ${to} (UTC days)`;
  try {
    const results = await Promise.all(dates.map(d => redisCmd(['HGETALL', dayKey(d)])));
    const totals = new Map<string, number>();
    for (const res of results) {
      for (const [field, count] of parseHash(res)) {
        if (Number.isFinite(count)) totals.set(field, (totals.get(field) ?? 0) + count);
      }
    }
    const lines: string[] = [];
    for (const platform of ['ios', 'android']) {
      const rows = [...totals.entries()]
        .filter(([f]) => f.startsWith(`${platform}|`))
        .map(([f, c]) => ({ version: f.slice(platform.length + 1), count: c }))
        .sort((a, b) => b.count - a.count);
      const sum = rows.reduce((s, r) => s + r.count, 0);
      const newest = LATEST_APP_VERSIONS[platform as 'ios' | 'android'] || '(nudge off)';
      lines.push('', `${platform} (newest set: ${newest}), ${sum} checks`);
      if (!rows.length) lines.push('  (no checks in this period)');
      for (const r of rows) {
        const share = sum ? Math.round((r.count / sum) * 100) : 0;
        lines.push(`  ${r.version.padEnd(12)}${String(r.count).padStart(8)}${String(share).padStart(6)}%`);
      }
    }
    lines.push('', 'Counts are app version checks (about one per app session), not people.');
    return new NextResponse(`${title}\n${lines.join('\n')}\n`, { headers });
  } catch {
    return new NextResponse(`${title}\n(counter unavailable)\n`, { status: 503, headers });
  }
}
