// Shared scoreboard → Game[] fetcher (extracted from LiveScreen.fetchGames, Option A).
// BEHAVIOR-PRESERVING LIFT: the rugby $ref expansion, phantom dedup, status
// normalization, and timezone-safe local-date window are moved here verbatim — no
// logic changes. LiveScreen.fetchGames is now a thin wrapper around this (it keeps
// its own LiveScreen-only bits: learn-context, favorites sort, setGames, auto-select).
// Watch Next (lib/watchNext.ts) reuses this same function to gather candidates.

import { Sport, API_URL } from './api';

// A probable starter (MLB probable pitcher today; other sports have no analog). `record` is ESPN's
// pre-formatted "(W-L, ERA)" string, ready to display verbatim.
export interface GameProbable {
  name: string;
  record?: string;
  headshot?: string;
}

export interface Game {
  id: string;
  homeTeam: string;
  awayTeam: string;
  // Full ESPN display names (e.g. "Spain") — ADDITIVE, alongside the abbreviation-preferred
  // homeTeam/awayTeam (e.g. "ESP") which the score cards use. Needed to match Highlightly event
  // team names for the Match Timeline crest. Optional: absent for feeds without a displayName.
  homeTeamFull?: string;
  awayTeamFull?: string;
  homeScore: string;
  awayScore: string;
  homeLogo?: string;
  awayLogo?: string;
  status: string;       // display label: "FT" / "Scheduled" / live clock, etc.
  isLive: boolean;
  // --- ADDITIVE (beyond the pure lift) — needed by Watch Next selection; existing
  // LiveScreen consumers ignore these, so game-loading behavior is unchanged. ---
  state?: string;       // raw ESPN state: 'pre' | 'in' | 'post'
  startTime?: number;   // epoch ms from the event date (window filter + tiebreak)
  // --- ADDITIVE (Build 2): optional pre-game "tune-in" fields, retained WHEN PRESENT. All degrade
  // gracefully — MLB carries the full set; a bare World Cup fixture has only matchup/time/venue/TV.
  // Existing consumers (GameCard / live / recap / Watch Next) ignore these entirely. ---
  venue?: string;        // venue.fullName, e.g. "Truist Park"
  venueCity?: string;    // "City, ST" from venue.address (city + state when present)
  broadcasts?: string[]; // deduped network/streaming names from BOTH broadcasts + geoBroadcasts
  homeRecord?: string;   // overall W-L summary, e.g. "50-34" (MLB rich; empty for knockout soccer)
  awayRecord?: string;
  homeProbable?: GameProbable; // MLB probable starter (name + "(W-L, ERA)" + headshot)
  awayProbable?: GameProbable;
  weather?: { displayValue?: string; temperature?: number }; // outdoor-MLB color; absent elsewhere
  stage?: string;        // prettified season stage/round, e.g. "Round of 32" — educational stakes
                         // context for newcomers. From event.season.slug; "regular-season" suppressed.
  // --- ADDITIVE (Gate 12): team flag/crest presentation values (cricket national sides today).
  // Emoji OR an https URL — GameCard branches Text-vs-Image on the value, so a future licensed
  // flag-art source is a backend values-only swap. Unset for every non-cricket sport. ---
  homeFlag?: string;
  awayFlag?: string;
  // --- ADDITIVE (college): ESPN group id per SIDE, not per game. Non-conference matchups are the
  // norm in college — an SEC team hosting an FCS opponent has two different ids — so the conference
  // filter matches EITHER side. A single per-game field would drop exactly the marquee out-of-
  // conference games people most want to find. Unset for every non-college sport. ---
  homeConferenceId?: string;
  awayConferenceId?: string;
  // AP/coaches poll position where the feed carries one. ESPN encodes UNRANKED as 99, which would
  // render as a "#99" badge if passed through naively, so 99 is normalized to undefined here.
  homeRank?: number;
  awayRank?: number;
  // --- ADDITIVE (2.0 poster): team colours ('#rrggbb'), the short name ("Golden Knights") and the
  // points in each period, so the Game view's poster has them for every ESPN sport, not only the
  // ones with a game summary. Read only by gameSummary.headerFromGame. Unset where the feed does
  // not carry them: soccer has no per-period scores on the scoreboard, and rugby's Core API gives
  // linescores as a $ref that is not resolved. ---
  homeColor?: string;
  awayColor?: string;
  homeAltColor?: string;
  awayAltColor?: string;
  homeShort?: string;
  awayShort?: string;
  homeLinescores?: (number | null)[];
  awayLinescores?: (number | null)[];
  sport: string;
}

// ESPN config per sport. `core` sports (rugby) are NOT on the normal scoreboard API
// and need the two-step Core-API $ref fetch. Leagues match the backend so the gameId
// we send is found server-side. (Moved from LiveScreen; imported back there.)
// `liveFormat` is an ORTHOGONAL live-surface hint (independent of learnMode): 'leaderboard' marks a
// sport that, when a live event exists, renders a leaderboard instead of head-to-head game cards.
// Golf keeps learnMode:true (its Q&A/FAQ/Academy stay) AND gains liveFormat:'leaderboard'. Tennis
// likewise keeps learnMode:true AND gains liveFormat:'tennis' (its live matches come from the
// /api/tennis-live endpoint, not ESPN — fetchScoreboard still returns [] for it).
// `provider` selects the data source: absent/'espn' = ESPN base (default). Future: 'sportradar'.
export type SportCfg = { espnSport?: string; league?: string; core?: boolean; learnMode?: boolean; liveFormat?: 'leaderboard' | 'tennis'; provider?: 'espn' | 'zyla' | 'cricket' };
export const SPORT_CONFIG: Record<Sport, SportCfg> = {
  mlb: { espnSport: 'baseball', league: 'mlb' },
  nhl: { espnSport: 'hockey', league: 'nhl' },
  nba: { espnSport: 'basketball', league: 'nba' },
  nfl: { espnSport: 'football', league: 'nfl' },
  // College football and men's college basketball. Ordinary site-API leagues — same shape as NFL/NBA
  // (two competitors, logos, venue, broadcasts), plus two fields the pro leagues don't carry:
  // team.conferenceId and curatedRank. Both are load-bearing here: measured 2026-08-14, a single
  // September Saturday is 68 FBS games, so the conference chip row is what makes the board usable.
  cfb: { espnSport: 'football', league: 'college-football' },
  cbb: { espnSport: 'basketball', league: 'mens-college-basketball' },
  soccer: { espnSport: 'soccer', league: 'usa.1' },
  // World Cup — PARKED until 2030, not deleted. The 2026 tournament ended 2026-07-19; probed
  // 2026-08-13, fifa.world returns 104 PAST events and 0 future ones across a 400-day lookahead.
  // learnMode:true is what actually switches it off: fetchScoreboard returns [] for learnMode
  // sports, which closes all three fetch paths at once (the soccer board, gatherWatchCandidates,
  // and findUpcomingGames) instead of needing a guard in each.
  //
  // The KEY, the espn config, and all the World Cup content (facts, quizzes, FAQs, Academy
  // coverage, SOCCER_KEYS membership) deliberately stay. Two reasons: isSoccer('worldcup') must
  // keep returning true or a game starred back in July misroutes to the wrong Coach's Corner, and
  // the content is evergreen — Brazil still has five titles. Re-enabling in 2030 is removing
  // learnMode here and restoring the SOCCER_LEAGUES row.
  worldcup: { espnSport: 'soccer', league: 'fifa.world', learnMode: true },
  rugby: { espnSport: 'rugby', league: '270557', core: true },
  wnba: { espnSport: 'basketball', league: 'wnba' },
  epl: { espnSport: 'soccer', league: 'eng.1' },
  laliga: { espnSport: 'soccer', league: 'esp.1' },
  // Serie A + Bundesliga — same ESPN site-API shape as EPL/La Liga (verified: two competitors with
  // logos, summary with boxscore teams). No new provider, no key.
  seriea: { espnSport: 'soccer', league: 'ita.1' },
  bundesliga: { espnSport: 'soccer', league: 'ger.1' },
  mlr: { espnSport: 'rugby', league: '289262', core: true },
  // World Rugby Nations Cup (internal key 'nationscup', comp_id 726) — Zyla-sourced, NOT on ESPN.
  // The provider:'zyla' branch in fetchScoreboard diverts to fetchZylaBoard before the ESPN path.
  nationscup: { provider: 'zyla' },
  // Filter-only ESPN rugby leagues (NO top-level tile) — folded into the Rugby board via the league
  // filter in a later gate. Same Core-API two-step fetch as URC/MLR (espnSport 'rugby').
  sixnations: { espnSport: 'rugby', league: '180659', core: true },
  // Super Rugby Pacific (Australia / New Zealand / Pacific Islands), season Feb–June — the half of
  // the calendar URC and the Six Nations leave empty. The league identifier is ESPN's SLUG (242041),
  // NOT its numeric league id (8326): the numeric id returns zero events from the core events
  // endpoint. Same convention as every other rugby key here — 270557 and 289262 are slugs too.
  superrugby: { espnSport: 'rugby', league: '242041', core: true },
  nationschamp: { espnSport: 'rugby', league: '17567', core: true },
  // European club rugby, Oct–May — the two-tier knockout that runs ALONGSIDE the URC/Premiership
  // league season, so it fills the same calendar rather than extending it. Champions Cup is the
  // top tier, Challenge Cup the second. Slugs, like every rugby key here. Verified 2026-08-14:
  // 48 and 36 forward fixtures from 2026-10-13, with resolved team names, logos and venues.
  championscup: { espnSport: 'rugby', league: '271937', core: true },
  challengecup: { espnSport: 'rugby', league: '272073', core: true },
  // Learn Mode sports — tennis/golf fetch tournament context.
  tennis: { espnSport: 'tennis', league: 'atp', learnMode: true, liveFormat: 'tennis' },
  golf: { espnSport: 'golf', league: 'pga', learnMode: true, liveFormat: 'leaderboard' },
  // Cricket — OUR backend's /api/cricket (committed Cricsheet snapshot), NOT ESPN. The
  // provider:'cricket' branch in fetchScoreboard diverts to fetchCricketBoard before the ESPN
  // path. When the backend kill-switch (CRICKET_LIVE) is off the board is [] → LiveScreen's
  // empty-board clause re-enters learn mode, so the teaching surface is preserved.
  cricket: { provider: 'cricket' },
};

// Fetch a single sport's scoreboard and return normalized Game[] (post-dedup,
// pre-sort). Learn-mode / off-season sports return [] (no head-to-head games), which
// is also why the Watch Next gatherer can call this for every sport safely.
// `isCancelled` is checked once after the network work so a superseded caller commits
// nothing; the LiveScreen wrapper ALSO checks before setState (identical behavior).
// Zyla-provider board (Gate 2): the World Rugby Nations Cup board comes from OUR backend, which holds
// the Zyla key server-side and returns already-normalized canonical Game[]. This client holds NO key
// and does NO re-normalize — it only calls the backend. Best-effort: any failure → [] (never throws),
// and when RUGBY_LIVE is unset the backend returns { matches: [] }, so this naturally yields [].
// Backend endpoint derived from the shared API_URL (single source of truth in lib/api.ts).
const RUGBY_LIVE_URL = API_URL.replace('/api/explain', '/api/rugby-live');
async function fetchZylaBoard(
  sport: Sport,
  isCancelled: () => boolean = () => false,
  date?: Date,
): Promise<Game[]> {
  try {
    const response = await fetch(RUGBY_LIVE_URL, { method: 'GET' });
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data?.matches) ? data.matches : [];
  } catch {
    return [];
  }
}

// Cricket board — same posture as fetchZylaBoard (backend-normalized Game[], no key, no
// re-normalize, best-effort []). ALWAYS fetches the FULL board (no date param) — the rugby
// client-filter model: date filtering happens in LiveScreen's displayGames, so `games` never
// shrinks, the board-derived date strip stays mounted across date taps, and an empty date can't
// trip learnMode's empty-board clause (Gate 12 Bug 2: server-filtering stranded the user on a
// dateless EmptyState). The API keeps ?date= support; mobile deliberately doesn't use it.
const CRICKET_URL = API_URL.replace('/api/explain', '/api/cricket');
async function fetchCricketBoard(): Promise<Game[]> {
  try {
    const response = await fetch(CRICKET_URL, { method: 'GET' });
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data?.matches) ? data.matches : [];
  } catch {
    return [];
  }
}

export async function fetchScoreboard(
  sport: Sport,
  isCancelled: () => boolean = () => false,
  date?: Date,   // when set, fetch THAT local day's games (date strip). Default: today's bare scoreboard.
): Promise<Game[]> {
  const cfg = SPORT_CONFIG[sport];
  if (!cfg || cfg.learnMode) return [];
  // Zyla-provider sports bypass the entire ESPN path — placed BEFORE the off-season guard on purpose
  // (isOffSeason reads ESPN-shaped SEASON_WINDOWS, which would wrongly short-circuit a Zyla sport).
  if (cfg.provider === 'zyla') return fetchZylaBoard(sport, isCancelled, date);
  // Cricket bypasses the ESPN path the same way (no SEASON_WINDOWS entry either — kept symmetric).
  // Note: the date arg is deliberately NOT forwarded — cricket client-filters (see fetchCricketBoard).
  if (cfg.provider === 'cricket') return fetchCricketBoard();
  // NO calendar gate here, deliberately. There used to be one — `if (!date && isOffSeason(sport))
  // return []` — which skipped the network call for any sport outside a hardcoded month window.
  // It was a fetch-saving optimization that quietly outranked the live feed: NFL's window ran
  // Sep–Feb, so a live August preseason game came back as "no games" without ESPN ever being asked.
  // The same table also had MLB ending in October (the World Series runs into November), MLS ending
  // in October (MLS Cup is December) and NHL starting in October (preseason is late September), so
  // the failure was structural rather than one bad row.
  //
  // ESPN is the authority on whether games exist, and it answers that question for free on every
  // call. An out-of-season sport simply returns no events, which every caller already handles.
  // The month table survives only to phrase the empty state ("season runs September to February").

  // Team labels: prefer abbreviation, fall back for sports that lack it (rugby/soccer).
  const teamName = (c: any) =>
    c?.team?.abbreviation || c?.team?.shortDisplayName || c?.team?.displayName || '?';
  const scoreOf = (c: any) => {
    const s = c?.score;
    if (s == null) return '0';
    return typeof s === 'object' ? String(s.displayValue ?? s.value ?? '0') : String(s);
  };
  // Site API gives team.logo (a URL); Core API (rugby) gives team.logos[].href.
  const logoOf = (c: any): string | undefined =>
    c?.team?.logo || c?.team?.logos?.[0]?.href || undefined;
  // --- Build 2 pre-game extractors (all defensive: return undefined when the field is absent) ---
  // Overall W-L only (records[] is [overall, home, road]); prefer the total/overall entry.
  const recordOf = (c: any): string | undefined => {
    const recs: any[] = c?.records || [];
    const overall = recs.find((r: any) => r?.type === 'total' || r?.name === 'overall') || recs[0];
    return overall?.summary || undefined;
  };
  const probableOf = (c: any): GameProbable | undefined => {
    const p = (c?.probables || [])[0];
    const name = p?.athlete?.fullName || p?.athlete?.displayName;
    if (!name) return undefined;
    return { name: String(name), record: p?.record ? String(p.record) : undefined, headshot: p?.athlete?.headshot || undefined };
  };
  // Season stage/round for newcomer stakes context. Prettify the kebab slug ("round-of-32" →
  // "Round of 32"); suppress the noise cases (regular/pre season) → undefined so nothing renders.
  const prettyStage = (slug?: string): string | undefined => {
    if (!slug || slug === 'regular-season' || slug === 'preseason') return undefined;
    const small = new Set(['of', 'the', 'and']);
    return slug.split('-')
      .map((w, i) => (small.has(w) && i > 0 ? w : w.charAt(0).toUpperCase() + w.slice(1)))
      .join(' ');
  };
  // Weather condition TEXT. ESPN INCONSISTENTLY swaps displayValue <-> conditionId: usually the
  // human label is in displayValue ("Partly sunny", conditionId "3"), but sometimes it's flipped
  // (displayValue "1", conditionId "Sunny"). Pick whichever field is NON-numeric as the label;
  // undefined if neither is text (→ card shows temp only, no trailing ", 1").
  const weatherText = (w: any): string | undefined => {
    const isNum = (v: any) => typeof v === 'string' && /^\d+$/.test(v.trim());
    const dv = w?.displayValue, ci = w?.conditionId;
    if (dv && !isNum(dv)) return String(dv);
    if (ci && !isNum(ci)) return String(ci);
    return undefined;
  };
  // TV/streaming — merge BOTH broadcasts (names[]) and geoBroadcasts (media.shortName), deduped.
  const broadcastsOf = (comp: any): string[] | undefined => {
    const names: string[] = [];
    // Array.isArray, NOT `|| []`. The Core API (rugby) sends `broadcasts` as a single { $ref } object
    // once a broadcaster is assigned, and an object is truthy but not iterable: the old `|| []` threw
    // inside toGame, the throw sank the whole league, and every rugby league with a televised fixture
    // came back empty. Seen 2026-11-28: a blank Rugby tile minutes before Japan at Wales.
    const list = (v: any): any[] => (Array.isArray(v) ? v : []);
    for (const b of list(comp?.broadcasts)) for (const n of list(b?.names)) if (n) names.push(String(n));
    for (const g of list(comp?.geoBroadcasts)) { const sn = g?.media?.shortName; if (sn) names.push(String(sn)); }
    const uniq = Array.from(new Set(names));
    return uniq.length ? uniq : undefined;
  };
  // ESPN uses 99 for "unranked" rather than omitting the field — pass it through and every college
  // team gets a #99 badge.
  const rankOf = (c: any): number | undefined => {
    const r = c?.curatedRank?.current ?? c?.rank;
    const n = typeof r === 'number' ? r : Number(r);
    return Number.isFinite(n) && n > 0 && n < 99 ? n : undefined;
  };
  // 2.0 poster extractors (defensive: undefined when absent or not the expected shape).
  const colorOf = (v: unknown): string | undefined =>
    typeof v === 'string' && /^#?[0-9a-f]{6}$/i.test(v) ? `#${v.replace(/^#/, '').toLowerCase()}` : undefined;
  const linescoresOf = (c: { linescores?: unknown } | undefined): (number | null)[] | undefined => {
    const ls = c?.linescores;
    if (!Array.isArray(ls) || !ls.length) return undefined;
    return ls.map((l: { value?: unknown; displayValue?: unknown } | null) => {
      const v = l?.value ?? l?.displayValue;
      const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
      return Number.isFinite(n) ? n : null;
    });
  };
  const toGame = (e: any): Game => {
    const comp = e.competitions?.[0];
    const home = comp?.competitors?.find((c: any) => c.homeAway === 'home');
    const away = comp?.competitors?.find((c: any) => c.homeAway === 'away');
    // Core events carry status on competitions[0].status (resolved in expandEvent);
    // site events carry it on the event. Prefer whichever is present.
    const st = comp?.status?.type ? comp.status : e.status;
    // ESPN's clock for some rugby competitions never moves: it reads "1'" (clock 0) for the whole
    // match (seen 2026-11-29, Argentina v Scotland: "1'" while the scoring log was at 11' and still
    // "1'" at about 37'). A minute that is plainly wrong is worse than none, so once the match is
    // more than five minutes old a live "1'" is dropped and the screens say just "Live".
    const stuckClock = st?.type?.state === 'in' && Number(st?.clock) === 0
      && String(st?.type?.shortDetail || '').trim() === "1'"
      && !!e.date && Date.now() - Date.parse(e.date) > 5 * 60000;
    return {
      id: String(e.id),
      homeTeam: teamName(home),
      awayTeam: teamName(away),
      homeTeamFull: home?.team?.displayName || home?.team?.shortDisplayName || teamName(home),
      awayTeamFull: away?.team?.displayName || away?.team?.shortDisplayName || teamName(away),
      homeScore: scoreOf(home),
      awayScore: scoreOf(away),
      homeLogo: logoOf(home),
      awayLogo: logoOf(away),
      status: stuckClock ? '' : (st?.type?.shortDetail || st?.type?.description || ''),
      isLive: st?.type?.state === 'in',
      state: st?.type?.state,                          // ADDITIVE
      startTime: e.date ? Date.parse(e.date) : undefined, // ADDITIVE
      // ADDITIVE (Build 2) — optional tune-in fields; undefined when the feed doesn't carry them.
      venue: comp?.venue?.fullName || undefined,
      venueCity: comp?.venue?.address?.city
        ? `${comp.venue.address.city}${comp.venue.address.state ? `, ${comp.venue.address.state}` : ''}`
        : undefined,
      broadcasts: broadcastsOf(comp),
      homeRecord: recordOf(home),
      awayRecord: recordOf(away),
      homeProbable: probableOf(home),
      awayProbable: probableOf(away),
      weather: e?.weather
        ? { displayValue: weatherText(e.weather),
            temperature: typeof e.weather.temperature === 'number' ? e.weather.temperature : undefined }
        : undefined,
      stage: prettyStage(e?.season?.slug),
      homeConferenceId: home?.team?.conferenceId != null ? String(home.team.conferenceId) : undefined,
      awayConferenceId: away?.team?.conferenceId != null ? String(away.team.conferenceId) : undefined,
      homeRank: rankOf(home),
      awayRank: rankOf(away),
      homeColor: colorOf(home?.team?.color),
      awayColor: colorOf(away?.team?.color),
      homeAltColor: colorOf(home?.team?.alternateColor),
      awayAltColor: colorOf(away?.team?.alternateColor),
      homeShort: home?.team?.shortDisplayName || home?.team?.name || undefined,
      awayShort: away?.team?.shortDisplayName || away?.team?.name || undefined,
      homeLinescores: linescoresOf(home),
      awayLinescores: linescoresOf(away),
      sport,
    };
  };

  let parsed: Game[] = [];

  if (cfg.core) {
    // Rugby: Core-API two-step — list event $refs over a date window, then resolve +
    // dedup. ESPN returns nested $ref URLs as cleartext http:// (iOS ATS blocks it) —
    // normalize every $ref to https before fetch.
    const httpsRef = (u: string) => u.replace(/^http:\/\//i, 'https://');
    // Anchor the window on the selected date (date strip) when set, else today. Wide -90d..+14d span (D5)
    // so older ESPN-league finals are discoverable in the date strip. Only rugby leagues are core:true,
    // so this only affects the merged Rugby board; rugby's low volume stays well under ESPN's caps.
    const anchor = date ?? new Date();
    // Build YYYYMMDD from LOCAL date parts — NOT toISOString() (UTC), which rolls the
    // day forward for users behind UTC and drops today's games off the window.
    const fmt = (d: Date) =>
      `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const DAY = 24 * 60 * 60 * 1000;
    const start = fmt(new Date(anchor.getTime() - 90 * DAY)); // -90d..+14d window (D5 widened reach)
    const end = fmt(new Date(anchor.getTime() + 14 * DAY));
    const evRes = await fetch(
      `https://sports.core.api.espn.com/v2/sports/${cfg.espnSport}/leagues/${cfg.league}/events?dates=${start}-${end}&limit=150`,
    );
    const evData = await evRes.json();
    const items: any[] = (evData.items || []).slice(0, 150); // D5: raised from 25 so a 90-day rugby span isn't truncated
    const resolvedEvents = (await Promise.all(
      items.map(async (it: any) => {
        try {
          const r = await fetch(httpsRef(it.$ref));
          return await r.json();
        } catch {
          return null;
        }
      }),
    )).filter(Boolean);
    // Dedup by event ID — ESPN can list the same fixture twice.
    const seen = new Set<string>();
    const uniqueEvents = resolvedEvents.filter((ev: any) => {
      if (seen.has(ev.id)) return false;
      seen.add(ev.id);
      return true;
    });

    // Core API competitors carry $ref pointers for team + score — resolve those (3s
    // timeout, '?'/'0' fallback) so toGame reads the Site-API shape unchanged.
    const fetchRef = async (url: string): Promise<any> => {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 3000);
      try {
        const r = await fetch(httpsRef(url), { signal: ctrl.signal });
        if (!r.ok) throw new Error(`ref ${r.status}`);
        return await r.json();
      } finally {
        clearTimeout(t);
      }
    };
    const expandCompetitor = async (c: any): Promise<any> => {
      let team = c?.team;
      let score = c?.score;
      const jobs: Promise<void>[] = [];
      if (team?.$ref && !team.abbreviation) {
        jobs.push(fetchRef(team.$ref).then(t => { team = t; }).catch(() => { team = undefined; }));
      }
      if (score?.$ref && !score.displayValue) {
        jobs.push(fetchRef(score.$ref).then(s => { score = s; }).catch(() => { score = undefined; }));
      }
      await Promise.all(jobs);
      return { ...c, team, score };
    };
    const expandEvent = async (ev: any): Promise<any> => {
      const comp = ev.competitions?.[0];
      if (!comp?.competitors) return ev;
      const competitors = await Promise.all(comp.competitors.map(expandCompetitor));
      // Core events store status as a $ref too — resolve it so toGame can read
      // FT / Scheduled / LIVE. Resilient: leave undefined on failure.
      let status = comp.status;
      if (status?.$ref) status = await fetchRef(status.$ref).catch(() => undefined);
      return { ...ev, competitions: [{ ...comp, competitors, status }, ...ev.competitions.slice(1)] };
    };
    const expandedEvents = await Promise.all(uniqueEvents.map(expandEvent));

    // Collapse ESPN's phantom duplicates (a real post/scored event plus a pre/0-0
    // swapped-teams twin with a different ID). Group by order-independent team pair;
    // keep every played leg (home-and-away series); drop a pre event only when it sits
    // within TWIN_MS of a played one, and collapse pre/pre twins that close together to
    // the lowest-ID (real-sequence) one.
    //
    // The time test is the whole point. A phantom is a copy of the SAME fixture, so it
    // shares its kickoff. The old rule ("any played game in the pair drops every pre")
    // also deleted real return fixtures, because the window reaches back 90 days: on
    // 2026-11-28 it hid Japan at Wales and New Zealand at England on the day they were
    // played, since both pairs had met earlier in November, plus three URC return legs.
    const TWIN_MS = 48 * 60 * 60 * 1000;
    const kickoff = (ev: any) => (ev?.date ? Date.parse(ev.date) : NaN);
    // Unknown kickoff counts as "same fixture", which is the old, cautious behaviour.
    const sameFixture = (a: any, b: any) => {
      const ta = kickoff(a), tb = kickoff(b);
      return !Number.isFinite(ta) || !Number.isFinite(tb) || Math.abs(ta - tb) <= TWIN_MS;
    };
    const teamId = (c: any) => String(c?.team?.id ?? '');
    const pairKey = (ev: any) =>
      ((ev.competitions?.[0]?.competitors || []).map(teamId).sort()).join('-');
    const isPlayed = (ev: any) => {
      const s = ev.competitions?.[0]?.status?.type?.state;
      return s === 'post' || s === 'in';
    };
    const groups = new Map<string, any[]>();
    for (const ev of expandedEvents) {
      const arr = groups.get(pairKey(ev));
      if (arr) arr.push(ev); else groups.set(pairKey(ev), [ev]);
    }
    const deduped: any[] = [];
    for (const group of groups.values()) {
      const played = group.filter(isPlayed);
      deduped.push(...played);
      const upcoming = group
        .filter(ev => !isPlayed(ev) && !played.some(p => sameFixture(p, ev)))
        .sort((a, b) => Number(a.id) - Number(b.id));
      const kept: any[] = [];
      for (const ev of upcoming) if (!kept.some(k => sameFixture(k, ev))) kept.push(ev);
      deduped.push(...kept);
    }
    // One event ESPN shapes unexpectedly must cost that one card, never the league's whole board.
    parsed = deduped.flatMap((ev: any) => {
      try { return [toGame(ev)]; } catch { return []; }
    });
  } else {
    // Date strip: fetch a specific day via ?dates=YYYYMMDD; default (no date) = bare "today".
    const q = date ? `?dates=${compactLocal(date)}` : '';
    const res = await fetch(
      `https://site.api.espn.com/apis/site/v2/sports/${cfg.espnSport}/${cfg.league}/scoreboard${q}`,
    );
    const data = await res.json();
    if (date) {
      // Explicit day: return exactly that LOCAL day's games. ESPN's dates=YYYYMMDD bleeds ±1 day
      // at the UTC boundary, so filter to the requested local day. The two today-only guards in
      // the else-branch are DELIBERATELY skipped here — the 24h-stale drop and end-of-season
      // clear would delete the very past finals we're navigating to.
      const wantDay = dashedLocal(date);
      parsed = (data?.events || [])
        .filter((e: any) => e?.date && localDayOf(e.date) === wantDay)
        .map(toGame);
    } else {
      // Belt-and-suspenders: drop completed games older than 24h so a stale scoreboard
      // can't surface last season's results even if isOffSeason misses.
      const now = Date.now();
      parsed = (data?.events || [])
        .filter((e: any) => {
          const isFinal = e.status?.type?.state === 'post';
          const ageMs = e.date ? now - new Date(e.date).getTime() : 0;
          return !(isFinal && ageMs > 24 * 60 * 60 * 1000);
        })
        .map(toGame);

      // End-of-season guard (date-aware): clear the list only when ESPN returns nothing
      // live/upcoming AND no game dated today-or-later — i.e. genuinely past completed
      // games. Daily sports (MLB) briefly show today's slate as `post`; those are dated
      // today/future, so we keep them.
      const todayStr = new Date().toISOString().slice(0, 10);
      const hasCurrent = (data?.events || []).some((e: any) => {
        const st = e.status?.type?.state;
        if (st === 'in' || st === 'pre') return true;
        return (e.date || '').slice(0, 10) >= todayStr;
      });
      if (!hasCurrent && parsed.length > 0) {
        parsed = [];
      }

      // Off-season guard, the mirror image of the one above and the replacement for the deleted
      // calendar gate. When a league is between seasons, ESPN's bare scoreboard does not return
      // nothing — it returns the NEXT scheduled events, which can be months away (checked in
      // August: NBA offered a single October 3rd game, NHL seven games on September 19th).
      //
      // Those are real, but they are not a slate. Letting them through would swap the Academy /
      // learn surface for one lone pre-game card dated two months out, which is a worse answer to
      // "what's on?" than the teaching content it replaced. So: if NOTHING is live and nothing is
      // scheduled inside the horizon, treat the day as empty and let the caller re-enter learn
      // mode — the same destination the calendar gate reached, arrived at from the data instead.
      //
      // Only fires in that off-season shape. Mid-season there is always something inside the
      // horizon, so this is inert. The horizon is generous (a fortnight) because in-season feeds
      // legitimately run a week or more ahead — NFL returns a full week, soccer a whole matchweek.
      const HORIZON_MS = 14 * 24 * 60 * 60 * 1000;
      const hasNearTerm = parsed.some(g =>
        g.isLive || g.startTime == null || g.startTime - now <= HORIZON_MS);

      // SLATE EXCEPTION — the case the horizon alone gets wrong.
      //
      // The guard above is aimed at a STRAGGLER: the single NBA game in October, the seven NHL games
      // in September. College football breaks that shape. Measured 2026-08-14, its bare board is 99
      // games running Aug 29 – Sep 7: an entire opening week, whose first kickoff lands 15 days out
      // and misses the fortnight horizon by one day. Blanking that sends someone who taps NCAAF to
      // an empty board a fortnight before the season — the exact failure this guard's own predecessor
      // (the calendar gate) was deleted for causing.
      //
      // A full slate is not a straggler, so size is the discriminator, bounded by a wider horizon so
      // it can't resurrect a genuinely distant season. Checked against every sport's real August
      // board: NBA (1 game, 50 days) and NHL (7 games, 36 days) still blank exactly as before,
      // college BASKETBALL still blanks (34 games but 80 days out — that season really is far away),
      // and college football now shows its Week 1 slate.
      const SLATE_HORIZON_MS = 30 * 24 * 60 * 60 * 1000;
      const SLATE_MIN_GAMES = 20;
      const hasImminentSlate = parsed.length >= SLATE_MIN_GAMES && parsed.some(g =>
        g.startTime != null && g.startTime - now <= SLATE_HORIZON_MS);

      if (!hasNearTerm && !hasImminentSlate && parsed.length > 0) {
        parsed = [];
      }
    }
  }

  if (isCancelled()) return [];
  return parsed;
}

// ============================================================================
// Event-model game-day discovery (for the prev/today/next date strip).
//
// Given a sport + anchor day, range-query a bounded window (±PRIMARY_REACH_DAYS)
// and group events by LOCAL day → the nearest game-day in each direction, widening
// FORWARD (Option-B) when the primary window is dry. Empty days simply don't
// appear in the grouping, so gap-skipping (e.g. a World Cup rest day, an MLB
// All-Star break) is free. Head-to-head SITE sports only: learn-mode
// (tennis/golf/cricket) and core (rugby/mlr) are excluded — they're not per-day
// head-to-head strips (golf is tournament-spanning). This is intentionally a
// LIGHT fetch: it reads only event.date (no team/score/$ref normalization), so
// it can scan a wide window cheaply, and it does NOT short-circuit on
// isOffSeason — the forward reach below is exactly how we find the next fixture
// across an offseason gap.
// ============================================================================

const DAY_MS = 24 * 60 * 60 * 1000;
// Primary window half-width: anchor ±PRIMARY_REACH_DAYS in one range call. Kept SMALL because
// ESPN's scoreboard caps a response at ~100 events, returned ASCENDING by date (first 100 kept,
// the rest silently dropped). A dense daily sport (MLB ≈ 15 games/day) blows past 100 in ~7 days,
// so a wide window (e.g. ±7d) truncates the FAR days and makes `next` skip real game-days. ±3d
// (≈7 days, ≤~100 even for MLB) captures the immediate prev/next reliably; the forward reach below
// handles anything sparser. NOTE: the cap is benign for `next`/the widen — ascending order means
// the nearest-future day always survives truncation.
const PRIMARY_REACH_DAYS = 3;
// Forward Option-B reach cap: never scan past +N days. Beyond this → "no upcoming games".
const FORWARD_REACH_DAYS = 45;

// LOCAL date formatters — mirror fetchScoreboard's timezone-safe `fmt` (NEVER toISOString/UTC,
// which rolls the day for users behind UTC). Compact YYYYMMDD feeds the ESPN `dates=` param;
// dashed YYYY-MM-DD is the day-key (lexicographic order == chronological order).
const compactLocal = (d: Date) =>
  `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
const dashedLocal = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const localDayOf = (iso: string) => dashedLocal(new Date(iso));

// Public local-day helpers for the date strip — keep the strip's Date <-> day-string math
// identical to the fetch filter above (never UTC).
export const toLocalDayString = (d: Date): string => dashedLocal(d);
// Parse a dashed YYYY-MM-DD as a LOCAL calendar day at NOON (noon dodges DST/tz edges that could
// shift the day). Feeding this back to fetchScoreboard(date) yields the same day it came from.
export function fromLocalDayString(day: string): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

const latestBefore = (days: string[], day: string): string | null => {
  const before = days.filter(d => d < day).sort();
  return before.length ? before[before.length - 1] : null;
};
const earliestAfter = (days: string[], day: string): string | null => {
  const after = days.filter(d => d > day).sort();
  return after.length ? after[0] : null;
};

// Light range/bare fetch: return the set of LOCAL game-days present for a site scoreboard
// query. `query` is '?dates=START-END', '?dates=SINGLE', or '' (bare = ESPN's current/next
// matchday). Network/parse failure → empty set (caller degrades to null prev/next).
async function fetchGameDays(cfg: SportCfg, query: string): Promise<Set<string>> {
  const days = new Set<string>();
  try {
    const res = await fetch(
      `https://site.api.espn.com/apis/site/v2/sports/${cfg.espnSport}/${cfg.league}/scoreboard${query}`,
    );
    const data = await res.json();
    for (const e of (data?.events || [])) {
      if (e?.date) days.add(localDayOf(e.date));
    }
  } catch { /* leave empty */ }
  return days;
}

export interface GameDayDiscovery {
  anchor: string;                 // local YYYY-MM-DD the search pivots on
  gameDays: string[];             // sorted unique local game-days seen within the scanned reach
  previousGameDay: string | null; // latest game-day strictly before the anchor (null if none)
  nextGameDay: string | null;     // earliest game-day strictly after the anchor (null if none within reach)
}

// Discover the nearest game-days around `anchorDate` for the date strip. prev = latest game-day
// before the anchor; next = earliest after (gap-skipping). If the primary ±7d window has no
// next game-day (offseason / intermittent slate), Option-B forward reach: (1) widen the FORWARD
// query out to the +FORWARD_REACH_DAYS cap, then (2) fall back to the bare scoreboard's
// "next matchday" (soccer offseason exposes the next real fixture only there) — but still respect
// the cap, so a fixture beyond the reach reads as "no upcoming games".
export async function discoverGameDays(
  sport: Sport,
  anchorDate: Date = new Date(),
): Promise<GameDayDiscovery> {
  const anchor = dashedLocal(anchorDate);
  const empty: GameDayDiscovery = { anchor, gameDays: [], previousGameDay: null, nextGameDay: null };
  const cfg = SPORT_CONFIG[sport];
  if (!cfg || cfg.learnMode || cfg.core || !cfg.espnSport || !cfg.league) return empty;

  // Primary window: anchor −PRIMARY_REACH_DAYS … +PRIMARY_REACH_DAYS in ONE range call.
  const start = compactLocal(new Date(anchorDate.getTime() - PRIMARY_REACH_DAYS * DAY_MS));
  const end = compactLocal(new Date(anchorDate.getTime() + PRIMARY_REACH_DAYS * DAY_MS));
  const all = await fetchGameDays(cfg, `?dates=${start}-${end}`);

  const previousGameDay = latestBefore(Array.from(all), anchor);
  let nextGameDay = earliestAfter(Array.from(all), anchor);

  // Option-B forward reach — only when the primary window found no upcoming game-day.
  if (!nextGameDay) {
    // Contiguous with the primary window's forward edge (+PRIMARY_REACH_DAYS+1 … +cap).
    const wideStart = compactLocal(new Date(anchorDate.getTime() + (PRIMARY_REACH_DAYS + 1) * DAY_MS));
    const wideEnd = compactLocal(new Date(anchorDate.getTime() + FORWARD_REACH_DAYS * DAY_MS));
    const wide = await fetchGameDays(cfg, `?dates=${wideStart}-${wideEnd}`);
    wide.forEach(d => all.add(d));
    nextGameDay = earliestAfter(Array.from(all), anchor);
  }
  if (!nextGameDay) {
    const bare = await fetchGameDays(cfg, ''); // ESPN default = current/next matchday
    bare.forEach(d => all.add(d));
    const bareNext = earliestAfter(Array.from(all), anchor);
    const cap = dashedLocal(new Date(anchorDate.getTime() + FORWARD_REACH_DAYS * DAY_MS));
    if (bareNext && bareNext <= cap) nextGameDay = bareNext;
  }

  return { anchor, gameDays: Array.from(all).sort(), previousGameDay, nextGameDay };
}

// ============================================================================
// Multi-league RUGBY board (Phase 1 Gate 1) — fetch + merge ESPN's existing rugby
// leagues under the one "Rugby" tile. Each league is its own app Sport key, so we
// fetch them separately and CONCAT: every game keeps its OWN .sport (URC → 'rugby',
// MLR → 'mlr'), because fetchScoreboard stamps the arg into Game.sport. We never
// re-stamp/normalize to a single key — the per-game key is what the explain/recap
// backend routing needs. Mirrors watchNext.gatherWatchCandidates' allSettled+concat;
// per-league dedup already happens inside fetchScoreboard. No date param (Phase 1 has
// no date strip — the core −3d…+7d window is exactly what we want).
// ============================================================================
export const RUGBY_LEAGUES: { sportKey: Sport; label: string }[] = [
  { sportKey: 'rugby', label: 'URC' },
  { sportKey: 'mlr', label: 'MLR' },
  { sportKey: 'nationscup', label: 'Nations Cup' },
  { sportKey: 'sixnations', label: 'Six Nations' },
  { sportKey: 'nationschamp', label: 'Nations Championship' },
  { sportKey: 'superrugby', label: 'Super Rugby' },
  { sportKey: 'championscup', label: 'Champions Cup' },
  { sportKey: 'challengecup', label: 'Challenge Cup' },
];

export async function fetchRugbyBoard(
  isCancelled: () => boolean = () => false,
  date?: Date,   // forwarded to each league — ESPN core anchors its window on it; Zyla ignores it (whole season)
): Promise<Game[]> {
  const results = await Promise.allSettled(
    RUGBY_LEAGUES.map(l => fetchScoreboard(l.sportKey, isCancelled, date)),
  );
  if (isCancelled()) return [];
  const out: Game[] = [];
  for (const r of results) {
    if (r.status !== 'fulfilled') continue; // one slow/failed league can't sink the board
    out.push(...r.value);                   // keep each game's own .sport — no normalize
  }
  return out;
}

// ============================================================================
// Multi-league SOCCER board — the same merge, one tile later.
//
// Structurally identical to the rugby board above, and deliberately so: MLS, the Premier League,
// La Liga and the World Cup were four separate tiles competing for space in the sport grid, three
// of which are dark most of the year. One ⚽ tile with a league filter matches how a fan actually
// thinks ("what soccer is on?") rather than how ESPN partitions its API.
//
// Note the umbrella key is 'soccer', which is ALSO a league key (MLS / usa.1) — exactly how
// 'nationscup' doubles as both the Rugby tile and the Nations Cup league. That is why no new Sport
// key is needed and SPORT_CONFIG is untouched: the umbrella lives in the CALLER (LiveScreen picks
// fetchSoccerBoard for the tile) while fetchScoreboard('soccer') still means MLS specifically.
// Every game keeps its own .sport, so explain/recap/coach routing stays per-league.
// ============================================================================
export const SOCCER_LEAGUES: { sportKey: Sport; label: string }[] = [
  { sportKey: 'soccer', label: 'MLS' },
  { sportKey: 'epl', label: 'Premier League' },
  { sportKey: 'laliga', label: 'La Liga' },
  { sportKey: 'seriea', label: 'Serie A' },
  { sportKey: 'bundesliga', label: 'Bundesliga' },
  // { sportKey: 'worldcup', label: 'World Cup' },  ← restore for the 2030 tournament (see SPORT_CONFIG)
];

export async function fetchSoccerBoard(
  isCancelled: () => boolean = () => false,
  date?: Date,
): Promise<Game[]> {
  const results = await Promise.allSettled(
    SOCCER_LEAGUES.map(l => fetchScoreboard(l.sportKey, isCancelled, date)),
  );
  if (isCancelled()) return [];
  const out: Game[] = [];
  for (const r of results) {
    if (r.status !== 'fulfilled') continue; // one slow/failed league can't sink the board
    out.push(...r.value);
  }
  return out;
}
