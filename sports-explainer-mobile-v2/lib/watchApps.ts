// "Watch on CBS" as a real button (Anthony, 2026-11-29): which app a TV channel's games stream in,
// and how to open it. Pure data and matching, no React; the button itself is components/WatchOn.tsx.
//
// How a tap works (openWatchApp in WatchOn.tsx):
//   1. try each of the app's own link names ("schemes") in turn; if the app is installed, it opens;
//   2. if none opens, show the app's page in the App Store or Google Play, where the button reads
//      "Get" when it is not installed and "Open" when it is.
// So a wrong or outdated scheme costs one extra tap, never a dead end and never a different app.
//
// Store ids were each checked against the live stores on 2026-11-29 (name and publisher matched).
// The schemes come from public write-ups and could NOT be checked here (no simulator has these
// apps): see docs/CLAIMS-2.0.md, "Watch buttons".
//
// A channel that is not listed (regional sports channels, Universo, The CW) gets no button: it is
// shown as a plain fact line, like the date and the stadium.

export interface WatchApp {
  key: string;
  /** The app's name as its store listing has it. */
  name: string;
  /** App Store id (the number in apps.apple.com/app/id...). */
  iosId: string;
  /** Google Play package name. */
  androidPackage: string;
  /** The app's own link names, tried in order. */
  schemes: string[];
  /** Channel names (lower case, as ESPN's scoreboard writes them) whose games stream in this app. */
  channels: string[];
}

export const WATCH_APPS: WatchApp[] = [
  { key: 'espn', name: 'ESPN', iosId: '317469184', androidPackage: 'com.espn.score_center', schemes: ['sportscenter://'],
    channels: ['espn', 'espn2', 'espnu', 'espn+', 'espnews', 'espn deportes', 'espn unlmtd', 'espn unlimited', 'abc', 'sec network', 'secn', 'sec network+', 'secn+', 'acc network', 'accn', 'acc network extra', 'accnx'] },
  { key: 'paramount', name: 'Paramount+', iosId: '530168168', androidPackage: 'com.cbs.app', schemes: ['paramountplus://', 'cbsaa://'],
    channels: ['cbs', 'paramount+', 'cbs sports network', 'cbssn'] },
  { key: 'peacock', name: 'Peacock', iosId: '1508186374', androidPackage: 'com.peacocktv.peacockandroid', schemes: ['peacock://'],
    channels: ['nbc', 'peacock', 'usa net', 'usa network', 'usa'] },
  { key: 'foxsports', name: 'FOX Sports', iosId: '294056623', androidPackage: 'com.foxsports.android', schemes: ['foxsports://'],
    channels: ['fox', 'fs1', 'fs2', 'fox sports 1', 'fox sports 2', 'big ten network', 'btn', 'fox deportes'] },
  { key: 'prime', name: 'Prime Video', iosId: '545519333', androidPackage: 'com.amazon.avod.thirdpartyclient', schemes: ['aiv://'],
    channels: ['prime video', 'amazon prime video', 'amazon prime', 'prime'] },
  { key: 'netflix', name: 'Netflix', iosId: '363590051', androidPackage: 'com.netflix.mediaclient', schemes: ['nflx://'],
    channels: ['netflix'] },
  { key: 'appletv', name: 'Apple TV', iosId: '1174078549', androidPackage: 'com.apple.atve.androidtv.appletv', schemes: ['videos://'],
    channels: ['apple tv', 'apple tv+', 'mls season pass'] },
  { key: 'hbomax', name: 'HBO Max', iosId: '1666653815', androidPackage: 'com.wbd.stream', schemes: ['hbomax://'],
    channels: ['tnt', 'tbs', 'trutv', 'hbo max', 'max'] },
  { key: 'nfl', name: 'NFL', iosId: '389781154', androidPackage: 'com.gotv.nflgamecenter.us.lite', schemes: ['nfl://'],
    channels: ['nfl network', 'nfl net', 'nfln', 'nfl+'] },
  { key: 'mlb', name: 'MLB', iosId: '493619333', androidPackage: 'com.bamnetworks.mobile.android.gameday.atbat', schemes: ['mlbatbat://'],
    channels: ['mlb network', 'mlb net', 'mlbn', 'mlb.tv'] },
  { key: 'nba', name: 'NBA', iosId: '484672289', androidPackage: 'com.nbaimd.gametime.nba2011', schemes: ['nba://'],
    channels: ['nba tv', 'nba league pass', 'league pass'] },
  { key: 'youtube', name: 'YouTube', iosId: '544007664', androidPackage: 'com.google.android.youtube', schemes: ['youtube://'],
    channels: ['youtube'] },
  { key: 'disney', name: 'Disney+', iosId: '1446075923', androidPackage: 'com.disney.disneyplus', schemes: ['disneyplus://'],
    channels: ['disney+'] },
  { key: 'hulu', name: 'Hulu', iosId: '376510438', androidPackage: 'com.hulu.plus', schemes: ['hulu://'],
    channels: ['hulu'] },
];

const BY_CHANNEL = new Map<string, WatchApp>();
for (const app of WATCH_APPS) for (const c of app.channels) BY_CHANNEL.set(c, app);

/** The app a channel's games stream in, or null when the channel is not one we know. Exact names
 *  only (after trimming and lower-casing): "NBC Sports Chicago" must not match "NBC". */
export function watchAppFor(channel: string): WatchApp | null {
  return BY_CHANNEL.get((channel ?? '').trim().toLowerCase().replace(/\s+/g, ' ')) ?? null;
}

export interface WatchGroup {
  /** The app to open, or null for channels shown as plain text. */
  app: WatchApp | null;
  /** The channel names as the feed wrote them, in the feed's order. */
  channels: string[];
}

/** Sorts a game's channels into one group per app (first seen first), then one last group for the
 *  channels with no app. "ESPN, ABC" is one ESPN button; "FOX, NFL Network" is two buttons. */
export function groupBroadcasts(broadcasts: string[] | undefined): WatchGroup[] {
  const groups: WatchGroup[] = [];
  const plain: string[] = [];
  const seen = new Set<string>();
  for (const raw of broadcasts ?? []) {
    const name = (raw ?? '').trim();
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    const app = watchAppFor(name);
    if (!app) { plain.push(name); continue; }
    const g = groups.find(x => x.app?.key === app.key);
    if (g) g.channels.push(name); else groups.push({ app, channels: [name] });
  }
  if (plain.length) groups.push({ app: null, channels: plain });
  return groups;
}

/** The store page for an app: the App Store on iPhone, Google Play on Android (two addresses: the
 *  Play app's own, then the web one for a phone without it). */
export function storeUrls(app: WatchApp, os: 'ios' | 'android'): string[] {
  return os === 'ios'
    ? [`https://apps.apple.com/app/id${app.iosId}`]
    : [`market://details?id=${app.androidPackage}`, `https://play.google.com/store/apps/details?id=${app.androidPackage}`];
}
