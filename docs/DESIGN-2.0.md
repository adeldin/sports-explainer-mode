# SportsWise 2.0 design system

Read this before touching any 2.0 screen. Anthony approved the direction on 2026-11-28 from a
tappable demo (source: ~/Desktop/sportswise-next, published privately as "SportsWise Next").
Branch: `redesign/2.0`, cut from the 1.12.0 bundle. Nothing here ships without his "ship".

## The idea
A box score that explains itself. Scores, stats and player lines are all shown. The explanation is
why someone picks SportsWise over a score app, so anything that can be explained carries one
signal: marker yellow. "Watch and ask why" is still the product.

## Hard rules
1. Same functionality as 1.12.0. `docs/PARITY-CHECKLIST.md` lists every feature; a redesigned
   screen is not done until each of its lines is ticked on a device or emulator.
2. The live explanation stays on the main screen, with the level choice, exactly as reachable as
   before. So do "Ask anything", the camera button, recaps, past plays, favorites and alerts.
3. The server and the explain service do not change for the look. New numbers come from data the
   app or server already reads.
4. No handwriting or script fonts (Anthony disliked it). No em dashes or long dashes in any copy.
5. No emoji as icons in new UI. Sport icons are the hand-drawn SVG set in `lib/sportIconsXml.ts`.
   Never use image generation for icons (it adds stray scenery).
6. iPhone and Android together. Light and dark both designed. Must run in Expo Go (no new native
   modules outside the Expo Go set).
7. Any fixed, hand-written fact (a stat definition, a rule) is a claim Anthony reviews before it
   ships. Keep new fixed copy in one data file per feature so it is easy to review.
8. One look everywhere. Use the shared parts in `components/ui2/`; never restyle by hand.
9. Keep haptics, pull to refresh, auto-refresh, drag to rearrange and every accessibility label.

## Colour tokens (extend `lib/theme.tsx`; keep every existing key so old screens still compile)
| token | dark ("night game") | light ("day game") |
|---|---|---|
| background | #0A1226 | #EEF1F6 |
| surface | #111C38 | #FFFFFF |
| surfaceAlt | #17254A | #E6EAF2 |
| surfaceActive | #1D2E5A | #FCEBDD |
| border | #1F2B4D | #DCE1EA |
| borderStrong | #2C3B63 | #C9D0DC |
| textPrimary | #F4F6FA | #0E1B3D |
| textSecondary, textSecondaryOnDark | #97A3BF | #586583 |
| textMuted | #7C89A8 | #7F8AA3 |
| accent (brand orange, primary action, active tab) | #F08A2E | #E87722 |
| accentText | #F6A04D | #C2570A |
| onAccent | #1B0E00 | #1B0E00 |
| marker (NEW: "the coach can explain this") | #FFD23F | #F2B705 |
| markerText (NEW: marker used as text) | #FFD23F | #8A5F00 |
| onMarker (NEW) | #1A1400 | #1A1400 |
| live (red live dot) | #FF5A4D | #D92B1E |
| scrim | rgba(4,8,20,0.55) | rgba(14,27,61,0.28) |
Team colours come from game data (ESPN `color` / `alternateColor`), never hard-coded. On dark,
lighten a team colour that is too dark to see; the losing side's score is drawn in textMuted.
Orange is for actions and brand only. Marker yellow is only for "explainable" and for the one
moment a screen wants the eye on.

## Type
- Display: Big Shoulders Display 800 and 900, uppercase, tight leading (0.9 to 1.0). Scores,
  screen titles, section heads, stat values, clock chips. Tabular figures for anything that lines up.
- Text: Figtree 400, 500, 600, 700. Everything else.
- Scale: score 96 to 104 · hero headline 44 · sheet title 32 · section head 24 · stat value 26 ·
  card title 22 · body 15 · secondary 13.5 · eyebrow 11 (700, uppercase, letter spacing 1.5).
- Packages: `@expo-google-fonts/big-shoulders-display`, `@expo-google-fonts/figtree`. Space
  Grotesk stays loaded until the last old screen is gone.

## Shape and space
- Screen gutter 16. Gap between blocks 18. Card radius 22, hero and poster radius 26, chips 12,
  pills fully round. Cards: surface fill, 1px border. Use a card only where a block is its own
  object; do not wrap everything in one.
- Sport tile: 64 by 64, radius 20, WHITE in both themes, icon at about 78 percent, soft shadow.
  Selected: 3px accent ring with a 2px gap.

## Shared parts (`components/ui2/`)
- `T` text with variants (score, display, head, title, body, small, eyebrow) so no screen sets
  fontFamily by hand.
- `Card`, `Pill`, `LiveDot` (pulsing), `Segments` (white active pill), `Sheet` (bottom sheet),
  `Cta` (orange pill button), `LevelPills` (New fan, Fan, Expert mapped to the app's real levels),
  `WhyMark` (dotted marker underline for explainable labels) and `CoachNote` (drawn marker circle
  with a question mark, a bold lead line, the explanation).
- `SportIcon` (SvgXml from `lib/sportIconsXml.ts`) and `SportTile`.
- `GlassTabBar`: floating pill, blur, active tab is an orange pill with icon and label. Hidden in
  immersive (landscape game) mode exactly as the current bar is.
- `ScorePoster`: stadium photo behind a dark gradient, team colour bars, huge score, score by
  period table, state label (Final, live clock, start time).
- `GameFlow`: win-chance line you can drag, only where the data exists. No data, no card.

## Screens
1. Live tab becomes "Today": top story or the live game with the play explained on the card
   (levels on the card), the sport tiles (hold to rearrange), the day's games for the picked sport
   as score rows with a one-line note, then learn cards. Date strip and league filters stay reachable.
2. Tapping a game opens the Game screen: poster, "The play, just now" card when live, Game flow,
   then Story (scoring plays and past plays, each can be explained), Numbers (team stats, each can
   be explained), Players (leaders, each number can be decoded), then "Ask why" with the question
   box and the camera button. Recap, watch info, tune-in and watch-next cards keep their place.
3. Coach's Corner, Academy, Settings, My Sports, onboarding and the paywall are rebuilt on the same
   parts after the Live and Game screens.

## Order of work
Phase 1 foundation (tokens, fonts, icons, tab bar, ui2 parts). Phase 2 Today and Game for NFL,
then each other sport. Phase 3 the other tabs. Phase 4 store screenshots and listing text.
