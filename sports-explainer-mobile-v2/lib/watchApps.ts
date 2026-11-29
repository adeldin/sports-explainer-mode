// "Watch on CBS" as a real button (Anthony, 2026-11-29): which app a TV channel's games stream in,
// and how to open it. Pure data and matching, no React; the button itself is components/WatchOn.tsx.
//
// How a tap works (openWatchApp in WatchOn.tsx):
//   iPhone, app with an `iosLink`: open that web address. The service's own site declares that its
//     iPhone app answers it (checked 2026-11-29 in each site's apple-app-site-association file), so
//     the app opens when it is installed; when it is not, the service's web page opens in Safari.
//   otherwise: 1. try each of the app's own link names ("schemes") in turn; 2. if none opens, show
//     the app's page in the App Store or Google Play, where the button reads "Get" when it is not
//     installed and "Open" when it is. A wrong scheme costs one extra tap, never a dead end.
//
// Store ids were each checked against the live stores on 2026-11-29 (name and publisher matched).
// The schemes come from public write-ups and could NOT be checked here (no simulator has these
// apps): see docs/CLAIMS-2.0.md, "Watch buttons".
//
// TV services (Anthony: "I watch everything using YouTube tv"): a person who watches through
// YouTube TV, Hulu + Live TV, Fubo, Sling or DIRECTV picks it once (lib/tvService.ts). Games on
// ordinary TV channels (LINEAR_CHANNELS) then open that service; games that only exist on a
// streaming app (Prime Video, Netflix, Apple TV, ESPN+) still open their own app. Which channels
// a given service carries changes with its contracts and is NOT claimed here.
//
// A channel that is not listed (team-run services such as "Jazz+", local stations) gets no
// button: it is shown as a plain fact line, like the date and the stadium.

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
  /** iPhone: a web address the app itself answers (declared by the service's site). */
  iosLink?: string;
  /** Channel names (lower case, as ESPN's scoreboard writes them) whose games stream in this app. */
  channels: string[];
  /** Name shapes that also belong to this app ("Padres.TV", "DAZN MIN"), tried after the exact names. */
  patterns?: RegExp[];
  /** TV services only: the channels this service takes over. Unset: every ordinary TV channel. */
  covers?: string[];
}

export const WATCH_APPS: WatchApp[] = [
  { key: 'espn', name: 'ESPN', iosId: '317469184', androidPackage: 'com.espn.score_center', schemes: ['sportscenter://'],
    channels: ['espn', 'espn2', 'espnu', 'espn+', 'espnews', 'espn deportes', 'espn unlmtd', 'espn unlimited', 'abc', 'sec network', 'secn', 'sec network+', 'secn+', 'acc network', 'accn', 'acc network extra', 'accnx'] },
  { key: 'paramount', name: 'Paramount+', iosId: '530168168', androidPackage: 'com.cbs.app', schemes: ['paramountplus://', 'cbsaa://'], iosLink: 'https://www.paramountplus.com/live-tv/',
    channels: ['cbs', 'paramount+', 'cbs sports network', 'cbssn'] },
  { key: 'peacock', name: 'Peacock', iosId: '1508186374', androidPackage: 'com.peacocktv.peacockandroid', schemes: ['peacock://'], iosLink: 'https://www.peacocktv.com/watch/home',
    channels: ['nbc', 'peacock', 'usa net', 'usa network', 'usa'] },
  { key: 'foxsports', name: 'FOX Sports', iosId: '294056623', androidPackage: 'com.foxsports.android', schemes: ['foxsports://'], iosLink: 'https://www.foxsports.com/live/',
    channels: ['fox', 'fs1', 'fs2', 'fox sports 1', 'fox sports 2', 'big ten network', 'btn', 'fox deportes'] },
  { key: 'prime', name: 'Prime Video', iosId: '545519333', androidPackage: 'com.amazon.avod.thirdpartyclient', schemes: ['aiv://'], iosLink: 'https://app.primevideo.com/',
    channels: ['prime video', 'amazon prime video', 'amazon prime', 'prime'] },
  { key: 'netflix', name: 'Netflix', iosId: '363590051', androidPackage: 'com.netflix.mediaclient', schemes: ['nflx://'], iosLink: 'https://www.netflix.com/browse/',
    channels: ['netflix'] },
  { key: 'appletv', name: 'Apple TV', iosId: '1174078549', androidPackage: 'com.apple.atve.androidtv.appletv', schemes: ['videos://'],
    channels: ['apple tv', 'apple tv+', 'mls season pass'] },
  { key: 'hbomax', name: 'HBO Max', iosId: '1666653815', androidPackage: 'com.wbd.stream', schemes: ['hbomax://'], iosLink: 'https://play.hbomax.com/',
    channels: ['tnt', 'tbs', 'trutv', 'hbo max', 'max'] },
  { key: 'nfl', name: 'NFL', iosId: '389781154', androidPackage: 'com.gotv.nflgamecenter.us.lite', schemes: ['nfl://'],
    channels: ['nfl network', 'nfl net', 'nfln', 'nfl+'] },
  // "Padres.TV", "DBACKS.TV", "Tigers.TV": the local broadcasts MLB produces itself are sold and
  // played inside the MLB app, so any name of that shape goes there.
  { key: 'mlb', name: 'MLB', iosId: '493619333', androidPackage: 'com.bamnetworks.mobile.android.gameday.atbat', schemes: ['mlbatbat://'],
    channels: ['mlb network', 'mlb net', 'mlbn', 'mlb.tv'], patterns: [/^[a-z]+\.tv$/] },
  { key: 'nba', name: 'NBA', iosId: '484672289', androidPackage: 'com.nbaimd.gametime.nba2011', schemes: ['nba://'],
    channels: ['nba tv', 'nba league pass', 'league pass'] },
  { key: 'youtube', name: 'YouTube', iosId: '544007664', androidPackage: 'com.google.android.youtube', schemes: ['youtube://'], iosLink: 'https://www.youtube.com/',
    channels: ['youtube'] },
  { key: 'disney', name: 'Disney+', iosId: '1446075923', androidPackage: 'com.disney.disneyplus', schemes: ['disneyplus://'], iosLink: 'https://www.disneyplus.com/browse/sports',
    channels: ['disney+'] },
  { key: 'hulu', name: 'Hulu', iosId: '376510438', androidPackage: 'com.hulu.plus', schemes: ['hulu://'],
    channels: ['hulu'] },

  // Regional sports networks: a team's local channel, each with its own app (Anthony, 2026-11-29:
  // "Marquis for the cubs game", and the Yankees' and Dodgers' own networks). These apps only play
  // the games inside the team's home area. A TV service is never used for them: which regional
  // channels a service carries differs by service and by city.
  { key: 'marquee', name: 'Marquee Sports Network', iosId: '1497058186', androidPackage: 'com.sbgtv.marqueesports', schemes: ['marqueesportsnetwork://'],
    channels: ['marquee sports net', 'marquee sports network', 'marquee', 'marq'] },
  { key: 'spectrumsn', name: 'Spectrum SportsNet', iosId: '563316826', androidPackage: 'com.twcsports.android', schemes: ['spectrumsportsnet://'],
    channels: ['sportsnet la', 'spectrum sportsnet la', 'snla', 'spectrum sports net', 'spectrum sports net +', 'spectrum sportsnet', 'spectrum sportsnet +'] },
  // YES (Yankees, Nets) and MSG (Knicks, Rangers, Islanders, Devils, Sabres) moved their streaming
  // from the Gotham Sports app to DAZN for the 2026-27 seasons; ESPN's own data now writes
  // "DAZN (YES)", "DAZN MIN" and so on.
  { key: 'dazn', name: 'DAZN', iosId: '1129523589', androidPackage: 'com.dazn', schemes: ['dazn://'],
    channels: ['dazn', 'yes', 'yes network', 'msg', 'msgsn', 'msg2', 'msgb', 'msg network'], patterns: [/^dazn\b/] },
  { key: 'nesn', name: 'NESN 360', iosId: '1218490839', androidPackage: 'com.nesn.nesnplayer', schemes: ['nesn360://'],
    channels: ['nesn', 'nesn+', 'nesn plus'] },
  { key: 'masn', name: 'MASN', iosId: '1561072858', androidPackage: 'com.masn', schemes: ['masn://'],
    channels: ['masn', 'masn2'] },
  { key: 'chsn', name: 'CHSN', iosId: '6705122525', androidPackage: 'com.chsn', schemes: ['chsn://'],
    channels: ['chsn', 'chsn+', 'chicago sports network'] },
  { key: 'monumental', name: 'Monumental+', iosId: '1082655562', androidPackage: 'com.mse.monumentalnetworks', schemes: ['monumental://'],
    channels: ['mnmt', 'mnmt2', 'monumental sports network', 'monumental'] },
  { key: 'altitude', name: 'Altitude+', iosId: '6723892938', androidPackage: 'com.altitudeplus', schemes: ['altitudeplus://'],
    channels: ['altitude sports', 'altitude', 'altitude 2'] },
];

/** Live TV services a person may watch every channel through. Not matched by channel name. */
export const TV_SERVICES: WatchApp[] = [
  { key: 'youtubetv', name: 'YouTube TV', iosId: '1193350206', androidPackage: 'com.google.android.apps.youtube.unplugged', schemes: ['youtubetv://'], iosLink: 'https://tv.youtube.com/', channels: [] },
  { key: 'hululive', name: 'Hulu + Live TV', iosId: '376510438', androidPackage: 'com.hulu.plus', schemes: ['hulu://'], channels: [] },
  { key: 'fubo', name: 'Fubo', iosId: '905401434', androidPackage: 'tv.fubo.mobile', schemes: ['fubotv://'], iosLink: 'https://www.fubo.tv/', channels: [] },
  { key: 'sling', name: 'Sling TV', iosId: '945077360', androidPackage: 'com.sling', schemes: ['slingtv://'], channels: [] },
  { key: 'directv', name: 'DIRECTV', iosId: '1136238277', androidPackage: 'com.att.tv', schemes: ['directv://'], channels: [] },
  // Not a TV service, but the same idea for ESPN only: with the Disney+ and ESPN package, ESPN's
  // channels play inside Disney+. Everything else still opens its own app.
  { key: 'disneyespn', name: 'Disney+ (ESPN)', iosId: '1446075923', androidPackage: 'com.disney.disneyplus', schemes: ['disneyplus://'], iosLink: 'https://www.disneyplus.com/browse/espn', channels: [],
    covers: ['espn', 'espn2', 'espnu', 'espn+', 'espnews', 'espn deportes', 'espn unlmtd', 'espn unlimited', 'abc', 'sec network', 'secn', 'sec network+', 'secn+', 'acc network', 'accn', 'acc network extra', 'accnx'] },
];

export function tvServiceFor(key: string | null | undefined): WatchApp | null {
  return TV_SERVICES.find(s => s.key === key) ?? null;
}

/** Ordinary TV channels: the ones a live TV service carries. Streaming-only names (ESPN+,
 *  Paramount+, Peacock, Prime Video, Netflix, Apple TV) are deliberately absent. The last line
 *  holds channels with no app of their own: they get a button only once a TV service is chosen. */
const LINEAR_CHANNELS = new Set<string>([
  'espn', 'espn2', 'espnu', 'espnews', 'espn deportes', 'abc', 'sec network', 'secn', 'acc network', 'accn',
  'cbs', 'cbs sports network', 'cbssn', 'nbc', 'usa net', 'usa network', 'usa',
  'fox', 'fs1', 'fs2', 'fox sports 1', 'fox sports 2', 'big ten network', 'btn', 'fox deportes',
  'tnt', 'tbs', 'trutv', 'nfl network', 'nfl net', 'nfln', 'mlb network', 'mlb net', 'mlbn', 'nba tv',
  'the cw', 'cw', 'telemundo', 'universo', 'nhl network', 'nhl net', 'golf channel', 'tennis channel',
]);

const norm = (channel: string) => (channel ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

export function isLinearChannel(channel: string): boolean {
  return LINEAR_CHANNELS.has(norm(channel));
}

/** Does the chosen service take this channel? */
export function serviceTakes(service: WatchApp | null | undefined, channel: string): boolean {
  if (!service) return false;
  return service.covers ? service.covers.includes(norm(channel)) : isLinearChannel(channel);
}

/** Could ANY of the services take this channel? (Decides whether to offer the choice at all.) */
export function anyServiceTakes(channel: string): boolean {
  return TV_SERVICES.some(s => serviceTakes(s, channel));
}

const BY_CHANNEL = new Map<string, WatchApp>();
for (const app of WATCH_APPS) for (const c of app.channels) BY_CHANNEL.set(c, app);

/** The app a channel's games stream in, or null when the channel is not one we know. Exact names
 *  only (after trimming and lower-casing): "NBC Sports Chicago" must not match "NBC". */
export function watchAppFor(channel: string): WatchApp | null {
  const n = norm(channel);
  return BY_CHANNEL.get(n) ?? (n ? WATCH_APPS.find(a => a.patterns?.some(p => p.test(n))) ?? null : null);
}

export interface WatchGroup {
  /** The app to open, or null for channels shown as plain text. */
  app: WatchApp | null;
  /** The channel names as the feed wrote them, in the feed's order. */
  channels: string[];
}

/** Sorts a game's channels into one group per app (first seen first), then one last group for the
 *  channels with no app. "ESPN, ABC" is one ESPN button; "FOX, NFL Network" is two buttons.
 *  With a TV `service` chosen, every ordinary TV channel goes to that service instead. */
export function groupBroadcasts(broadcasts: string[] | undefined, service?: WatchApp | null): WatchGroup[] {
  const groups: WatchGroup[] = [];
  const plain: string[] = [];
  const seen = new Set<string>();
  for (const raw of broadcasts ?? []) {
    const name = (raw ?? '').trim();
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    const app = serviceTakes(service, name) ? service! : watchAppFor(name);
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
