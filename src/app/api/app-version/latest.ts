// The newest SportsWise app version in each store. The "Update available" nudge in the app
// (sports-explainer-mobile-v2/lib/appUpdate.ts) compares the installed version with this.
//
// RELEASE STEP: once a release is out to EVERYONE (Apple phased release and Play staged rollout
// both at 100 percent), set the number for that store here and ship the website. Raising it
// earlier would send some people to a store page with no update for them yet.
//
// An empty string switches the nudge off for that store (kill switch).
// Format: plain numbers with dots, like '1.12.0'. Anything else is treated as "off" by the app.
export const LATEST_APP_VERSIONS: { ios: string; android: string } = {
  ios: '1.10.0',
  android: '1.10.0',
};
