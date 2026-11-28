// Scoring plays list (RND-58). PURE: no network, no React, so scripts/test-scoringplays.mjs can
// run it against real ESPN summary shapes.
//
// What ESPN's game summary carries (checked on real games, 2026-11-28):
//  - NFL (Bears at Lions, 2026-11-26): a top-level `scoringPlays` list, oldest first. Each entry has
//    id, text ("Jahmyr Gibbs 1 Yd Rush (Jake Bates Kick)"), period.number, clock.displayValue,
//    awayScore, homeScore (the score AFTER the play), team { id, abbreviation, displayName, logo }.
//  - NHL (Maple Leafs at Bruins, 2026-11-27) and MLB (Brewers at Rays, 2026-10-28): NO
//    `scoringPlays` list. Their flat `plays` list marks scores with scoringPlay: true and carries
//    awayScore, homeScore, team.id (id only) and period { number, displayValue, type }.
//  - NFL drive plays also carry scoringPlay, awayScore and homeScore, but no team.
// So: use `scoringPlays` when present, otherwise the scoring-flagged plays. Team names and logos
// come from header.competitions[0].competitors; when a play has no team, the team whose score
// went up is the one that scored.

// ESPN's summary JSON has no published types and differs by sport, so it is read as `any` and
// every field is checked before use.
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Sport, Play } from './api';

export interface ScoringPlay extends Play {
  team: string;      // short name, e.g. "DET" ('' when unknown)
  teamName: string;  // full name for screen readers, e.g. "Detroit Lions"
  teamLogo?: string;
  scoreLine: string; // score right after the play, leader first: "DET 17 - CHI 10"
  // What the explanation is asked about. NEVER shown on screen. The row shows ESPN's short
  // box-score line ("Sam LaPorta 11 Yd pass from Jared Goff (Jake Bates Kick)"), which never says
  // "touchdown", so the explanation could only guess ("usually signifies a touchdown"). This adds
  // what ESPN already states elsewhere in the same download: the kind of score, the team, the full
  // play call, where the play began, the drive it finished and the score after it.
  explainText: string;
}

// Sports that get the list (spec decision 1). Basketball and cricket do not.
export const SCORING_PLAYS_SPORTS: ReadonlySet<Sport> = new Set<Sport>(['nfl', 'nhl', 'mlb']);

// ESPN files football plays under `drives`, every other sport under the flat `plays` list.
// Chronological order is kept (drives are in order, and so are the plays inside each).
export function flattenSummaryPlays(data: any): any[] {
  return Array.isArray(data?.plays) && data.plays.length
    ? data.plays
    : [
        ...((data?.drives?.previous || []) as any[]).flatMap((d: any) => (d?.plays || []) as any[]),
        ...((data?.drives?.current?.plays || []) as any[]),
      ];
}

interface Side { id: string; abbr: string; name: string; logo?: string }

function sides(data: any): { home?: Side; away?: Side } {
  const out: { home?: Side; away?: Side } = {};
  const comps: any[] = data?.header?.competitions?.[0]?.competitors || [];
  for (const c of comps) {
    const t = c?.team || {};
    const side: Side = {
      id: String(t.id ?? ''),
      abbr: t.abbreviation || t.shortDisplayName || '',
      name: t.displayName || t.name || t.abbreviation || '',
      logo: t.logo || t.logos?.[0]?.href || undefined,
    };
    if (c?.homeAway === 'home') out.home = side;
    else if (c?.homeAway === 'away') out.away = side;
  }
  return out;
}

// "Q2 0:38" for football (period 5 is "OT", 6 is "2OT"), "2nd 6:31" for hockey (ESPN's own label,
// which already says "OT" or "SO"), "Top 2nd Inning" for baseball.
export function scoringPeriodLabel(sport: Sport, p: any): string {
  const per = p?.period || {};
  const n: number | undefined = typeof per.number === 'number' ? per.number : undefined;
  const clock: string = p?.clock?.displayValue || '';
  if (sport === 'nfl') {
    const q = n === undefined ? '' : n >= 5 ? (n === 5 ? 'OT' : `${n - 4}OT`) : `Q${n}`;
    return [q, clock].filter(Boolean).join(' ');
  }
  if (sport === 'mlb') {
    return [per.type, per.displayValue || (n ? `Inning ${n}` : '')].filter(Boolean).join(' ');
  }
  // Hockey (and anything else): ESPN's label, else a built one.
  const label = per.displayValue
    || (n === undefined ? '' : n <= 3 ? `P${n}` : n === 4 ? 'OT' : `${n - 3}OT`);
  const shootout = /^so$|shootout/i.test(label);
  return [label, shootout ? '' : clock].filter(Boolean).join(' ');
}

const num = (v: any): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);

// Every score of the game, NEWEST first, no cap. [] when the game has no scores yet.
export function parseScoringPlays(sport: Sport, data: any): ScoringPlay[] {
  const top: any[] = Array.isArray(data?.scoringPlays) ? data.scoringPlays : [];
  const raw: any[] = top.length ? top : flattenSummaryPlays(data).filter((p: any) => p?.scoringPlay);
  const { home, away } = sides(data);

  // Football only: the same play (same id) sits inside `drives` with its full description.
  const inDrive = new Map<string, { play: any; drive: any }>();
  const allDrives: any[] = [...((data?.drives?.previous || []) as any[]), ...(data?.drives?.current ? [data.drives.current] : [])];
  for (const d of allDrives) for (const pl of (d?.plays || []) as any[]) if (pl?.id != null) inDrive.set(String(pl.id), { play: pl, drive: d });

  const out: ScoringPlay[] = [];
  const seen = new Set<string>();
  let prevHome = 0, prevAway = 0;
  for (const p of raw) {
    const text: string = (p?.text || '').trim();
    if (!text) continue;
    const id = String(p.id ?? `s${out.length}`);
    if (seen.has(id)) continue;
    seen.add(id);

    const h = num(p.homeScore), a = num(p.awayScore);
    // Who scored: the play's own team id, else whichever side's score went up.
    const teamId = p?.team?.id != null ? String(p.team.id) : '';
    let scorer: 'home' | 'away' | undefined =
      teamId && home && teamId === home.id ? 'home'
      : teamId && away && teamId === away.id ? 'away'
      : undefined;
    if (!scorer && h !== undefined && a !== undefined) {
      if (h > prevHome && a === prevAway) scorer = 'home';
      else if (a > prevAway && h === prevHome) scorer = 'away';
    }
    const side = scorer === 'home' ? home : scorer === 'away' ? away : undefined;

    let scoreLine = '';
    if (h !== undefined && a !== undefined) {
      const hl = `${home?.abbr || 'HOME'} ${h}`, al = `${away?.abbr || 'AWAY'} ${a}`;
      // Leading team first, the way a score is read out ("DET 35 - CHI 32"); on a tie, the team
      // that just scored first.
      const homeFirst = h > a || (h === a && scorer === 'home');
      scoreLine = homeFirst ? `${hl} - ${al}` : `${al} - ${hl}`;
      prevHome = h; prevAway = a;
    }

    const period = scoringPeriodLabel(sport, p);
    const teamName: string = side?.name || p?.team?.displayName || '';
    // ESPN's baseball plays carry the empty label "Play Result"; that says nothing, so drop it.
    const rawKind: string = String(p?.type?.text || p?.scoringType?.displayName || '').trim();
    const kind: string = /^play result$/i.test(rawKind) ? '' : rawKind;
    const det = inDrive.get(id);
    const full: string = String(det?.play?.text || '').trim();
    const began: string = String(det?.play?.start?.downDistanceText || '').trim();
    const drive: string = String(det?.drive?.description || '').trim();
    // A safety or a defensive touchdown ends the OTHER team's drive. Only call it the scorer's
    // drive when ESPN says the drive was theirs; when it cannot be told, leave the drive out.
    const dTeam = det?.drive?.team || {};
    const dName: string = String(dTeam.displayName || '').trim();
    const driveIsScorers = !!side && ((dTeam.id != null && String(dTeam.id) === side.id) || (!!dTeam.abbreviation && dTeam.abbreviation === side.abbr) || (!!dName && dName === side.name));
    const driveKnown = dTeam.id != null || !!dTeam.abbreviation || !!dName;
    const sentence = (v: string) => (/[.!?]$/.test(v) ? v : `${v}.`);
    const explainText = [
      sentence(text),
      kind || teamName ? sentence([kind || 'Scored', teamName && `by the ${teamName}`, period && `(${period})`].filter(Boolean).join(' ')) : '',
      full && full !== text ? `Full play call: ${sentence(full)}` : '',
      began ? `The play began on ${sentence(began)}` : '',
      drive && side && driveKnown
        ? (driveIsScorers ? `It finished a drive of ${sentence(drive)}` : `It ended ${dName ? `the ${dName}'` : "the other team's"} drive of ${sentence(drive)}`)
        : '',
      // Football: say the try is already counted, or the explanation adds the extra point twice
      // ("ahead by 9... they also added an extra point to make it 10").
      scoreLine ? `Score after the play${sport === 'nfl' ? ', with any extra point or two-point try already counted' : ''}: ${sentence(scoreLine)}` : '',
    ].filter(Boolean).join(' ');

    out.push({
      id,
      text,
      period,
      scoring: true,
      team: side?.abbr || p?.team?.abbreviation || '',
      teamName,
      teamLogo: side?.logo || p?.team?.logo || undefined,
      scoreLine,
      explainText,
    });
  }
  return out.reverse();
}
