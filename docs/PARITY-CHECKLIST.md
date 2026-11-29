# SportsWise mobile app: feature parity checklist for the 2.0 redesign, written 2026-11-28.
Read from the code on branch rnd/bundle-next, app version 1.12.0 (app folder sports-explainer-mobile-v2).

How to use this file: every line that starts with a tick box is one thing a user can see or do today. Tick it when the redesigned screen still does it, or write next to it that it was dropped on purpose. The file and line at the end of each line show where it lives in the code, relative to the app folder. Emoji are described in words. "(n)" and "(sport)" stand for a number or a name filled in by the app. Section 7 holds plain notes about things that looked broken or unfinished; those are not tick lines. Section 8, last, repeats the small behaviours that are easiest to lose.

The owner's requirement in his words: "we need to make sure we have the same functionality and people can see the explanations just like before." Lines about explanation text (THE PLAY, WHY IT MATTERS, THE RULE, COACH'S READ, verdict cards, level tabs, answers) are the ones to check first.

Sections: 1 App start and frame. 2 Live tab. 3 Coach's Corner tab. 4 Academy tab. 5 Settings tab. 6 Things that cut across tabs. 7 Notes. 8 Easy to forget.

## 1. App start, first run and the app frame

### 1.1 Launch

- [x] The native splash screen (navy with the app icon) stays up until saved settings, the fonts and the first-run check are all ready, so the first screen never flashes the wrong font. (App.tsx:110)
- [x] Launch animation on the very first open: the app icon floats up and grows, then the "Sportswise" wordmark and the line "Watch and ask why." fade in, about 3.5 seconds in all. (components/MorphCinematic.tsx:67)
- [x] Launch animation on every later open is a short version of about 1.5 seconds: icon and wordmark only, no tagline. (components/MorphCinematic.tsx:59)
- [x] Tapping anywhere during the launch animation skips it with a quick fade. (components/MorphCinematic.tsx:94)
- [x] The app remembers that the long launch animation has been seen. (App.tsx:161)
- [x] The wordmark is always written "Sports" plus "wise" in the accent colour. (components/MorphCinematic.tsx:116)

### 1.2 First run only: the scrum intro

- [x] First screen for a new user: the question "Ever watched a game and had no idea what just happened?" over a square photo of a rugby scrum, with a caption describing the chaos. (components/ScrumIntro.tsx:86)
- [x] Button "What's going on?" reveals three explanation blocks one after the other (WHAT JUST HAPPENED, WHY IT MATTERS, THE RULE, SIMPLY), each fading and sliding up about 0.4 seconds apart. (components/ScrumIntro.tsx:101)
- [x] A closing line appears after the three blocks: "That's it. That's a scrum. And that's SportsWise..." (components/ScrumIntro.tsx:107)
- [x] The page scrolls itself down so the revealed explanation and the changed button come into view. (components/ScrumIntro.tsx:83)
- [x] After the reveal the main button changes to "Let's set you up" and moves on to onboarding. (components/ScrumIntro.tsx:114)
- [x] A "Skip" link is always there and also moves on to onboarding. (components/ScrumIntro.tsx:123)
- [x] The scrum intro is shown once and then remembered. (App.tsx:172)
- [x] All scrum intro wording is English only, also on a Spanish phone. (components/ScrumIntro.tsx:20)

### 1.3 First run only: onboarding (welcome, level, sport)

- [x] Welcome screen: logo (a light and a dark version), a tagline pill "WATCH AND ASK WHY.", a three-line promise, three feature rows with emoji, and a "Get Started" button pinned at the bottom. (components/Onboarding.tsx:66) [CHANGED: the feature rows and the tagline pill use drawn icons instead of emoji; the second row now reads "Scores and stats that explain themselves"; "Get Started" has a drawn arrow]
- [x] Step 1 of 2, "How do you watch sports?": four level rows (Rookie, Beginner, Intermediate, Expert), each with an emoji and a one-line description; the chosen row is highlighted and gets a tick. (components/Onboarding.tsx:107) [CHANGED: the shared level pills, with a list underneath giving each level's one-line description and a tick on the chosen one; no emoji]
- [x] Step 1 note under the title: "You can always change this in Settings." (components/Onboarding.tsx:103)
- [x] "Next" on step 1 is greyed out until a level is picked. (components/Onboarding.tsx:125)
- [x] Step 2 of 2, "What's your sport?": a scrolling two-column grid of all 12 sport tiles, each with icon, short label and full sport name underneath. (components/Onboarding.tsx:151)
- [x] "Let's Go" on step 2 is greyed out until a sport is picked. (components/Onboarding.tsx:165)
- [x] "Back" link on step 2 returns to the level step. (components/Onboarding.tsx:172)
- [x] Finishing onboarding saves the level and opens the Live tab on the chosen sport. (App.tsx:179) [CHANGED: the Live tab now opens on that saved sport on every later open too, when it is visible; step 1 also has a Back link to the welcome screen]
- [x] Onboarding wording is translated (it follows the app language, which starts as the phone language when that is English or Spanish). (lib/appState.tsx:214)
- [x] Onboarding is shown once and then remembered. (components/Onboarding.tsx:48)
- [x] Right after onboarding the app asks for notification permission (only on a real installed build, and only while the "Game Alerts" setting is on, which is the default). (App.tsx:120)

### 1.4 App frame and tabs

- [x] Four bottom tabs in this order: Live, Coach's Corner, Academy, Settings. (App.tsx:217) [a fifth Preview tab exists in development builds only, never in a store build]
- [x] Tab icons: Live is a radio signal, Coach's Corner a clipboard, Academy a school, Settings a gear. (App.tsx:43)
- [x] The Coach's Corner tab label is stacked on two lines ("Coach's" over "Corner") so it fits. (App.tsx:232) [changed: the label is now one text that wraps onto two lines only when the tab is too narrow for one line]
- [x] The active tab is tinted with the orange accent, the others are muted. (App.tsx:204) [changed: the active tab is now a filled orange pill with a white icon and label; the others stay muted]
- [x] The tab bar disappears while a landscape Coach's Corner piece is open and comes back on exit. (App.tsx:209)
- [x] The whole app is held in portrait; only landscape pieces rotate. (App.tsx:84)
- [x] The navigation background follows the theme so switching tabs never flashes white. (App.tsx:184)
- [x] Each tab keeps its place when the user switches away and back (nothing unmounts a tab). (App.tsx:198)
- [x] Tab names are fixed English words, also when the app language is Spanish. (App.tsx:238)
- [x] The app is phone only (no tablet layout on iOS). (app.json:16)
- [x] Light and dark versions of every screen exist, chosen by the Appearance setting or the phone. (lib/theme.tsx:166) [checked in code only: the Appearance logic is unchanged and the new 2.0 parts take their colours from the theme; not looked at on a screen]
- [x] On each app open, saved game alerts and followed-team alerts are refreshed in the background (moved kickoff times are picked up, played games dropped, next fixtures added). (App.tsx:129)

## 2. Live tab

### 2.1 Header

- [x] Top left: the "Sportswise" wordmark ("wise" in the accent colour) with the small italic line "Watch and ask why." under it. (screens/LiveScreen.tsx:1084) [Today view only; the Game view shows a back bar to Today instead]
- [x] Top right: a round camera button that opens "Analyze the screen". (screens/LiveScreen.tsx:1090) [on Today and also in the Game view top bar]
- [x] The camera button has an enlarged tap area (8 points extra on every side) and a screen reader label "Analyze the screen". (screens/LiveScreen.tsx:1093)
- [x] The header has no level badge and no language control in this version; level and language are changed in Settings. (screens/LiveScreen.tsx:1087) [CHANGED in part: the Today hero of a live game now has level pills; language is still only in Settings]

### 2.2 "Update available" banner

- [x] A slim card above the sport strip: "A new version of SportsWise is available." with an "Update" button and an X. (components/UpdateBanner.tsx:30) [Today view only; kept mounted and hidden while the Game view shows]
- [x] It appears only when the installed version is older than the newest version the server reports for that store. (lib/appUpdate.ts:84)
- [x] "Update" opens the App Store page on iPhone or Google Play on Android (with a web fallback on Android) and hides the banner for the rest of that session. (lib/appUpdate.ts:145)
- [x] The X hides the banner for 7 days. (lib/updateDecision.ts:4)
- [x] After 3 closes for the same new version the banner never returns for that version. (lib/updateDecision.ts:5)
- [x] The banner shows at most once per calendar day. (lib/updateDecision.ts:94)
- [x] The check runs at launch and when the app returns after 30 minutes or more in the background, with a 4 second limit, and fails silently. (lib/appUpdate.ts:105)
- [x] The banner sits in the normal page flow and pushes content down; it never covers anything. (components/UpdateBanner.tsx:28)
- [x] Screen reader: the button reads "Update SportsWise, opens the App Store" (or Google Play) and the X reads "Dismiss update message". (components/UpdateBanner.tsx:35)

### 2.3 Sport strip

- [x] A sideways-scrolling row of sport chips, each an icon over a short label. (components/SportStrip.tsx:102) [Today view only; still the old SportStrip, not the new SportTile rail]
- [x] The 12 possible chips, in default order: MLB, NHL, NBA, WNBA, NFL, NCAAF, NCAAB, Soccer, Rugby, Tennis, Golf, Cricket. (lib/sports.ts:9)
- [x] Only sports switched on in Settings, My Sports are shown, in the user's saved order. (screens/LiveScreen.tsx:401)
- [x] The selected chip has an accent border, a highlighted fill and accent label. (components/SportStrip.tsx:167)
- [x] Tapping a chip switches sport with a light tick haptic and resets the selected game and the date to today. (screens/LiveScreen.tsx:604) [a sport switch also returns to Today]
- [x] A chip dims briefly while pressed. (components/SportStrip.tsx:159)
- [x] Hold a chip for about a third of a second, then drag it to reorder the strip. (components/SportStrip.tsx:117)
- [x] A lifted chip grows slightly and gets an accent border and a soft shadow, with room left so it is not clipped. (components/SportStrip.tsx:118)
- [x] Haptics while reordering: a medium bump on pick-up and a light one on drop. (components/SportStrip.tsx:121)
- [x] The strip scrolls by itself when a chip is dragged to its edge. (components/SportStrip.tsx:116)
- [x] A sideways swipe still scrolls the strip, and letting go after a drag never switches sport. (components/SportStrip.tsx:70)
- [x] A new order made on the strip is saved to the same list as Settings, My Sports; hidden sports keep their slots. (screens/LiveScreen.tsx:1113)
- [x] The Soccer, Rugby and WNBA chips use translated names; league acronyms stay as they are. (screens/LiveScreen.tsx:1105)
- [x] Screen reader: each chip is a button with its name and a selected state, and can be activated without dragging. (components/SportStrip.tsx:169)
- [x] If the sport being viewed is switched off in My Sports, Live jumps to the first visible sport. (screens/LiveScreen.tsx:639)
- [x] One Soccer chip covers MLS, Premier League, La Liga, Serie A and Bundesliga together. (lib/scoreboard.ts:703)
- [x] One Rugby chip covers URC, MLR, Nations Cup, Six Nations, Nations Championship, Super Rugby, Champions Cup and Challenge Cup together. (lib/scoreboard.ts:662)

### 2.4 Date strip

- [x] A row of day cells under the sport strip; each cell shows the weekday (or "TODAY") over a date such as "Nov 28". (components/DateStrip.tsx:62) [Today view only]
- [x] Only days that actually have games are listed, plus today, so rest days are skipped. (screens/LiveScreen.tsx:848)
- [x] The strip is hidden when today is the only day, and it never shows for Tennis or Golf. (screens/LiveScreen.tsx:1121)
- [x] The selected day is highlighted and the strip centres on it when it appears. (components/DateStrip.tsx:39)
- [x] Tapping a day gives a tick haptic, loads that day's games and selects the first live game or else the first game. (screens/LiveScreen.tsx:873)
- [x] A past day shows finished games (with recaps); a future day shows scheduled games (with the Up Next card). (screens/LiveScreen.tsx:868)
- [x] Tapping TODAY returns to the live view. (screens/LiveScreen.tsx:875)
- [x] Switching sport always resets the strip to today. (screens/LiveScreen.tsx:608)
- [x] For MLB, NHL, NBA, WNBA, NFL, NCAAF and NCAAB the days come from a lookup of 3 days either side of today, reaching up to 45 days ahead when nothing is closer. (lib/scoreboard.ts:553)
- [x] For Soccer, Rugby and Cricket the days come from the games already loaded on the board. (screens/LiveScreen.tsx:860)
- [x] Weekday and month names on the strip are English only. (components/DateStrip.tsx:10)

### 2.5 Filter bar, filter sheet and "Only my teams"

- [x] Soccer and Rugby show a one-row bar reading "League" plus the current choice and a small down arrow. (screens/LiveScreen.tsx:1158) [Today view only, like every filter line in 2.5]
- [x] NCAAF and NCAAB show the same bar reading "Conference". (screens/LiveScreen.tsx:1158)
- [x] The bar only appears when two or more leagues (or conferences) have games on the day being viewed. (screens/LiveScreen.tsx:332)
- [x] Tapping the bar opens a sheet that slides up, with the title, a "Done" link and swipe-down to close. (components/FilterSheet.tsx:123)
- [x] The sheet lists "All" plus every league or conference with games that day, each with a game count such as "13 games", busiest first, and a tick on the current choice. (components/FilterSheet.tsx:216)
- [x] Picking a row applies it, gives a tick haptic and closes the sheet. (components/FilterSheet.tsx:208)
- [x] The sheet has a search field (with a clear button) that narrows the list as the user types. (components/FilterSheet.tsx:135)
- [x] Typing in the search also lists up to 25 matching teams from the current board, with crest and full name, under "FOLLOW A TEAM". (components/FilterSheet.tsx:96)
- [x] Each team row in the sheet has a star to add or remove that team as a favourite. (components/FilterSheet.tsx:170)
- [x] "Only my teams" appears as a starred row at the top of the sheet once the user has at least one favourite team. (components/FilterSheet.tsx:183)
- [x] An empty search shows "Nothing matches" with the typed text. (components/FilterSheet.tsx:222)
- [x] If the chosen league has no games on a newly picked day, the filter falls back to All by itself. (screens/LiveScreen.tsx:357)
- [x] A league with nothing to show gets the line "No (league) games right now". (screens/LiveScreen.tsx:1270)
- [x] College conference filter matches a game when either team belongs to the conference (so non-conference games still show). (screens/LiveScreen.tsx:221)
- [x] Conference names offered: 11 top-tier and 14 second-tier football conferences, and 31 basketball conferences, biggest names first. (lib/collegeConferences.ts:58)
- [x] On sports without a filter bar, a standalone chip "Only my teams" with a star appears once the user has a favourite and there are games; tapping toggles it with a tick haptic. (screens/LiveScreen.tsx:1204)
- [x] When "Only my teams" hides every game the screen says "None of your teams are playing here." with a "Show all games" link that turns the filter off. (screens/LiveScreen.tsx:1259)
- [x] Screen reader: the bar reads for example "League: All. Tap to change." (components/FilterSheet.tsx:108)
- [x] The words League, Conference, Done, Only my teams, Follow a team and the search hints are English only. (screens/LiveScreen.tsx:1163)

### 2.6 Game cards

- [x] A sideways-scrolling row of game cards under the filters. (screens/LiveScreen.tsx:1220) [CHANGED: the day's games are now a vertical list of score rows on Today, one per game]
- [x] Each card shows the away team over the home team, each with logo, short name and score. (components/GameCard.tsx:113) [now in a score row]
- [x] Cricket national sides show a flag (emoji or image) where other sports show a logo. (components/GameCard.tsx:117) [in the score rows and the Today hero]
- [x] A status line at the bottom of the card: the game clock or period, "Final", or the start time. (components/GameCard.tsx:141) [right side of each score row]
- [x] Live games carry a "LIVE" badge with a dot. (components/GameCard.tsx:90) [CHANGED look: a pulsing live dot and the translated word "Live" on the row]
- [x] The selected card turns navy with an orange border and white text, in both themes. (components/GameCard.tsx:59) [CHANGED: the selected row gets an orange left bar and a light orange tint, not a navy card]
- [x] Dark theme: unselected cards have a sport-tinted gradient for NFL, MLB, NBA, NHL, MLS, URC rugby and World Cup; other leagues use the plain card colour. (components/GameCard.tsx:36) [CHANGED: score rows have no per-sport gradient]
- [x] Light theme: unselected cards are white with an orange top edge and a soft shadow. (components/GameCard.tsx:76) [CHANGED: score rows sit in one white card, no orange top edge per game]
- [x] Tapping a card selects that game with a tick haptic. (screens/LiveScreen.tsx:1230) [now a tap on a row; a tap on the row that is already selected opens the Game view]
- [x] A star sits top right on every card and turns gold when either team is a favourite. (components/GameCard.tsx:104) [star at the right end of each score row]
- [x] Tapping the star when neither team is a favourite opens a box "Favorite a Team, Which team do you want to follow?" with the two teams and Cancel. (screens/LiveScreen.tsx:1240)
- [x] Tapping a gold star removes that favourite straight away, with no question. (screens/LiveScreen.tsx:1237)
- [x] Adding or removing a favourite gives a light haptic. (screens/LiveScreen.tsx:683)
- [x] Card order: live games of favourite teams first, then other live games, then other games of favourite teams, then the rest. (screens/LiveScreen.tsx:525) [same order, now top to bottom]
- [x] When a board loads, the first live game is selected automatically, else the first card. (screens/LiveScreen.tsx:540)
- [x] A favourite belongs to one league, so the same short name in another league is not starred by mistake. (lib/favorites.ts:12)
- [x] Today's board hides finished games older than 24 hours. (lib/scoreboard.ts:464)
- [x] Between seasons, a lone far-off fixture is hidden so the sport shows its learn screen instead; a full opening slate of 20 or more games within 30 days is kept. (lib/scoreboard.ts:519)
- [x] The Rugby board reaches 90 days back and 14 days ahead. (lib/scoreboard.ts:332)

### 2.7 Live game: "THE PLAY" explanation card

- [x] Label "THE PLAY" with a microphone emoji at the top of the card. (components/PlayCard.tsx:107) [THE PLAY card now lives on the Game view (tap "Open the game" or the selected row). The Today hero shows its headline and first text with level pills]
- [x] Headline: the latest play in the feed's own words, up to two lines. (components/PlayCard.tsx:109)
- [x] If there is no real play text the headline is the first sentence of the explanation, and failing that "A key play just happened". (lib/playHeadline.ts:29)
- [x] "Updated" plus the time of the last refresh, to the second, beside the headline. (components/PlayCard.tsx:110)
- [x] A "COMPLEX PLAY" badge with a lightning bolt when the play is flagged as complex. (components/PlayCard.tsx:112)
- [x] The main explanation text, written at the user's level and in the user's language. (components/PlayCard.tsx:120)
- [x] "WHY IT MATTERS" section with a light bulb: open at first, tap its header to fold or unfold. (components/PlayCard.tsx:126)
- [x] "THE RULE" section with a scroll emoji: folded at first, shown only when the server sends a rule for that play. (components/PlayCard.tsx:131)
- [x] Folding and unfolding a section gives a tick haptic and flips a small arrow. (components/PlayCard.tsx:68)
- [x] Certain sports words inside the text are tappable (softly marked); tapping one opens a definition box with the term, its meaning and an X. (components/GlossaryText.tsx:43)
- [x] Tapping the same word again closes the box; tapping another word swaps it. (components/PlayCard.tsx:80)
- [x] At most 3 tappable words per block of text, and everyday words like "out" or "ball" are never marked. (lib/glossary/segment.ts:17)
- [x] Tappable words work in English only; other languages show plain text. (components/GlossaryText.tsx:26)
- [x] Word lists exist for baseball, football, basketball (shared by NBA and WNBA), hockey, soccer, rugby, tennis, golf and cricket. (lib/glossary/index.ts:23)
- [x] Answers to the four follow-up chips appear as extra foldable sections inside this card, the question as the header; a new one opens by itself and shows "Thinking…" while loading. (components/PlayCard.tsx:138) [changed 2026-11-29 after Anthony's TestFlight report: answers now show under the ask box, see 2.14; THE PLAY headline is shown in full, no two-line cut]
- [x] Bottom row "Did this help you learn? (tap the lightbulb)": one tap lights the bulb amber, the text changes to a thank-you, and it cannot be tapped again for that play. (components/PlayCard.tsx:169)
- [x] The lightbulb re-arms when a new play arrives. (screens/LiveScreen.tsx:581)
- [x] The card fades in over 0.4 seconds each time a fresh explanation lands. (screens/LiveScreen.tsx:427)
- [x] The explanation is fetched again when the game, the level or the language changes. (screens/LiveScreen.tsx:893)
- [x] While the first explanation loads, a grey skeleton card with two bars is shown. (screens/LiveScreen.tsx:1499) [on the Game view; the Today hero shows a smaller skeleton]
- [x] Only games in progress get a play explanation; scheduled and finished games never do. (screens/LiveScreen.tsx:559)
- [x] Answers under a play are cleared when a genuinely new play arrives, and kept when the same play is refreshed. (screens/LiveScreen.tsx:579)

### 2.8 Live game: where to watch

- [x] One quiet line with a TV emoji and the list of channels, placed just under the game cards, only for live games that have channel data. (screens/LiveScreen.tsx:1454) [MOVED: now on the Game view under the score poster, no longer on Today]

### 2.9 Live game: "COACH'S READ" card

- [x] A card titled "COACH'S READ" with a brain emoji under THE PLAY for every live game that has an explanation. (screens/LiveScreen.tsx:1556) [on the Game view, under THE PLAY]
- [x] While it loads: the title with a small spinner. (components/CoachCard.tsx:128)
- [x] For sports without enough live detail it says "Coach's Corner is coming to this sport as its data improves." (components/CoachCard.tsx:138)
- [x] Sports with enough detail: NFL, MLB, NBA, WNBA, the soccer leagues, and Nations Cup rugby. Everything else (NHL, NCAAF, NCAAB, other rugby leagues, cricket) gets the "coming" line. (lib/coach.ts:53)
- [x] A factual situation line under the title: football down and distance, who has the ball and "red zone"; baseball count, outs and runners; basketball quarter and clock. (lib/coach.ts:67)
- [x] Free users see an amber pill top right of this card: "(n) left today", the free explanations remaining. Pro users see no pill. (components/CoachCard.tsx:155)
- [x] Free users (non-soccer): a teaser sentence and a button "Unlock the read with Pro" that opens the paywall. (components/CoachCard.tsx:201)
- [x] Free users (soccer): a plain factual line about the state of the match, with no button. (components/CoachCard.tsx:166)
- [x] Pro users: a row "Tap for the strategic read"; tapping shows a spinner with "Reading the situation…", then the read. (components/CoachCard.tsx:209)
- [x] The Pro read has two parts: the strategic read, and a "NEXT" part with an eyes emoji saying what it sets up. (components/CoachCard.tsx:80)
- [x] An arrow at the top folds the read away again; reopening the same play is instant. (components/CoachCard.tsx:105)
- [x] If the Pro read comes back empty: soccer falls back to the factual line, other sports to the "coming" line. (components/CoachCard.tsx:178)
- [x] Tappable sports words and the definition box work inside the read. (components/CoachCard.tsx:75)
- [x] The card folds back up on each new play. (screens/LiveScreen.tsx:1562)

### 2.10 Live and finished game: "Scoring plays" list (NFL, NHL, MLB only)

- [x] A foldable card titled with the sport emoji, "Scoring plays" and the count in brackets, for example "Scoring plays (7)". (components/ScoringPlays.tsx:113)
- [x] On a live game it sits under the Coach's Read; on a finished game it sits under the recap. (screens/LiveScreen.tsx:1575) [MOVED: on the Game view inside Story; live: under Coach's Read and Game flow; final: under the recap and Game flow]
- [x] The card hides itself completely if the list cannot be loaded. (components/ScoringPlays.tsx:110)
- [x] Opening it gives a light haptic; on a live game the list reloads on every open so a new score shows up. (components/ScoringPlays.tsx:82)
- [x] Hint line when open: "Tap a score to see how it happened". (components/ScoringPlays.tsx:135)
- [x] Each row: scoring team's logo (or short name, or a dot), the play text (3 lines until opened), the period and clock, and the score after the play with the leading team first. (components/ScoringPlays.tsx:159) [NFL and MLB rows can also carry a WIN CHANCE tag when the game summary has it; NHL never does, ESPN sends no win-chance series for hockey]
- [x] Newest score first, every score of the game, no limit. (lib/scoringPlays.ts:174)
- [x] Tapping a row opens an explanation under it ("Thinking…" first), with a "WHY IT MATTERS" part; tapping again closes it. Only one row is open at a time. (components/ScoringPlays.tsx:171)
- [x] If an explanation fails the row shows "Could not get an answer. Try again." and reopening retries. (components/ScoringPlays.tsx:185)
- [x] No scores yet: "No scores yet." (components/ScoringPlays.tsx:132)
- [x] In Spanish the play lines are translated when the card is opened; team names and scores stay as they are. (components/ScoringPlays.tsx:61)
- [x] Screen reader: the header announces the title, count and open or closed; each row reads team, play, period and score. (components/ScoringPlays.tsx:147)
- [x] Period labels: football "Q2 0:38" and "OT"; hockey "2nd 6:31", "OT", "SO"; baseball "Top 2nd Inning". (lib/scoringPlays.ts:69)

### 2.11 Live game: "Play-by-Play" list (MLB, NFL, NHL, NBA, WNBA, Cricket)

- [x] A foldable card titled "Play-by-Play" with a rewind emoji, under the scoring plays. (components/PastPlays.tsx:90) [on the Game view, Story segment, under the scoring plays]
- [x] The list loads the first time the card is opened (spinner), with a light haptic. (components/PastPlays.tsx:46)
- [x] Hint line: "Tap any play to explain it · ● scoring play". (components/PastPlays.tsx:101)
- [x] Each row: a dot (gold for a scoring play), the play text (3 lines until opened; scoring plays emphasised), and the period label. (components/PastPlays.tsx:108)
- [x] Newest play first; 30 rows shown, then a "Load more" button that extends to 50. (components/PastPlays.tsx:144)
- [x] Tapping a row opens an explanation of that exact play under it, with "WHY IT MATTERS"; one row open at a time. (components/PastPlays.tsx:124)
- [x] Football rows show quarter, clock and down and distance, for example "Q3 7:21 · 3rd & 4". (lib/api.ts:329)
- [x] Baseball rows show the half-inning; hockey and basketball rows show the period and clock. (lib/api.ts:332)
- [x] Period markers and the two-minute warning are left out of the list. (lib/api.ts:323)
- [x] Empty: "No play-by-play available for this game yet." (components/PastPlays.tsx:98)
- [x] In Spanish the play lines are translated when the list first loads. (components/PastPlays.tsx:54)
- [x] Cricket rows read over and ball, bowler to batter, and the outcome (FOUR, SIX, OUT with how, wide, no ball, byes, runs). (lib/api.ts:257)
- [x] For finished cricket matches the same list also appears under the recap, as a ball-by-ball replay. (screens/LiveScreen.tsx:1488) [Story segment of a finished cricket game's Game view]

### 2.12 Live game: "Match Timeline" (Soccer only)

- [x] A foldable card "Match Timeline" with a football emoji, open by default, under the play-by-play position. (components/MatchTimeline.tsx:52) [on the Game view inside Story, same place after play-by-play; since phase 2e soccer also has Numbers and Players beside Story in the segment control, and the timeline stays inside Story]
- [x] Rows in time order: minute, an icon (goal, yellow card, red card, substitution, missed penalty), the team crest, the player, and a second line with the assist, the player replaced, or the event type. (components/MatchTimeline.tsx:69)
- [x] Goals are emphasised. (components/MatchTimeline.tsx:73)
- [x] Empty: "No key events yet, goals, cards and subs will appear here." (components/MatchTimeline.tsx:58)
- [x] Tapping the header folds it, with a tick haptic. (components/MatchTimeline.tsx:50)
- [x] The timeline is free for everyone. (screens/LiveScreen.tsx:1597)

### 2.13 Live game: Share

- [x] A "Share" button with an up arrow under the cards. (screens/LiveScreen.tsx:1609) [on the Game view, under the Story / Numbers / Players block]
- [x] It builds a branded picture: wordmark, tagline, sport emoji, the game line, the play in a pill, the explanation, "WHY IT MATTERS", and "sportswise.app" at the foot. (components/ShareCard.tsx:23)
- [x] The picture always uses the navy brand look, whatever the theme. (components/ShareCard.tsx:2)
- [x] The phone's share sheet opens with that picture; a medium haptic on tap; extra taps while it is being made are ignored. (screens/LiveScreen.tsx:733)

### 2.14 Live game: follow-up chips and the ask box

- [x] Heading "Ask a follow-up" over four chips in two rows: "Why it mattered", "Explain the rule", "Explain like I'm new", "What's next?", each with an emoji. (screens/LiveScreen.tsx:162) [on the Game view, under Share, as before]
- [x] Tapping a chip adds its answer as a section inside THE PLAY card; the chip highlights while loading and all chips are disabled until the answer arrives. (screens/LiveScreen.tsx:1625) [changed 2026-11-29: the answer shows under the ask box where the tap happens (components/live2/AnswerCard.tsx) and is scrolled into view; a second tap on the same chip for the same play shows the existing answer and does not ask or count again; the chip keeps a tick; answers stay for the whole game, older ones marked with their play]
- [x] Hint under the chips until the first typed question: "Confused by something the announcer said? Ask anything." (screens/LiveScreen.tsx:1653)
- [x] A text box "Ask anything about this play…" with a round send arrow; the arrow is greyed out while the box is empty or an answer is loading. (screens/LiveScreen.tsx:664)
- [x] The keyboard's send key also submits; the keyboard closes and the box empties on send. (screens/LiveScreen.tsx:772)
- [x] Typed questions and their answers appear as cards directly under the box ("Thinking…" first). (screens/LiveScreen.tsx:670)
- [x] Answers use the current play as context, the user's level and language. (screens/LiveScreen.tsx:761)
- [x] A failed answer shows "Could not get an answer. Try again." (screens/LiveScreen.tsx:765)
- [x] Asking gives a light haptic. (screens/LiveScreen.tsx:754)
- [x] The page lifts above the keyboard on iPhone, and taps on buttons work while the keyboard is open. (screens/LiveScreen.tsx:1053)

### 2.15 Scheduled game: "UP NEXT" card

- [x] Selecting a game that has not started shows an "UP NEXT" card with an hourglass instead of an explanation. (screens/LiveScreen.tsx:1669) [on Today it is the hero for a scheduled game, with an "Open the game" button under it; also on the Game view under the poster]
- [x] Both teams with logo, full name and win-loss record where known. (components/TuneInCard.tsx:74)
- [x] The round or stage with a trophy (for example "Round of 32") for tournament games. (components/TuneInCard.tsx:79)
- [x] Start time in the phone's own time zone, such as "Sat, Nov 28 · 7:30 PM". (components/TuneInCard.tsx:34)
- [x] Venue and city with a pin. (components/TuneInCard.tsx:82)
- [x] A prominent highlighted row "Watch on" plus the channels. (components/WatchOn.tsx:30)
- [x] "PROBABLE STARTERS": each starting pitcher with photo, name and record (baseball). (components/TuneInCard.tsx:92)
- [x] Weather line with temperature and conditions where the feed has it (outdoor baseball). (components/TuneInCard.tsx:99)
- [x] Every part of the card simply disappears when its data is missing. (components/TuneInCard.tsx:15)
- [x] Day and month names on this card are English only. (components/TuneInCard.tsx:24)

### 2.16 Finished game: "POST-GAME RECAP" card

- [x] Selecting a finished game shows a recap card with a chequered flag in place of THE PLAY. (screens/LiveScreen.tsx:1470) [MOVED: the recap card is on the Game view; the Today hero shows the final score and the recap's first sentence]
- [x] The final score line at the top. (components/RecapCard.tsx:45)
- [x] "THE STORY": a short account of the game, visible to everyone. (components/RecapCard.tsx:50)
- [x] Link "Read the full recap on ESPN" that opens the article in the browser, shown only when a link exists. (components/RecapCard.tsx:61)
- [x] Pro users see up to three more sections: "TURNING POINT", "KEY PERFORMANCE", "WHY IT MATTERED"; any the data cannot support is left out. (lib/recap.ts:45)
- [x] Free users see those three titles with a padlock and grey placeholder bars instead of text. (components/LockedSection.tsx:22)
- [x] Free users see the note "Shown when the game's data supports each one." (components/RecapCard.tsx:79)
- [x] Free users see a button "Unlock the full breakdown with Pro" that opens the paywall. (components/RecapCard.tsx:85)
- [x] Buying Pro while looking at a recap reloads it with the full sections. (screens/LiveScreen.tsx:974)
- [x] Tappable sports words work inside the recap. (components/RecapCard.tsx:51)
- [x] While loading: a grey skeleton card with three bars. (screens/LiveScreen.tsx:1464)
- [x] When there is nothing to show: "No recap available for this game yet." (screens/LiveScreen.tsx:1472)
- [x] Recaps do not use up the daily free explanations. (screens/LiveScreen.tsx:953)
- [x] Finished games have no follow-up chips, ask box, share button or Coach's Read. (screens/LiveScreen.tsx:1458) [the Game view of a finished game has none of these either]

### 2.17 "Live Now", "Starting soon" suggestion card

- [x] After a finished game is selected, a teal suggestion card recommends another game: a live one in the same sport first, else one starting within 3 hours, else another sport. (lib/watchNext.ts:72) [on Today below the score rows; on the Game view of a finished game it now sits under the recap card (moved 2026-11-28, Anthony: recap first); on a live game's Game view it stays high, under the poster]
- [x] The same card appears under the Up Next card for a scheduled game. (screens/LiveScreen.tsx:1671) [directly under Up Next only on the Game view; on Today it sits below the score rows]
- [x] The same card appears when a sport has no games at all, always pointing at a different sport. (screens/LiveScreen.tsx:1022)
- [x] Top line: a red dot and "LIVE NOW" for a live pick, or an hourglass and "STARTING SOON"; the sport's emoji and name on the right. (components/WatchNextCard.tsx:34)
- [x] Middle: the two teams, and either "LIVE" with the score or the start time. (components/WatchNextCard.tsx:62)
- [x] Tapping the middle opens that game, switching sport if needed. (screens/LiveScreen.tsx:620)
- [x] "Why watch?" row unfolds a one-line reason (a written hook for a different sport, a plain reason for the same sport) and changes to "Hide". (components/WatchNextCard.tsx:70)
- [x] Written hooks exist for MLB, NHL, NBA, WNBA, NFL, MLS, World Cup, Premier League, La Liga, URC and MLR. (lib/whyYoudLikeIt.ts:7)
- [x] No card is shown when nothing qualifies, and none on Tennis or Golf while they have their own live content. (screens/LiveScreen.tsx:1441)

### 2.18 Tennis (own layout)

- [x] With live matches: a row of three chips "All", "Men's", "Women's". (screens/LiveScreen.tsx:1299) [tennis keeps its whole layout on Today, unchanged, with no Game view]
- [x] When two or more tournaments are live at once, a second chip row above it lets the user pick the tournament. (screens/LiveScreen.tsx:1282)
- [x] A bordered list of live matches that scrolls inside its own box. (screens/LiveScreen.tsx:1315)
- [x] Each match row: "LIVE" badge and the current set, the category, a caption with tournament, round and court, then two player lines with flag, seed, name and games won in each set (the current set highlighted). (screens/LiveScreen.tsx:1357)
- [x] Tapping a match selects it (tick haptic) and highlights the row; a dot marks who is serving on the selected match. (screens/LiveScreen.tsx:1353)
- [x] Label "CURRENT SELECTION" above the detail card. (screens/LiveScreen.tsx:1380)
- [x] Detail card: the same header and set grid, larger. (components/TennisLiveCard.tsx:103)
- [x] Detail card: "Serving:" plus the server's name, the points in the current game (server first), and a tag "Break point" or "Game point" when it applies. (components/TennisLiveCard.tsx:113)
- [x] Detail card: a momentum line counting breaks of serve for each player. (components/TennisLiveCard.tsx:128)
- [x] Detail card: a boxed explanation of the match situation in two parts (what is happening, why it matters), at the user's level and language. (components/TennisLiveCard.tsx:139)
- [x] The tennis explanation is free and does not use the daily free count. (screens/LiveScreen.tsx:916)
- [x] With no live matches: a card with a trophy and the current tournament name and status, or "No tournaments this week. Check back soon." (screens/LiveScreen.tsx:1422)
- [x] The learn-mode block (Academy button, ask box) and Common Questions stay under the tennis content at all times. (screens/LiveScreen.tsx:1681)

### 2.19 Golf (own layout)

- [x] A "Tournament" bar opens the filter sheet listing the season's tournaments with their start dates (and "live" for the one being played), searchable. (screens/LiveScreen.tsx:1184) [golf keeps its whole layout on Today, unchanged, with no Game view]
- [x] The first sheet row is "Playing now" during a live tournament, otherwise "Most recent". (screens/LiveScreen.tsx:1185)
- [x] Leaderboard card header: trophy and tournament name, then "Round N" with status when live, or "Final" with the end date. (components/GolfLeaderboard.tsx:78)
- [x] Hint under the header: "Tap a column to learn what it means". (components/GolfLeaderboard.tsx:81)
- [x] Column headers POS, PLAYER, TOTAL, TODAY, THRU; POS, TOTAL, TODAY and THRU look like links and can be tapped. (components/GolfLeaderboard.tsx:100)
- [x] Tapping a column header opens an explanation box for that idea, written at the user's level (four versions), with an X to close; tapping again closes it. (components/GolfLeaderboard.tsx:93)
- [x] The leader's own cells (position, total, today, thru) are tappable in the same way. (components/GolfLeaderboard.tsx:115)
- [x] Rows: position (with T for ties), player name with "(a)" for amateurs, total to par, today's score, holes played. (components/GolfLeaderboard.tsx:117)
- [x] Under-par scores are coloured teal. (components/GolfLeaderboard.tsx:119)
- [x] Top 15 shown while live, top 10 when final, with a button "Show full leaderboard (N)" and "Show less". (components/GolfLeaderboard.tsx:139)
- [x] Under a finished board: an "UP NEXT" card with the next tournament's name, "In N days" (or Today, Tomorrow), dates, course and place, and prize money. (components/GolfLeaderboard.tsx:148)
- [x] Picking a future tournament shows a preview card instead of a board: name, dates, course and place, prize money. (screens/LiveScreen.tsx:1404)
- [x] Picking a past tournament shows its final board without the Up Next card. (screens/LiveScreen.tsx:1399)
- [x] If no board can be loaded, a trophy card shows the tournament name and the leader with score. (screens/LiveScreen.tsx:465)
- [x] Golf leaderboard words (headers, hint, buttons, Up Next) are English only. (components/GolfLeaderboard.tsx:81)
- [x] The learn-mode block and Common Questions stay under the golf content. (screens/LiveScreen.tsx:1681)

### 2.20 Cricket (special cases)

- [x] Cricket uses the normal game cards, with flags for national sides, and its own date strip built from the matches on the board. (screens/LiveScreen.tsx:205) [cricket now uses score rows with flags, not cards; the date strip is unchanged]
- [x] Live cricket gets THE PLAY, the Coach's Read card (showing the "coming" line), Play-by-Play, chips and the ask box like other sports. (screens/LiveScreen.tsx:1586) [all on the cricket Game view; Play-by-Play is under Story]
- [x] Finished cricket gets the recap plus the ball-by-ball replay list. (screens/LiveScreen.tsx:1488)
- [x] With no cricket data: a cricket emoji, "No live cricket right now." and "Ask anything about the sport below." (components/EmptyState.tsx:101)

### 2.21 No games: empty states and learn mode

- [x] No games today, in season: sport icon, "No (sport) games today" and "Pull down to refresh or check back later." (components/EmptyState.tsx:135)
- [x] Out of season by the calendar: "No (sport) games right now." and "The season runs (month) to (month), check back then!" (components/EmptyState.tsx:120)
- [x] Season months used in that sentence: MLB March to November, NFL July to February, NBA October to June, NHL September to June, WNBA May to October, MLS February to December. (lib/sports.ts:106)
- [x] Tennis and Golf with nothing on: "No tournaments this week." and "Check back soon." (components/EmptyState.tsx:110)
- [x] A button "Find the next game" on the empty state for team sports (not Tennis, Golf or Cricket). (components/EmptyState.tsx:35)
- [x] Under the empty state: an orange pill button "Test your knowledge in the Academy" that jumps to the Academy tab on the matching sport, with a medium haptic. (screens/LiveScreen.tsx:1686)
- [x] Under it, a line "No live games right now, explore the sport and ask anything below." (or "Follow along and ask anything below." when a tournament is on). (screens/LiveScreen.tsx:1691)
- [x] An ask card "Ask anything about (sport)" with the same text box; answers appear under it; these questions are free and unlimited. (screens/LiveScreen.tsx:1696)
- [x] Common Questions opens by itself when a sport has no games. (screens/LiveScreen.tsx:991)
- [x] Games listed but none selected: the line "Select a game above for an explanation". (components/EmptyState.tsx:60) [on Today]

### 2.22 "Next games" finder (sheet)

- [x] Opens from "Find the next game" as a sheet with the title "Next games", a count such as "12 games coming up" and a "Done" link. (components/NextGameFinder.tsx:214) [opened from the empty state on Today]
- [x] While searching: "Looking…" and a spinner. (components/NextGameFinder.tsx:219)
- [x] Nothing found: a calendar emoji, "Nothing scheduled" and a sentence saying next season's schedule is probably not published yet. (components/NextGameFinder.tsx:235)
- [x] Games are grouped by day under "Today", "Tomorrow" or a full date. (lib/upcomingGames.ts:265)
- [x] Each row: away team "at" home team with crests, local start time and league name. (components/NextGameFinder.tsx:327)
- [x] Tapping a row stars that game: the star fills, the row highlights, and a notification is set for kickoff. (components/NextGameFinder.tsx:319)
- [x] Hint at the top: "Star a game and we'll send you a notification the moment it starts." (components/NextGameFinder.tsx:265)
- [x] Tapping a starred row removes the star and cancels the notification. (components/NextGameFinder.tsx:116)
- [x] Up to 32 starred games; beyond that a box "That's a lot of games" explains the limit. (lib/gameAlerts.ts:25)
- [x] If notifications are off for the app, a box "Notifications are off" says how to turn them on. (components/NextGameFinder.tsx:128)
- [x] The first star asks the phone for notification permission. (lib/gameAlerts.ts:99)
- [x] "Follow a team" section, folded at first, showing how many teams are followed. (components/NextGameFinder.tsx:278)
- [x] Unfolded, it lists every team in the results with a bell (on or off); tapping follows or unfollows. (components/NextGameFinder.tsx:301)
- [x] Following a team sets alerts for its next 3 games and tops them up each time the app opens. (lib/teamAlerts.ts:33)
- [x] Up to 8 followed teams; beyond that a box "Following a lot of teams". (lib/teamAlerts.ts:32)
- [x] A filter bar in the sheet narrows by league (Soccer, Rugby) or conference (college) with counts, and has a search that jumps to one team's games. (components/NextGameFinder.tsx:244)
- [x] When a filter matches nothing: "No upcoming games match that filter..." (components/NextGameFinder.tsx:260)
- [x] A small spinner replaces the star or bell while a tap is being saved. (components/NextGameFinder.tsx:337)
- [x] The finder looks 45 days ahead and further when a sport is between seasons. (lib/upcomingGames.ts:49)
- [x] All finder wording is English only. (components/NextGameFinder.tsx:214)
- [x] Starring and following work for free users. (components/NextGameFinder.tsx:110)

### 2.23 "Common Questions" list (bottom of the Live page)

- [x] A heading such as "Common Baseball Questions" with an arrow; tapping folds or unfolds the list. (screens/LiveScreen.tsx:1706) [at the bottom of Today, and also on the Game view above GAME INFO]
- [x] Folded by default when games are showing, open by default when the sport has no games. (screens/LiveScreen.tsx:991)
- [x] Four questions shown, then "Show more (N)" and "Show less". (screens/LiveScreen.tsx:1733)
- [x] Tapping a question opens its answer under it ("Thinking…" first); the plus sign becomes a minus; one question open at a time; tick haptic. (screens/LiveScreen.tsx:1716)
- [x] Answers are written on demand at the user's level and language, and remembered until sport, level or language changes. (screens/LiveScreen.tsx:791)
- [x] These questions are free and do not count against any limit. (screens/LiveScreen.tsx:779)
- [x] Question sets exist for every sport tile; baseball, football, basketball, hockey, soccer and rugby are translated, the college, tennis, golf and cricket sets are English in every language. (lib/faqs.ts:15)
- [x] Seasonal questions are pinned to the top inside their dates and come with a ready-written, checked answer that shows instantly in English. (lib/faqs.ts:1041)

### 2.24 "GAME INFO" card (bottom of a live game's page)

- [x] For any live game, a reference card at the very bottom titled "GAME INFO" with a clipboard: teams with records, stage, start time, venue, probable starters, weather. No channel row here. (screens/LiveScreen.tsx:1745) [at the very bottom of the live Game view]

### 2.25 "Analyze the screen" (camera)

- [x] Opens as a sheet titled "Analyze the screen" with a camera emoji and an X. (components/VisionModal.tsx:118)
- [x] Free users see a locked preview: a headline, a sentence about pointing the phone at the game, and "Unlock with Pro", which closes the sheet and opens the paywall. (components/VisionModal.tsx:133)
- [x] Pro users see two buttons: "Take a photo" and "Choose from library". (components/VisionModal.tsx:155)
- [x] The phone asks for camera or photo permission the first time. (components/VisionModal.tsx:62)
- [x] If permission is refused: a message, a "Settings" button that opens the phone settings, and a retry link. (components/VisionModal.tsx:142)
- [x] After a picture is chosen: a preview of it, an "Analyze" button and "Retake". (components/VisionModal.tsx:169)
- [x] While working: a spinner and "Reading the screen…". (components/VisionModal.tsx:181)
- [x] Result: an explanation of what is on screen at the user's level and language, with tappable sports words. (components/VisionModal.tsx:187)
- [x] Under the result: a box "Ask about this image…" for follow-up questions; each question and answer is added below. (components/VisionModal.tsx:221)
- [x] "Retake" under the result starts over. (components/VisionModal.tsx:233)
- [x] Errors show "Couldn't read that image. Try another shot." (components/VisionModal.tsx:174)
- [x] When a game is selected, its teams, score and status are sent along to sharpen the answer. (screens/LiveScreen.tsx:1758)
- [x] Closing the sheet clears the picture and the answers. (components/VisionModal.tsx:54)

### 2.26 Refreshing

- [x] Pull down on the page to refresh games and the current explanation, with a medium haptic and a spinner. (screens/LiveScreen.tsx:1139) [works in both views]
- [x] Every 60 seconds the games and the live explanation refresh by themselves, when Auto-Refresh is on and today is being viewed. (screens/LiveScreen.tsx:1047) [the same tick also re-reads the football game summary while that game is live]
- [x] An automatic refresh of the same play does not use a free explanation and keeps the user's answers on screen. (lib/caps.ts:52)

### 2.27 Free limits on the Live tab (what a free user meets)

- [x] Free users get 5 play explanations per day; the count resets at the phone's local midnight. (lib/caps.ts:13)
- [x] Looking at the same play again, or switching away and back, does not use another one. (lib/caps.ts:46)
- [x] When the 5 are used, the play area shows a friendly card: "(5) plays explored today" and "Your free plays refresh tomorrow, but the learning doesn't stop." (screens/LiveScreen.tsx:1508) [shown in the Today hero of a live game and in the Game view's play slot]
- [x] That card shows four padlocked headings with grey bars: THE PLAY, WHY IT MATTERS, THE RULE, COACH'S READ. (screens/LiveScreen.tsx:1513)
- [x] That card's main button is "Keep going with Pro", which opens the paywall. (screens/LiveScreen.tsx:1518)
- [x] That card has two text links: "Test your knowledge in the Academy" (opens Academy on that sport) and "Learn strategy in the Coach's Corner" (opens that tab), each with a medium haptic. (screens/LiveScreen.tsx:1524)
- [x] Free users get 3 follow-up answers per game, chips and typed questions counted together; a new game gives 3 more. (lib/caps.ts:14) [the Numbers "Ask why it mattered here" button goes through the same count]
- [x] An amber pill above the ask box shows "(n) questions left"; hidden for Pro. (screens/LiveScreen.tsx:1649)
- [x] When the 3 are used, the ask box is replaced by "(3) questions this game", a sentence, and a "Keep going with Pro" button; a warning haptic plays. (screens/LiveScreen.tsx:1638)
- [x] Buying Pro lifts both limit cards at once, without waiting for a refresh, and keeps the user's answers. (screens/LiveScreen.tsx:909)
- [x] Both counts survive closing the app. (lib/appState.tsx:78)
- [x] Never limited: Common Questions, learn-mode questions, the tennis read, recaps, scoring plays and play-by-play explanations, the timeline, the finder. (screens/LiveScreen.tsx:748) [the new Game flow, Numbers notes and Players decodes are free too]

### 2.28 Live tab states, in one place

- [x] Live game selected: where to watch line, THE PLAY, Coach's Read, scoring plays, play-by-play or timeline (by sport), Share, chips, ask box, Common Questions, Game Info. (screens/LiveScreen.tsx:1536) [split now: Today shows the hero and the rows; the Game view shows this list in this order, plus Numbers / Players on football, basketball (NBA, WNBA, NCAAB), NHL, MLB and the soccer leagues (MLS, Premier League, LaLiga, Serie A, Bundesliga, World Cup), and Game flow on those with a win-chance series (not NHL, not soccer)]
- [x] Scheduled game selected: Up Next card, suggestion card, Common Questions. (screens/LiveScreen.tsx:1669) [Today: Up Next hero with its button, rows, suggestion, Common Questions]
- [x] Finished game selected: suggestion card, recap, scoring plays (NFL, NHL, MLB), replay list (cricket), Common Questions. (screens/LiveScreen.tsx:1462) [Today: hero with the recap line; the Game view holds the recap, then the suggestion card, then Game flow, scoring plays and replay]
- [x] No games: empty state with finder button, suggestion card for another sport, Academy button, ask card, Common Questions open. (screens/LiveScreen.tsx:1425)
- [x] Loading an explanation or a recap: grey skeleton card. (screens/LiveScreen.tsx:1499)
- [x] Free limit reached: the two limit cards described above. (screens/LiveScreen.tsx:1503)
- [x] No connection: there is no "you are offline" message anywhere; lists fall back to their empty wording and answers to "Could not get an answer. Try again." (screens/LiveScreen.tsx:544)

### 2.29 Which sport gets what on the Live tab

- [x] Game cards with THE PLAY explanations: MLB, NHL, NBA, WNBA, NFL, NCAAF, NCAAB, Soccer, Rugby, Cricket. (lib/scoreboard.ts:78) [now score rows on Today plus the Game view]
- [x] Own layout instead of game cards: Tennis (live match list and situation read) and Golf (leaderboard). (lib/scoreboard.ts:130)
- [x] Date strip: every game-card sport; not Tennis or Golf. (screens/LiveScreen.tsx:843)
- [x] League filter: Soccer and Rugby. Conference filter: NCAAF and NCAAB. Tournament picker: Golf. Category and tournament chips: Tennis. (screens/LiveScreen.tsx:304)
- [x] Scoring plays list: NFL, NHL, MLB. (lib/scoringPlays.ts:35)
- [x] Play-by-Play list: MLB, NFL, NHL, NBA, WNBA, Cricket. (screens/LiveScreen.tsx:1586)
- [x] Match Timeline: Soccer. (screens/LiveScreen.tsx:1598)
- [x] Coach's Read with real content: NFL, MLB, NBA, WNBA, soccer leagues, Nations Cup rugby. (lib/coach.ts:53)
- [x] Probable starters and weather on Up Next and Game Info: baseball. (lib/scoreboard.ts:226)
- [x] Team flags on cards: cricket. Player flags and seeds: tennis. (components/GameCard.tsx:117)
- [x] "Find the next game": every team sport; not Tennis, Golf, Cricket. (screens/LiveScreen.tsx:1432)
- [x] NCAAF, NCAAB and Rugby have no scoring plays, play-by-play or timeline list. (screens/LiveScreen.tsx:1586)
- [x] The World Cup is switched off as a league until 2030 but its questions, facts and Academy content remain. (lib/scoreboard.ts:101)

## 3. Coach's Corner tab

Reading note for this part: pieces that share one layout are described once under a "shared pattern" heading, and each piece then lists only what is its own. "Rookie" is the on-screen name of the lowest level.

### 3.1 Coach's Corner landing page

- [x] A header banner for the tab at the top (details under "Landing page parts" further down). (screens/CoachesCornerScreen.tsx:280)
- [x] A sport strip with eight sports in this fixed order: Soccer, MLB, NFL, NBA, Rugby, Tennis, Golf, Cricket. It does not follow My Sports and cannot be reordered. (lib/coachesCorner.ts:103)
- [x] The tab opens on Soccer every time; the last sport is not remembered. (screens/CoachesCornerScreen.tsx:203)
- [x] A sport with nothing to offer at the user's level would show dimmed and untappable, with a hint line naming it and "available at Beginner & Intermediate". (screens/CoachesCornerScreen.tsx:287)
- [x] The shared rank card with the heading "YOUR RANK". (screens/CoachesCornerScreen.tsx:295)
- [x] A "FEATURED" card "Today's Call, One scenario, make the right call" with a play arrow, shown only when the chosen sport has Make the Call at the user's level; it opens Make the Call. (screens/CoachesCornerScreen.tsx:299)
- [x] A section label such as "NFL · 10 WAYS TO LEARN" (or "1 WAY"), counting the pieces for that sport. (screens/CoachesCornerScreen.tsx:321)
- [x] A grid of tiles, one per piece, each with an icon and a one-line title. (screens/CoachesCornerScreen.tsx:325) [changed: a tile title may now run onto two lines, and each icon is drawn, not an emoji]
- [x] A strategy tip card for the chosen sport at the bottom. (screens/CoachesCornerScreen.tsx:335)
- [x] Tapping a tile slides the piece in from the right. (screens/CoachesCornerScreen.tsx:262)
- [x] Game pieces open full screen in landscape with the tab bar hidden and a back link "‹ Coach's Corner". (screens/CoachesCornerScreen.tsx:267)
- [x] Explorer pieces (Formations, Coach Speak, Stat Geek) open in portrait with a simple top bar: back link "‹ Coach's Corner" and the piece title. (screens/CoachesCornerScreen.tsx:249)
- [x] Tapping the Coach's Corner tab while inside a piece returns to the landing page. (screens/CoachesCornerScreen.tsx:213)
- [x] Leaving a game piece with its back link may trigger the store rating sheet if the user just did well (rules in section 6). (screens/CoachesCornerScreen.tsx:268)
- [x] Number of pieces per sport: Soccer 7, MLB 7, NFL 10, NBA 6, Rugby 10, Tennis 4, Golf 4, Cricket 4 (Make the Call included for Soccer, MLB and NFL at Beginner and Intermediate only). (lib/coachesCorner.ts:50)
- [x] Rugby pieces in order: Posts, Corner, or Scrum?; Numbers Out Wide; Draw and Pass; How Many In?; Where's the Line?; Jam or Drift?; Commit or Fan?; Exit Strategy; One More Phase?; Hold the Short Side? (lib/coachesCorner.ts:85)
- [x] NBA pieces in order: Stat Geek; Help or Stay?; Pick Your Poison; Two-for-One; Foul Up Three?; Attack the Closeout. (lib/coachesCorner.ts:69)
- [x] Tennis pieces in order: Approach or Stay?; Serve Target; Serve +1; Pass or Lob? (lib/coachesCorner.ts:87)
- [x] Golf pieces in order: Go or Lay?; Sucker Pin; The Pinch; Escape or Hero? (lib/coachesCorner.ts:88)
- [x] Cricket pieces in order: Review or Save?; Set the Trap; Pace the Chase; Bowl or Change? (lib/coachesCorner.ts:89)
- [x] Everything in Coach's Corner is free; nothing here checks for Pro or counts against a limit. (lib/coachesCorner.ts:50)
- [x] The landing page labels (FEATURED, Today's Call, WAYS TO LEARN, piece titles) are English only. (screens/CoachesCornerScreen.tsx:309)

### 3.2 Coach's Corner pieces: shared frame, Soccer, MLB, NFL

#### Shared host for game pieces (GameHost and the error card)

- [x] Every game piece opens full screen with a slide in from the right lasting 220 ms. (screens/CoachesCornerScreen.tsx:262)
- [x] Top bar, left: a back button reading "‹ Coach's Corner" with a 10 point extra touch margin. (components/academy/GameHost.tsx:168)
- [x] The back label text comes from the Coach's Corner screen, the same host says "Academy" elsewhere. (screens/CoachesCornerScreen.tsx:267)
- [x] Top bar, centre: the piece's emoji and title on one line, cut short with dots if too long. (components/academy/GameHost.tsx:178) [changed: the title is led by the sport's drawn icon; the piece's own emoji is gone]
- [x] Top bar, right: an invisible spacer the same width as the back button so the title stays centred. (components/academy/GameHost.tsx:181)
- [x] Landscape pieces lock the phone to landscape when opened, after a 0.4 second settle wait. (components/academy/GameHost.tsx:150)
- [x] Leaving a landscape piece, or switching tabs, puts the phone back to portrait after the same wait. (components/academy/GameHost.tsx:153)
- [x] The bottom tab bar is hidden for as long as a landscape piece is open. (components/academy/GameHost.tsx:151)
- [x] Portrait pieces (Make the Call, Read the Play) skip the lock and keep the tab bar visible. (components/academy/GameHost.tsx:149)
- [x] Every piece except Make the Call and Read the Play is marked landscape. (screens/CoachesCornerScreen.tsx:80)
- [x] Tapping the Coach's Corner tab while inside a piece returns to the tab's landing screen. (screens/CoachesCornerScreen.tsx:214)
- [x] Leaving a game piece with the back button runs the store rating check. (screens/CoachesCornerScreen.tsx:268)
- [x] The rating sheet only shows if a "happy moment" is pending and the user is still on the landing 1.5 seconds later. (lib/reviewPrompt.ts:48)
- [x] Opening any piece is counted once per session for anonymous usage stats, as "cc." plus the piece id. (screens/CoachesCornerScreen.tsx:205)
- [x] Hidden diagnostic: pressing and holding the title for about 0.9 seconds toggles a small readout, with no visual hint that the title is pressable. (components/academy/GameHost.tsx:176)
- [x] The readout sits bottom left and shows window size, screen size, host size, safe area insets, orientation, OS version and the last tap position. (components/academy/GameHost.tsx:94)
- [x] The readout never blocks taps and refreshes its orientation reading once a second. (components/academy/GameHost.tsx:93)
- [x] The status bar style follows the app theme. (components/academy/GameHost.tsx:166)
- [x] The host pads only the top safe area, the landscape layout adds its own left and right notch padding. (components/FieldEngine.tsx:598)
- [x] Each game is wrapped in an error catcher so a crash in one piece does not close the app. (components/academy/GameHost.tsx:183)
- [x] Error card: a tools emoji, the title "This one's broken", and a sentence naming the piece and saying to tap back. (components/academy/GameErrorBoundary.tsx:41)
- [x] Error card: a "WHAT WENT WRONG" box showing the error message, which can be selected and copied. (components/academy/GameErrorBoundary.tsx:48)
- [x] Error card: a closing line asking the user to screenshot it and send it over. (components/academy/GameErrorBoundary.tsx:50)
- [x] A crash clears any pending rating prompt mark. (components/academy/GameErrorBoundary.tsx:29)

#### Shared field engine and zoom (FieldEngine, ZoomableField)

- [x] Landscape layout: scenario tabs across the top, the field on the left, a controls column on the right, with a 24 point gap between them. (components/FieldEngine.tsx:567)
- [x] An optional small item can sit at the top right beside the tabs (used for count readouts). (components/FieldEngine.tsx:601)
- [x] The controls column scrolls on its own, with no scroll bar shown. (components/FieldEngine.tsx:616)
- [x] An optional footer row is pinned under the controls scroll so Reset and Next never scroll away. (components/FieldEngine.tsx:619)
- [x] The controls column is 300 to 380 points wide (42 percent of the width) and grows up to 480 when the field is nearly square, as with the baseball diamond. (components/FieldEngine.tsx:587)
- [x] The field is sized to fit both the leftover width and the screen height, minus any strip reserved under it. (components/FieldEngine.tsx:590)
- [x] A reserved strip under the field can hold a hint, a legend, a scrubber or a timeline without the field changing size. (components/FieldEngine.tsx:611)
- [x] Every landscape field can be pinch zoomed from 1x to 4x, the controls column does not zoom. (components/ZoomableField.tsx:60)
- [x] When zoomed, a two finger drag pans the field, limited to its own box. (components/ZoomableField.tsx:75)
- [x] Pinching back below about 1.06x snaps the field back to fit with a short animation. (components/ZoomableField.tsx:64)
- [x] A small "pinch to zoom" tag sits at the bottom left of the field and disappears once zoomed in. (components/ZoomableField.tsx:104)
- [x] One finger taps still reach the field while zoom is available, there is no double tap to reset. (components/ZoomableField.tsx:73)
- [x] The zoom wrapper is applied once in the shared landscape layout, so every field piece inherits it. (components/FieldEngine.tsx:610)
- [x] Scenario tabs are rounded pills, the active one filled with the accent colour and white text. (components/FieldEngine.tsx:639)
- [x] Scenario tabs wrap onto extra lines in landscape and scroll sideways in portrait. (components/FieldEngine.tsx:479)
- [x] Level tabs always read Rookie, Beginner, Intermediate, Expert, in that order. (components/FieldEngine.tsx:490)
- [x] Level tabs have a smaller compact style used in landscape. (components/FieldEngine.tsx:500) [changed: the level tabs are the same small size in both layouts; landscape only tightens the spacing around them]
- [x] Shared verdict card (Box Count, Find the Open Man): a coloured result tag, an optional grey info tag, a title, level tabs, then the body text. (components/FieldEngine.tsx:523)
- [x] In landscape the shared verdict title is kept to one line and shrinks to as little as 70 percent to fit. (components/FieldEngine.tsx:529)
- [x] The Next button comes in an outline style and a filled accent style. (components/FieldEngine.tsx:548)
- [x] Football field art: green stripes, yard lines, and a blue line labelled "Line of scrimmage". (components/FieldEngine.tsx:140)
- [x] Soccer pitch art: stripes, boundary, halfway line, centre circle, and a penalty box and goal on the right side only. (components/FieldEngine.tsx:193)
- [x] Baseball diamond art: grass stripes, dirt infield, mound, foul lines, dashed base paths and four white bases. (components/FieldEngine.tsx:221)
- [x] Field colours are fixed (green turf, orange offence, blue defence) and do not change with the app theme. (components/FieldEngine.tsx:42)
- [x] Buttons, tabs and cards around the field do follow the app theme. (components/FieldEngine.tsx:634)
- [x] Tappable player dots get a larger invisible touch area so they can be hit with a thumb. (components/FieldEngine.tsx:100)
- [x] Player labels on the field are drawn with a dark outline so they stay readable on grass. (components/FieldEngine.tsx:85)

#### Shared pattern for field pieces

Applies in full to: Press or Drop, Counter or Keep, Switch the Play, Own the Count, Steal or Stay, Infield In or Back, Tag and Go, Fourth Down Call, Give or Pull, Man or Zone, Read the Coverage, Play-Action Freeze. Box Count and Find the Open Man follow it but use the shared verdict card. Onside or Off and Where's the Play follow it but have NO level tabs. Representative file: components/academy/InfieldInOrBackGame.tsx.

- [x] There is no intro or how to play screen, the piece opens straight on scenario one with a prompt card. (components/academy/InfieldInOrBackGame.tsx:54)
- [x] Scenario tabs sit at the top, tapping one jumps straight to that scenario and resets it. (components/academy/InfieldInOrBackGame.tsx:132)
- [x] A legend row of coloured dots explains who is who on the field. (components/academy/InfieldInOrBackGame.tsx:136)
- [x] The prompt card has key words in bold amber and a smaller hint line underneath. (components/academy/InfieldInOrBackGame.tsx:39)
- [x] The prompt text changes by stage: an instruction before the call, then live captions while the play runs. (components/academy/InfieldInOrBackGame.tsx:141)
- [x] A closing one line lesson is written for after the verdict, but in landscape the verdict card replaces the prompt, so it only shows in the portrait fallback. (components/academy/InfieldInOrBackGame.tsx:27)
- [x] Choice buttons all share the same accent colour so colour never hints at the answer. (components/academy/InfieldInOrBackGame.tsx:224)
- [x] Each choice button has a main label and a small sub label. (components/academy/InfieldInOrBackGame.tsx:148)
- [x] Choice buttons fade to 40 percent and stop responding while the play animates. (components/academy/InfieldInOrBackGame.tsx:147)
- [x] Choice buttons are removed once the verdict shows, the verdict takes their place. (components/academy/InfieldInOrBackGame.tsx:152)
- [x] Making the call gives a medium haptic bump. (components/academy/InfieldInOrBackGame.tsx:78)
- [x] The chosen play then animates on the field, and the verdict appears at the moment the play resolves. (components/academy/InfieldInOrBackGame.tsx:88)
- [x] The result is shown on the field where it happened: an expanding coloured ring plus an outlined shout label. (components/academy/InfieldInOrBackGame.tsx:121)
- [x] Verdict card, line 1: a coloured tag with three grades, green right, amber "Defensible", red wrong. (components/academy/InfieldInOrBackGame.tsx:162)
- [x] Verdict card, line 2: a title written for the option the user picked. (components/academy/InfieldInOrBackGame.tsx:164)
- [x] Verdict card, line 3: a body paragraph written for the option the user picked, this is the first "why" text. (components/academy/InfieldInOrBackGame.tsx:165)
- [x] Verdict card, line 4: the label "COACH'S READ". (components/academy/InfieldInOrBackGame.tsx:166)
- [x] Verdict card, line 5: the four level tabs, usable inside the piece. (components/academy/InfieldInOrBackGame.tsx:167)
- [x] Verdict card, line 6: the Coach's Read paragraph for the scenario at the selected level, this is the second "why" text. (components/academy/InfieldInOrBackGame.tsx:168)
- [x] The Coach's Read is written per scenario, not per option, so it is the same whichever option was picked. (lib/infieldInOrBack.ts:201)
- [x] Each scenario carries four Coach's Read texts: Rookie, Beginner, Intermediate, Expert. (lib/infieldInOrBack.ts:27)
- [x] The level tabs start on the user's app level. (components/academy/InfieldInOrBackGame.tsx:55)
- [x] Switching level here changes only this piece, it does not change the app level, and it goes back to the app level next time the piece opens. (components/academy/InfieldInOrBackGame.tsx:62)
- [x] The chosen level tab is kept while moving between scenarios inside the piece. (components/academy/InfieldInOrBackGame.tsx:70)
- [x] Level changes only the Coach's Read text: scenarios, field, options and verdict wording are the same at every level (exceptions are listed under each piece). (components/academy/InfieldInOrBackGame.tsx:168)
- [x] In landscape the verdict card replaces the prompt and buttons in the right column. (components/academy/InfieldInOrBackGame.tsx:184)
- [x] After the verdict a "↺ Reset" button replays the same scenario from the start. (components/academy/InfieldInOrBackGame.tsx:171)
- [x] After the verdict a filled "Next →" button sits beside Reset in a pinned footer row with a line above it. (components/academy/InfieldInOrBackGame.tsx:173)
- [x] Next moves to the following scenario and wraps from the last back to the first, there is no "all done" screen. (components/academy/InfieldInOrBackGame.tsx:72)
- [x] Field pieces award no points, no streak and no rating prompt marks, right or wrong. (components/academy/InfieldInOrBackGame.tsx:75)
- [x] There is no loading or network state, all scenarios are built into the app. (lib/infieldInOrBack.ts:189)
- [x] Changing scenario, resetting or leaving mid animation stops the animation cleanly. (components/academy/InfieldInOrBackGame.tsx:68)
- [x] A stacked portrait layout also exists in every field piece and can show for a moment before the phone rotates. (components/academy/InfieldInOrBackGame.tsx:192)
- [x] In landscape the prompt, button and legend text use slightly smaller sizes. (components/academy/InfieldInOrBackGame.tsx:217)
- [x] All wording is English only and written in the piece's own data file, nothing comes from lib/strings.ts. (lib/infieldInOrBack.ts:195)
- [x] Nothing is remembered between visits: scenario, answer and level tab all start fresh. (components/academy/InfieldInOrBackGame.tsx:53)
- [x] Buttons and field targets have no screen reader labels (Play-Action Freeze is the one exception). (components/academy/InfieldInOrBackGame.tsx:147) [changed: the buttons now have spoken labels and a button role; field targets still have none]
- [x] Normal text follows the phone's text size setting, labels drawn on the field do not. (components/academy/InfieldInOrBackGame.tsx:125)

#### Which pieces Soccer, MLB and NFL get, by level

- [x] Soccer tiles in order: Make the Call (Beginner and Intermediate only), Formations, Read the Play, Onside or Off?, Press or Drop, Counter or Keep?, Switch the Play. (lib/coachesCorner.ts:54)
- [x] MLB tiles in order: Make the Call (Beginner and Intermediate only), Where's the Play?, Stat Geek, Own the Count, Steal or Stay?, Infield In or Back?, Tag and Go. (lib/coachesCorner.ts:70)
- [x] NFL tiles in order: Make the Call (Beginner and Intermediate only), Box Count, Find the Open Man, Fourth Down Call, Coach Speak, Stat Geek, Give or Pull?, Man or Zone?, Read the Coverage, Play-Action Freeze. (lib/coachesCorner.ts:79)
- [x] Every piece except Make the Call appears at all four levels. (lib/coachesCorner.ts:62)
- [x] Coach's Corner pieces are free, nothing in this slice checks for Pro. (lib/statGeek.ts:12)

#### Make the Call, and the "Today's Call" card (soccer, MLB, NFL)

- [x] Make the Call has content for exactly three sports: MLB, soccer and NFL. (lib/makeTheCall.ts:11)
- [x] There are 12 scenarios in total, 4 per sport. (lib/makeTheCall.ts:30)
- [x] MLB: 2 Beginner scenarios (3-0 count, infield depth) and 2 Intermediate (bullpen move, steal decision). (lib/makeTheCall.ts:34)
- [x] Soccer: 2 Beginner scenarios (protect a lead, break a packed box) and 2 Intermediate (red card, playing out of a press). (lib/makeTheCall.ts:90)
- [x] NFL: 2 Beginner scenarios (4th and 1, two deep safeties) and 2 Intermediate (clock management, all out blitz). (lib/makeTheCall.ts:146)
- [x] There are no Rookie and no Expert scenarios for any sport. (lib/makeTheCall.ts:221)
- [x] The Make the Call tile is listed only when the sport has a scenario at the current level, so it is missing at Rookie and Expert. (lib/coachesCorner.ts:53)
- [x] The "Today's Call" featured card shows only when the Make the Call tile does. (screens/CoachesCornerScreen.tsx:299)
- [x] "Today's Call" card content: "FEATURED", a clipboard emoji, "Today's Call", "One scenario, make the right call", and a play arrow. (screens/CoachesCornerScreen.tsx:309)
- [x] "Today's Call" just opens Make the Call, it is not tied to the date. (screens/CoachesCornerScreen.tsx:304)
- [x] The scenario shown is picked at random from the sport's scenarios at the current level. (components/academy/MakeTheCallCard.tsx:144)
- [x] Make the Call is a portrait piece with the tab bar still showing. (screens/CoachesCornerScreen.tsx:78)
- [x] Header line: sport emoji, rank emoji, rank name and points total. (components/academy/MakeTheCallGame.tsx:124)
- [x] Streak line: "Answer correctly to heat up!" at zero, then "N in a row!" with a target, one flame at 3, two flames at 5. (components/academy/MakeTheCallGame.tsx:115)
- [x] Four level pills inside the card: Rookie, Beginner, Intermediate, Expert. (components/academy/MakeTheCallCard.tsx:219)
- [x] Tapping a level pill changes the level for the WHOLE app, with a light haptic tick. (components/academy/MakeTheCallCard.tsx:225)
- [x] Level pill labels shrink to fit on one line. (components/academy/MakeTheCallCard.tsx:227)
- [x] The question is plain text with no picture. (components/academy/MakeTheCallCard.tsx:238)
- [x] Four answer buttons, shuffled into a new order each time the question appears. (components/academy/MakeTheCallCard.tsx:53)
- [x] Tapping an answer gives a success or an error haptic. (components/academy/MakeTheCallCard.tsx:176)
- [x] The right answer turns green with a tick, a wrong pick turns red with a cross and shakes, the rest dim to half. (components/academy/MakeTheCallCard.tsx:213)
- [x] A right answer makes the card and the button give a small bounce. (components/academy/MakeTheCallCard.tsx:180)
- [x] After answering, a random cheer line (right) or kind consolation line (wrong) fades in. (components/academy/MakeTheCallCard.tsx:258)
- [x] After answering, the explanation paragraph (the "why") shows under the answers. (components/academy/MakeTheCallCard.tsx:259)
- [x] After answering, an italic "Watch for:" line shows what to look for next (all 12 scenarios have one). (components/academy/MakeTheCallCard.tsx:260)
- [x] The explanation is one fixed text per scenario, there is no label "Coach's Read" and it does not change with level. (lib/makeTheCall.ts:19)
- [x] A "Next question →" link fades the card out and in with another scenario. (components/academy/MakeTheCallCard.tsx:263)
- [x] The picker avoids showing the scenario just seen. (components/academy/MakeTheCallCard.tsx:141)
- [x] Empty state at Rookie or Expert: "No scenarios here yet, try another level." (components/academy/MakeTheCallCard.tsx:270)
- [x] Changing level or sport loads a fresh question and clears the current answer. (components/academy/MakeTheCallCard.tsx:156)
- [x] Points for a right answer by level: Rookie 5, Beginner 10, Intermediate 20, Expert 40. (components/academy/MakeTheCallGame.tsx:23)
- [x] A streak bonus equal to the current streak, capped at 10, is added on top. (components/academy/MakeTheCallGame.tsx:153)
- [x] Points are added to the shared rank total straight away on a right answer. (components/academy/MakeTheCallGame.tsx:157)
- [x] A wrong answer resets the streak to zero and takes no points away. (components/academy/MakeTheCallGame.tsx:163)
- [x] A "+N" number floats up beside the header, with a flame when a streak bonus was included. (components/academy/MakeTheCallGame.tsx:81)
- [x] The points line pulses when points land. (components/academy/MakeTheCallGame.tsx:89)
- [x] Streak milestones at 3, 5, 7 and 10 flash "Heating up!", "On fire!", "Unstoppable!", "Legendary!". (components/academy/MakeTheCallGame.tsx:57)
- [x] Crossing into a new rank shows a "RANK UP!" banner with the new rank for about two seconds. (components/academy/MakeTheCallGame.tsx:142)
- [x] The first answer after opening the piece, right or wrong, counts as today's activity for the daily streak. (components/academy/MakeTheCallGame.tsx:72)
- [x] If reminders are on, the first answer also books a 7 pm reminder notification. (components/academy/MakeTheCallGame.tsx:76)
- [x] Five right in a row marks a happy moment for the rating prompt. (components/academy/MakeTheCallGame.tsx:50)
- [x] A rank up also marks a happy moment. (lib/appState.tsx:265)
- [x] A wrong answer clears the happy moment mark. (components/academy/MakeTheCallGame.tsx:163)
- [x] There is no end screen, questions keep cycling, and the streak is lost on leaving the piece. (components/academy/MakeTheCallGame.tsx:31)

#### Formations (soccer, explorer, portrait)

- [x] Opens in portrait with a simple bar: "‹ Coach's Corner" on the left and the map emoji with "Formations" in the centre. (screens/CoachesCornerScreen.tsx:250)
- [x] 12 formation tabs that wrap onto several lines: 4-3-3, 4-2-3-1, 4-4-2, 4-1-4-1, 4-5-1, 3-5-2, 3-4-3, 5-3-2, 4-4-1-1, 5-4-1, 4-2-2-2, 3-4-1-2. (lib/canonicalFormations.ts:10)
- [x] Tapping a tab gives a light haptic tick and redraws the pitch. (components/FormationBrowser.tsx:53)
- [x] It always opens on the first formation, 4-3-3. (components/FormationBrowser.tsx:32)
- [x] The pitch is drawn tall, attacking up the screen, with stripes, both penalty boxes, halfway line and centre circle. (components/FormationDiagram.tsx:92)
- [x] 11 player dots numbered 1 to 11, each with a role tag under it such as GK, CB, LB, DM, CM, AM, ST. (components/FormationDiagram.tsx:77)
- [x] The keeper dot is purple, outfield dots are orange. (components/FormationDiagram.tsx:75)
- [x] The formation name is written large in orange at the top left of the pitch. (components/FormationDiagram.tsx:125)
- [x] A small "attacking ↑" note sits at the top right of the pitch. (components/FormationDiagram.tsx:128)
- [x] The pitch can be pinch zoomed, same behaviour as the field pieces. (components/FormationBrowser.tsx:56)
- [x] Legend under the pitch: Outfield, Keeper, and a direction note. (components/FormationBrowser.tsx:37)
- [x] Prompt card: "Pick a formation to see its shape and what it does well." (components/FormationBrowser.tsx:63) [changed: the sentence is a plain line of text, no card around it]
- [x] Coach's Read card: a grey chip with the formation name. (components/FormationBrowser.tsx:69)
- [x] Coach's Read card: the label "COACH'S READ · 4-3-3" (with the chosen formation). (components/FormationBrowser.tsx:70)
- [x] Coach's Read card: the four level tabs, usable in place. (components/FormationBrowser.tsx:71)
- [x] Coach's Read card: the explanation for that formation at that level, always visible, 48 texts in all. (components/FormationBrowser.tsx:72)
- [x] The level tabs start on the app level and change only this screen. (components/FormationBrowser.tsx:33)
- [x] No scoring, no right answer, no points. (components/FormationBrowser.tsx:28)

#### Read the Play (soccer, quiz, portrait)

- [x] Portrait piece with the same points header and streak line as Make the Call. (components/academy/FormationQuizGame.tsx:126)
- [x] The four level tabs sit at the top of the card and are always visible. (components/academy/FormationQuizCard.tsx:219)
- [x] Tapping a level tab changes the level for the WHOLE app, with a light haptic tick. (components/academy/FormationQuizCard.tsx:215)
- [x] Rookie and Beginner ask "What formation is this?" with the name on the pitch replaced by a question mark. (lib/formationQuiz.ts:65)
- [x] Intermediate and Expert ask "What's this formation's main weakness?" with the name shown on the pitch. (lib/formationQuiz.ts:85)
- [x] 12 questions per level, one for each formation, in shuffled order. (lib/formationQuiz.ts:103)
- [x] Name questions prefer wrong answers with the same number of defenders, so counting the back line is not enough. (lib/formationQuiz.ts:61)
- [x] Weakness answers are short phrases of similar length, one per formation. (lib/formationQuiz.ts:35)
- [x] The formation is drawn on the same tall pitch as Formations, and can be pinch zoomed. (components/academy/FormationQuizCard.tsx:227)
- [x] The same legend as Formations sits under the pitch. (components/academy/FormationQuizCard.tsx:231)
- [x] The question sits in a prompt card above the answers. (components/academy/FormationQuizCard.tsx:241)
- [x] Four accent coloured answer buttons, shuffled. (components/academy/FormationQuizCard.tsx:108)
- [x] Success or error haptic on answering. (components/academy/FormationQuizCard.tsx:174)
- [x] Right answer turns green with a tick, a wrong pick turns red with a cross and shakes, the rest dim to 45 percent. (components/academy/FormationQuizCard.tsx:211)
- [x] Reveal card: a "Correct" or "Not quite" tag. (components/academy/FormationQuizCard.tsx:264)
- [x] Reveal card: a random cheer or consolation line as the title. (components/academy/FormationQuizCard.tsx:266)
- [x] Reveal card: the label "COACH'S READ". (components/academy/FormationQuizCard.tsx:267)
- [x] Reveal card: the formation's explanation at the current level, the same text bank as Formations. (lib/formationQuiz.ts:68)
- [x] A filled "Next question →" button under the reveal. (components/academy/FormationQuizCard.tsx:271)
- [x] Changing level mid question throws the question away and starts a new one at the new level. (components/academy/FormationQuizCard.tsx:153)
- [x] Scoring is identical to Make the Call: 5, 10, 20 or 40 by level plus a streak bonus up to 10. (components/academy/FormationQuizGame.tsx:22)
- [x] Same extras as Make the Call: "+N" float, milestone flashes, rank up banner, daily streak on first answer, reminder, happy moment at five in a row. (components/academy/FormationQuizGame.tsx:52)
- [x] No end screen, questions keep cycling without repeating until the rest have been seen. (components/academy/FormationQuizCard.tsx:139)

#### Onside or Off? (soccer)

- [x] Six scenario tabs named "VAR Review 1" to "VAR Review 6". (lib/onsideOrOff.ts:64)
- [x] Correct answers in order: onside, offside, onside (dead level), onside (looked off), onside (keeper off his line), offside (looked on). (lib/onsideOrOff.ts:94)
- [x] Start state: a "▶ Play it live" button and the prompt "Tap Play to watch the move at full speed, then make your call." (components/academy/OnsideOrOffGame.tsx:180)
- [x] The call buttons only appear after one full live watch has finished. (components/academy/OnsideOrOffGame.tsx:81)
- [x] Call buttons: "Onside ✓" in teal and "Offside 🚩" in orange, plus a "↻ Replay" button. (components/academy/OnsideOrOffGame.tsx:185)
- [x] The prompt changes to "Your call, onside or offside?" and offers a replay. (components/academy/OnsideOrOffGame.tsx:166)
- [x] A scrubber row sits under the pitch: step back, play or pause, step forward, a slider, and a speed button. (components/academy/OnsideOrOffGame.tsx:139)
- [x] The speed button cycles 0.5x, 1x, 2x. (components/academy/OnsideOrOffGame.tsx:144)
- [x] The scrubber is faded and locked until the call is made, so the user must judge it live first. (components/academy/OnsideOrOffGame.tsx:138)
- [x] Making the call gives a medium haptic and jumps the picture to the exact frame the pass is struck. (components/academy/OnsideOrOffGame.tsx:100)
- [x] After the call a yellow offside line labelled "2nd-last defender" and a dashed orange line at the runner are drawn, and they move as the user scrubs. (components/academy/OnsideOrOffGame.tsx:129)
- [x] A yellow ring flashes on the ball at the strike frame. (components/academy/OnsideOrOffGame.tsx:124)
- [x] A state line under the scrubber reads "Before the pass", "Ball played, this is the frame that counts" or "After the pass (ball travelling)". (components/academy/OnsideOrOffGame.tsx:36)
- [x] Verdict card: "Correct" or "Not quite" tag, the title "Offside 🚩" or "Onside ✓", then one explanation paragraph. (components/academy/OnsideOrOffGame.tsx:171) [changed: the offside title reads "Offside" with no flag]
- [x] There are NO level tabs and no "Coach's Read" label here: one explanation per scenario, the same at every level. (components/academy/OnsideOrOffGame.tsx:173)
- [x] After the call: "↺ Reset", "↻ Replay" and a filled "Next →" pinned in a footer row. (components/academy/OnsideOrOffGame.tsx:211)
- [x] Legend: Attackers, Defenders, Keeper, Offside line. (components/academy/OnsideOrOffGame.tsx:157)
- [x] The keeper dot is purple and labelled GK. (components/academy/OnsideOrOffGame.tsx:113)
- [x] The right answer is worked out from the player positions at the pass, not typed in by hand. (lib/onsideOrOff.ts:49)

#### Press or Drop (soccer)

- [x] Three scenario tabs: "Touchline trap", "The back pass", "The bait, hold". (lib/pressTrigger.ts:43)
- [x] Full 11 against 11, every dot labelled with its role (GK, CB, RB, LB, 6, 8, 10, W, ST). (lib/pressTrigger.ts:34)
- [x] Three buttons before the verdict: "▶ Play", "PRESS!" and "↺ Reset". (components/academy/PressTriggerGame.tsx:349)
- [x] Play is the highlighted button until tapped, then PRESS! takes the highlight. (components/academy/PressTriggerGame.tsx:352)
- [x] The build up runs for about six seconds and PRESS! can be tapped at any moment in it. (components/academy/PressTriggerGame.tsx:108)
- [x] The tap is graded by timing: too early, cut the pass in flight (good), trap the receiver (good), or too late. (lib/pressTrigger.ts:217)
- [x] Not pressing at all is the right answer in the bait scenario and counts as too late in the others. (components/academy/PressTriggerGame.tsx:111)
- [x] The bait scenario shows two yellow notes on the pitch about the free six and the spare men on the far side. (components/academy/PressTriggerGame.tsx:274)
- [x] After the tap the play resolves with a shout label: "PASS CUT OUT", "TURNOVER", "DOWN THE LINE", "one touch!" then "PLAYED THROUGH". (components/academy/PressTriggerGame.tsx:235)
- [x] Good outcomes show green rings with sparks, bad ones a red ring and a red cross. (components/academy/PressTriggerGame.tsx:285)
- [x] A timeline bar under the pitch has a marker that moves with the play. (components/academy/PressTriggerGame.tsx:316)
- [x] After the verdict the bar shows coloured bands: amber too early, light green cut the pass, deep green trap, red too late, or all grey when no trigger existed. (lib/pressTrigger.ts:246)
- [x] After the verdict a slider unlocks so the user can drag back through the build up. (components/academy/PressTriggerGame.tsx:320)
- [x] The first drag clears the result effects from the pitch. (components/academy/PressTriggerGame.tsx:245)
- [x] A state line under the bar changes with stage and, while dragging, describes that moment (the green band lines are highlighted teal). (lib/pressTrigger.ts:228)
- [x] A note at the right reads "greens = the trigger (light = cut the pass)" or "no trigger existed". (components/academy/PressTriggerGame.tsx:326)
- [x] Verdict tag reads "Right moment" or "Not this time", followed by a title and body for that outcome. (components/academy/PressTriggerGame.tsx:362)
- [x] Then "COACH'S READ", the level tabs and the level text. (components/academy/PressTriggerGame.tsx:367)
- [x] After the verdict the prompt says to drag the slider back to the green band (portrait layout only, landscape hides the prompt). (components/academy/PressTriggerGame.tsx:336)
- [x] Legend: Them (building out), Keepers, Your press. (components/academy/PressTriggerGame.tsx:340)

#### Counter or Keep? (soccer)

- [x] Three scenario tabs: "Won at midfield", "Won deep, one striker up", "Won it back HIGH". (lib/counterOrKeep.ts:40)
- [x] Correct answers in order: counter, keep, counter. (lib/counterOrKeep.ts:83)
- [x] The scene is live the moment it opens, there is no Play button. (components/academy/CounterOrKeepGame.tsx:106)
- [x] A window bar under the pitch drains in real time (6 seconds, no window, 5 seconds). (lib/counterOrKeep.ts:188)
- [x] The bar is teal, turns amber under 40 percent, and fills solid red once the window has gone. (lib/counterOrKeep.ts:190)
- [x] State line: "The window is open, and closing", "The window is GONE, they're set" or "No window, nothing to cash in". (components/academy/CounterOrKeepGame.tsx:302)
- [x] Three choice buttons: "Counter, go NOW", "Keep it", "Clear it long", each with a sub label. (components/academy/CounterOrKeepGame.tsx:343)
- [x] Choosing Counter after the window has closed gives its own "too late" verdict. (components/academy/CounterOrKeepGame.tsx:151)
- [x] The player who won the ball has an amber ring. (components/academy/CounterOrKeepGame.tsx:260)
- [x] Scenario two labels the calm team mate "free man". (components/academy/CounterOrKeepGame.tsx:265)
- [x] Shout labels on resolve include "CHANCE CREATED", "SWALLOWED, 1 v 3", "POSSESSION KEPT", "WINDOW CLOSED", "POSSESSION DONATED", "CUT OUT, TOO LATE". (components/academy/CounterOrKeepGame.tsx:193)
- [x] A wrong choice also shows a teal dashed ring with a short note where the right play was, such as "the break was on". (components/academy/CounterOrKeepGame.tsx:268)
- [x] The prompt changes if the user waits too long: "Too slow, the picture closed." (components/academy/CounterOrKeepGame.tsx:326)
- [x] Verdict tag reads "Right call", "Defensible" or "Wrong call", then title, body, "COACH'S READ", level tabs, level text. (components/academy/CounterOrKeepGame.tsx:351)
- [x] There is no Reset button before the verdict, only the scenario tabs restart the clock. (components/academy/CounterOrKeepGame.tsx:362)
- [x] Legend: Your team (attacking right), Them (caught in transition), Keepers. (components/academy/CounterOrKeepGame.tsx:330)

#### Switch the Play (soccer)

- [x] Three scenario tabs: "They all slid over", "Fullback stepped up", "Block set, be patient". (lib/switchThePlay.ts:48)
- [x] Correct answers in order: switch, line, pivot. (lib/switchThePlay.ts:81)
- [x] Before the verdict: a "▶ Play the build-up" button and a "↺ Reset" button. (components/academy/SwitchThePlayGame.tsx:348)
- [x] The build up film runs about 3.75 seconds, with a dashed line appearing for each pass, then freezes. (lib/switchThePlay.ts:38)
- [x] Three choice buttons are visible but greyed until the film freezes: "Down the LINE", "PIVOT, recycle", "SWITCH, long diagonal". (components/academy/SwitchThePlayGame.tsx:356)
- [x] The winger on the ball has an amber ring. (components/academy/SwitchThePlayGame.tsx:282)
- [x] Shout labels on resolve include "1 v 1, ROOM TO RUN", "IN BEHIND, the channel", "DOUBLED, dead end", "MOVED THEM, again", "RE-BALANCED, the moment is gone". (components/academy/SwitchThePlayGame.tsx:197)
- [x] A wrong choice also shows a teal dashed ring and note where the right ball was. (components/academy/SwitchThePlayGame.tsx:180)
- [x] The prompt card carries a hint line, "Where ISN'T the defense?", until the verdict. (components/academy/SwitchThePlayGame.tsx:332)
- [x] Verdict tag reads "Right ball", "Defensible" or "Wrong ball", then title, body, "COACH'S READ", level tabs, level text. (components/academy/SwitchThePlayGame.tsx:372)
- [x] In landscape the legend sits in a strip under the pitch, not in the right column. (components/academy/SwitchThePlayGame.tsx:397)

#### Where's the Play? (MLB)

- [x] Five scenario tabs: "Runner on 1st", "Runner on 3rd", "Bases loaded", "Runner on 2nd", "1st & 2nd". (lib/wheresThePlay.ts:80)
- [x] Correct throws in order: second, first, home, first, third. (lib/wheresThePlay.ts:92)
- [x] Start state: the situation in the prompt card ending "Press play.", a hint line, and a "▶ Play" button. (components/academy/WheresThePlayGame.tsx:263)
- [x] The play runs by itself: the pitch, a ground ball to a fielder, runners starting to move, then a freeze. (components/academy/WheresThePlayGame.tsx:148)
- [x] At the freeze the fielder with the ball gets an amber ring and all four bases get amber tap rings. (components/academy/WheresThePlayGame.tsx:247)
- [x] The prompt then reads "Frozen. The shortstop has the ball. Tap the base to throw to." with the hint "Where's the force?" (components/academy/WheresThePlayGame.tsx:149)
- [x] The user answers by tapping a base on the field, there are no answer buttons. (components/academy/WheresThePlayGame.tsx:246)
- [x] Tapping a base gives a medium haptic, then the throw flies while the runners keep running. (components/academy/WheresThePlayGame.tsx:157)
- [x] Scenario one shows the double play relay from second to first when second is chosen. (components/academy/WheresThePlayGame.tsx:195)
- [x] The chosen base keeps a ring coloured by the grade: teal best, amber an out, red no play. (components/academy/WheresThePlayGame.tsx:236)
- [x] Verdict card: a small "THREW TO SECOND" style line, a tag ("Best play", "Got an out" or "No play"), a title and a body. (components/academy/WheresThePlayGame.tsx:268)
- [x] Every one of the four bases has its own verdict text in every scenario, 20 in all. (lib/wheresThePlay.ts:84)
- [x] There are NO level tabs and no "Coach's Read" label here: the same text at every level. (components/academy/WheresThePlayGame.tsx:271)
- [x] Reset and Next appear only after the verdict. (components/academy/WheresThePlayGame.tsx:281)
- [x] Legend: Fielders, Runners, Ball. Fielders are labelled by position, runners "R", the batter "B". (components/academy/WheresThePlayGame.tsx:258)

#### Own the Count (MLB)

- [x] Three scenario tabs: "0-2: you're ahead", "3-1: he's sitting dead-red", "3-0: steal one". (lib/countLeverage.ts:75)
- [x] It does not use the diamond: it draws a catcher's eye view with a batter picture, a distant pitcher picture and a strike zone grid. (components/academy/CountLeverageGame.tsx:63)
- [x] The strike zone has small "letters" and "knees" markers beside it. (components/academy/CountLeverageGame.tsx:73)
- [x] Three situation chips sit above the prompt, for example count, runners and outs, and the hitter's mood. (components/academy/CountLeverageGame.tsx:181)
- [x] Four dashed orange target rings are tapped directly on the picture: middle, low and away corner, chase pitch off the plate, above the letters. (lib/countLeverage.ts:44)
- [x] There are no answer buttons, a hint under the picture reads "Tap a target ring to throw there". (components/academy/CountLeverageGame.tsx:209)
- [x] Prompt: "Catcher's looking in. Where do you want the target? Tap a ring." with the hint "Who NEEDS a strike here, you or him?" (components/academy/CountLeverageGame.tsx:30)
- [x] The ball flies from the pitcher and grows as it arrives, the other rings dim. (components/academy/CountLeverageGame.tsx:155)
- [x] A result label appears at the target: "SWING AND A MISS, K", "STRIKE, TAKEN", "BARRELED" (the ball then flies away), "BALL FOUR" or "TAKEN, FREE STRIKE". (lib/countLeverage.ts:65)
- [x] Verdict tag reads "Right pitch", "Defensible" or "Wrong pitch", then title, body, "COACH'S READ", level tabs, level text. (components/academy/CountLeverageGame.tsx:193)
- [x] The first scenario has two right answers (chase pitch and above the letters). (lib/countLeverage.ts:79)
- [x] The situation chips stay visible above the verdict. (components/academy/CountLeverageGame.tsx:222)

#### Steal or Stay? (MLB)

- [x] Three scenario tabs: "Slow leg kick", "Slide step + cannon", "The lefty is staring at you". (lib/stealOrStay.ts:128)
- [x] Correct answers in order: send him, hold him, hold him. (lib/stealOrStay.ts:145)
- [x] Three situation chips describe the pitcher, the catcher's arm and the count. (lib/stealOrStay.ts:129)
- [x] Two buttons: "SEND HIM" and "HOLD HIM". (components/academy/StealOrStayGame.tsx:129)
- [x] Sending him plays the race to second with the shortstop covering, ending "SAFE!" or "OUT, tag beats him". (lib/stealOrStay.ts:119)
- [x] Against the lefty, sending him ends in "PICKED OFF" at first. (lib/stealOrStay.ts:102)
- [x] Holding him just shows the pitch coming in with an amber ring at the plate. (lib/stealOrStay.ts:83)
- [x] Live captions replace the prompt during the play, such as "He's going!" (lib/stealOrStay.ts:120)
- [x] Verdict tag reads "Right call", "Defensible" or "Wrong call", then title, body, "COACH'S READ", level tabs, level text. (components/academy/StealOrStayGame.tsx:139)
- [x] Legend: Defense, Runner, Ball. (components/academy/StealOrStayGame.tsx:111)

#### Infield In or Back? (MLB)

- [x] Three scenario tabs: "9th, tie, winning run on 3rd", "2nd inning, down one", "8th, up 3, first and third". (lib/infieldInOrBack.ts:191)
- [x] Correct answers in order: infield in, back, back. (lib/infieldInOrBack.ts:209)
- [x] Three situation chips give inning and score, runners and outs, and the hitter or pitcher type. (lib/infieldInOrBack.ts:192)
- [x] Three buttons: "Infield IN", "Halfway", "Back, DP depth", each with a sub label. (components/academy/InfieldInOrBackGame.tsx:154)
- [x] The infielders first walk to the chosen depth, then the pitch, the contact and the outcome play out. (lib/infieldInOrBack.ts:101)
- [x] Shout labels include "OUT AT THE PLATE", "BANG-BANG, could go either way", "RUN SCORES, INNING ALIVE", "6-4-3, INNING OVER", "WINNING RUN SCORES, GAME OVER". (lib/infieldInOrBack.ts:149)
- [x] Verdict tag reads "Right depth", "Defensible" or "Wrong depth". (components/academy/InfieldInOrBackGame.tsx:162)
- [x] Legend: Your defense, Their runners, Ball. (components/academy/InfieldInOrBackGame.tsx:136)

#### Tag and Go (MLB)

- [x] Three scenario tabs: "Deep fly, left field", "Shallow fly, center", "Medium fly, right field". (lib/tagUp.ts:134)
- [x] Three situation chips give the fly ball, the fielder's arm, and outs and score. (lib/tagUp.ts:135)
- [x] Three buttons before the verdict: "▶ Play", "GO!" and "↺ Reset". (components/academy/TagUpGame.tsx:227)
- [x] The fly ball takes about two seconds to reach the glove, GO! can be tapped at any time before or after. (lib/tagUp.ts:47)
- [x] The tap is graded: before the catch is too early, inside the green window is right, after it is too late. (lib/tagUp.ts:61)
- [x] Never tapping is the right answer on the shallow fly and counts as too late on the other two. (components/academy/TagUpGame.tsx:96)
- [x] A white ring flashes at the glove on the first touch, the "starting gun". (components/academy/TagUpGame.tsx:163)
- [x] Shout labels: "DOUBLED OFF, APPEAL", "SAFE, RUN SCORES", "OUT AT THE PLATE". (lib/tagUp.ts:108)
- [x] A timeline bar under the field has a marker that moves with the flight. (components/academy/TagUpGame.tsx:194)
- [x] After the verdict the bar shows amber, green and red bands plus a white tick at the catch, and a note "green = your window" or "no window, hold was right". (components/academy/TagUpGame.tsx:198)
- [x] Verdict tag reads "Right read" or "Not this time", then title, body, "COACH'S READ", level tabs, level text. (components/academy/TagUpGame.tsx:236)

#### Box Count (NFL)

- [x] Four scenario tabs: "Light Box", "Even", "Loaded", "Stacked · blitz". (lib/boxCount.ts:53)
- [x] Correct answers in order: run, pass, pass, pass. (lib/boxCount.ts:86)
- [x] The picture is still, there is no animation. Defenders are labelled DE, DT, LB, CB, NB, FS, SS, and QB, RB, TE are labelled. (components/academy/BoxCountGame.tsx:80)
- [x] Optional aid: tapping a defender marks it with an amber ring, tapping again removes it, with a light haptic tick. It is never graded. (components/academy/BoxCountGame.tsx:54)
- [x] A hint under the field invites the user to tap defenders, and disappears after the first tap. (components/academy/BoxCountGame.tsx:149)
- [x] A count pill at the top right reads "You've marked N · blockers: 6", then after the call "In the box: N · blockers: 6". (components/academy/BoxCountGame.tsx:90)
- [x] Two buttons with different colours: "Call Run" in teal and "Call Pass" in the accent colour. (components/academy/BoxCountGame.tsx:190)
- [x] The "↺ Reset" button is visible the whole time, including before the call. (components/academy/BoxCountGame.tsx:156)
- [x] On the call: a medium haptic, an amber box area appears on the field, defenders truly in the box get green rings and the rest dim. (components/academy/BoxCountGame.tsx:85)
- [x] Verdict tag reads "Good read" or "Rethink it". (components/academy/BoxCountGame.tsx:122)
- [x] The verdict title carries the count, for example "6 in the box, 6 blockers → run it". (lib/boxCount.ts:62)
- [x] The verdict body changes with BOTH the level tab and the call the user made: 8 texts per scenario, 32 in all. (components/academy/BoxCountGame.tsx:129)
- [x] This piece has level tabs but no "COACH'S READ" label, and no separate verdict body above the tabs. (components/academy/BoxCountGame.tsx:127)
- [x] Reset and "Next scenario →" sit in the scrolling column, not in a pinned footer. (components/academy/BoxCountGame.tsx:156)
- [x] There is no legend in this piece. (components/academy/BoxCountGame.tsx:151)

#### Find the Open Man (NFL)

- [x] Three scenario tabs: "Slant-Flat vs Cover 2", "Curl-Go vs Cover 3", "Mesh vs Man". (lib/findTheOpenMan.ts:42)
- [x] Start state: a "Snap the ball" button and a prompt offering a challenge. (components/academy/FindTheOpenMan.tsx:253)
- [x] Challenge mode: tapping a receiver before the snap marks it with an amber ring and the ball is thrown there automatically after the snap. (components/academy/FindTheOpenMan.tsx:120)
- [x] Normal mode: after the snap the play develops for two seconds, route lines appear, then it freezes with amber rings and "Now tap the open man." (components/academy/FindTheOpenMan.tsx:111)
- [x] Receivers are labelled with their route name above the dot, defenders with CB, LB or S below. (components/academy/FindTheOpenMan.tsx:201)
- [x] The throw gives a medium haptic, a brown football arcs to the target and a ring closes around the catch point. (components/academy/FindTheOpenMan.tsx:130)
- [x] A completion shows green rings and sparks, an incompletion a red flash and the ball dropping to the turf. (components/academy/FindTheOpenMan.tsx:222)
- [x] A wrong pick also flashes a teal dashed ring where the open receiver was. (components/academy/FindTheOpenMan.tsx:170)
- [x] Verdict tag reads "Completion" or "Incomplete", with a grey tag "Pre-snap call" or "Read after snap". (components/academy/FindTheOpenMan.tsx:261)
- [x] Verdict title names the route and whether it was open or covered. (components/academy/FindTheOpenMan.tsx:263)
- [x] Verdict body is the chosen receiver's explanation at the selected level, and on a wrong pick it adds "The open man was" plus that receiver's explanation. (components/academy/FindTheOpenMan.tsx:256)
- [x] Every receiver in every play has four level texts, 36 in all. No "COACH'S READ" label here. (lib/findTheOpenMan.ts:48)
- [x] Level changes the field too: at Intermediate and Expert, after the answer, a light blue arrow shows which way the nearest defender moved and the word "open" marks the spot. (components/academy/FindTheOpenMan.tsx:79)
- [x] After the verdict the left button is labelled "↺ Restart" here, not Reset. (components/academy/FindTheOpenMan.tsx:268)
- [x] The legend (Receivers, Defenders, Ball) sits in a strip under the field. (components/academy/FindTheOpenMan.tsx:281)

#### Fourth Down Call (NFL)

- [x] Four scenario tabs: "Short at midfield", "Long and backed up", "Down 4, clock shrinking", "Goal to go, down 7". (lib/fourthDownCall.ts:62)
- [x] Correct answers in order: go, punt, go, go. (lib/fourthDownCall.ts:89)
- [x] A stadium style scoreboard sits above the field with four cells: DOWN & DISTANCE, BALL ON, SCORE (YOU and THEM), CLOCK. (components/academy/FourthDownCallGame.tsx:201)
- [x] The clock cell can carry an extra note, such as "2 TIMEOUTS" in the last scenario. (lib/fourthDownCall.ts:138)
- [x] The field shows the full 100 yards with both end zones, a goal post, a blue line of scrimmage and an amber "line to gain" (or "goal line"). (components/academy/FourthDownCallGame.tsx:259)
- [x] Three buttons: "Go for it", "Field goal", "Punt", each with a sub label. They disappear the moment one is tapped. (components/academy/FourthDownCallGame.tsx:317)
- [x] The ball is a laced brown football: it surges flat on a go, and tumbles end over end on a kick or punt. (components/academy/FourthDownCallGame.tsx:158)
- [x] An outcome label appears on the field, such as "FIRST DOWN, the nose is past", "STOPPED, the nose is short", "GOOD, +3", "downed, their ball here". (components/academy/FourthDownCallGame.tsx:144)
- [x] The whole scoreboard then flickers and flips to one message: "TOUCHDOWN!", "1ST DOWN!", "TURNOVER ON DOWNS", "FG IS GOOD", "NO GOOD" or "PUNT DOWNED". (components/academy/FourthDownCallGame.tsx:230)
- [x] When points are scored the board adds a "SCORE NOW" line with the new score. (components/academy/FourthDownCallGame.tsx:234)
- [x] Verdict tag reads "Coach's call", "Defensible" or "Wrong call". (components/academy/FourthDownCallGame.tsx:326)
- [x] In landscape the verdict title is kept to one line and shrinks to fit. (components/academy/FourthDownCallGame.tsx:329)
- [x] Then body, "COACH'S READ", level tabs, level text. (components/academy/FourthDownCallGame.tsx:333)
- [x] A footnote explains the two lines and that "the ball's NOSE decides it" (shown before the call in landscape). (components/academy/FourthDownCallGame.tsx:337)
- [x] The scoreboard uses a typewriter style font, different on iPhone and Android. (components/academy/FourthDownCallGame.tsx:28)

#### Give or Pull? (NFL)

- [x] Three scenario tabs: "Backer crashes", "Backer sits on the slant", "Disciplined, count the box". (lib/rpoGiveOrPull.ts:43)
- [x] Correct answers in order: pull, give, give. (lib/rpoGiveOrPull.ts:73)
- [x] The play starts by itself on opening and on every scenario change, runs 1.5 seconds, then freezes at the hand off point. There is no Play button. (components/academy/RpoGiveOrPullGame.tsx:137)
- [x] During the freeze a "↺ watch the mesh again" button sits on the field at the top left. (components/academy/RpoGiveOrPullGame.tsx:310)
- [x] One defender is ringed in dashed amber and labelled "LB · the read" the whole time, the ring turns teal or red after the verdict. (components/academy/RpoGiveOrPullGame.tsx:256)
- [x] At the freeze a teal ring marks "the mesh" and dashed lines show the run lane and the slant route. (components/academy/RpoGiveOrPullGame.tsx:268)
- [x] Scenario three adds a dashed "count the box" outline that fills amber on reveal with "light box · 5 blockers, 3 down". (components/academy/RpoGiveOrPullGame.tsx:230)
- [x] A small scoreboard strip at the top right of the field reads "MESH / READ HIM", then "YOUR CALL / GIVE / PULL", then "RESULT" with STUFFED, CAUGHT, RUN +5, JUMPED or BATTED. (components/academy/RpoGiveOrPullGame.tsx:292)
- [x] Two buttons appear only at the freeze: "Give it" and "Pull it", each with a sub label. (components/academy/RpoGiveOrPullGame.tsx:344)
- [x] Verdict has two tags: "Good read" or "Rethink it", plus a grey "You gave it" or "You pulled it". There is no "Defensible" grade. (components/academy/RpoGiveOrPullGame.tsx:361)
- [x] Then title, body, "COACH'S READ", level tabs, level text. (components/academy/RpoGiveOrPullGame.tsx:368)
- [x] In landscape the footer row is always there: Reset plus the line "Same play, three answers." until the verdict swaps that for Next. (components/academy/RpoGiveOrPullGame.tsx:380)
- [x] The legend has an extra ring entry, "the read defender", and sits under the field. (components/academy/RpoGiveOrPullGame.tsx:353)

#### Man or Zone? (NFL)

- [x] Three scenario tabs: "He gets chased", "They just bump over", "The half-truth". (lib/motionManOrZone.ts:63)
- [x] Correct answers in order: man, zone, zone. (lib/motionManOrZone.ts:86)
- [x] Step one: a "Send him in motion" button, with a light haptic tick. (components/academy/MotionManOrZoneGame.tsx:265)
- [x] The amber ringed "motion" player runs behind the backfield for 2.6 seconds, leaving a dashed amber trail, while defenders react. (components/academy/MotionManOrZoneGame.tsx:175)
- [x] Step two: two buttons, "Man" (they guard people) and "Zone" (they guard grass). (components/academy/MotionManOrZoneGame.tsx:275)
- [x] While deciding, a "↺ run the motion again" button sits on the field at the top right. (components/academy/MotionManOrZoneGame.tsx:239)
- [x] After the call the snap plays for about a second as proof: man shows teal dashed "locked on" lines, zone shows teal circles labelled "landmarks, not names". (components/academy/MotionManOrZoneGame.tsx:183)
- [x] Verdict has two tags: "Called it" or "Missed it", plus a grey "You said man" or "You said zone". (components/academy/MotionManOrZoneGame.tsx:292)
- [x] Each scenario has one "right" and one "wrong" verdict text, then "COACH'S READ", level tabs, level text. (components/academy/MotionManOrZoneGame.tsx:299)
- [x] In landscape the footer row always shows Reset, with "Three looks, one question." until the verdict. (components/academy/MotionManOrZoneGame.tsx:311)
- [x] The legend has an extra ring entry, "the man in motion". (components/academy/MotionManOrZoneGame.tsx:284)

#### Read the Coverage (NFL)

- [x] Four scenario tabs named only "Shell 1" to "Shell 4", the coverage name is held back as the payoff. (components/academy/ReadTheCoverageGame.tsx:154)
- [x] The four shells are Cover 2, Cover 3, Cover 1 (man) and Cover 4 (quarters), with answers open, closed, closed, open. (lib/readTheCoverage.ts:34)
- [x] The picture is still, there is no animation. (components/academy/ReadTheCoverageGame.tsx:139)
- [x] Optional aid: the deep safeties have dashed rings and can be tapped to count them, turning amber, with a light haptic tick. Never graded. (components/academy/ReadTheCoverageGame.tsx:136)
- [x] A hint under the field invites tapping the safeties and disappears after the first tap. (components/academy/ReadTheCoverageGame.tsx:149)
- [x] A count pill at the top right reads "You've marked N", then after the call the true number and the coverage name. (components/academy/ReadTheCoverageGame.tsx:143)
- [x] Two buttons: "Middle OPEN" and "Middle CLOSED", each with a sub label. (components/academy/ReadTheCoverageGame.tsx:173)
- [x] On the call the middle of the field is shaded teal for open or red for closed, with a label, and the safeties are ringed in the same colour. (components/academy/ReadTheCoverageGame.tsx:94)
- [x] On the call, corners standing close to the line get a dashed amber "press" marker. (components/academy/ReadTheCoverageGame.tsx:122)
- [x] Verdict has two tags: "Good read" or "Rethink it", plus a grey tag with the coverage name. (components/academy/ReadTheCoverageGame.tsx:188)
- [x] Here level changes the verdict TITLE as well as the body. (components/academy/ReadTheCoverageGame.tsx:191)
- [x] Rookie gets a simplified title and one of two short bodies, Beginner and Intermediate share the full text, Expert adds an extra note after a diamond mark. (lib/readTheCoverage.ts:157)
- [x] The explanation is the same whether the user was right or wrong, there is no separate verdict body. (components/academy/ReadTheCoverageGame.tsx:194)
- [x] In landscape the footer row always shows Reset, with "Four shells. One question." until the verdict. (components/academy/ReadTheCoverageGame.tsx:206)

#### Play-Action Freeze (NFL)

- [x] One scenario only, so there are no scenario tabs. In landscape the top line shows the situation instead. (components/academy/PlayActionFreezeGame.tsx:440)
- [x] The situation reads "1st and 10 at your own 35. Early in the game." (lib/playActionFreeze.ts:34)
- [x] Step one: a "Snap the ball" button, with a light haptic tick. (components/academy/PlayActionFreezeGame.tsx:378)
- [x] The run fake plays for 2.2 seconds with a "run fake" label, then freezes as the quarterback turns back. (components/academy/PlayActionFreezeGame.tsx:299)
- [x] Yellow dashed circles show where the two inside linebackers started, and yellow arrows show their step forward. (components/academy/PlayActionFreezeGame.tsx:266)
- [x] Level effect: at Rookie and Beginner an extra label "fake pulls them forward" is drawn on the field. (components/academy/PlayActionFreezeGame.tsx:269)
- [x] Step two can be answered two ways: tap a ringed receiver on the field, or tap one of three buttons. (components/academy/PlayActionFreezeGame.tsx:372)
- [x] The three buttons: "Dig, behind the linebackers", "Shallow cross to the tight end", "Go route down the sideline", each with a sub label. (lib/playActionFreeze.ts:66)
- [x] During the freeze a "↺ Replay snap" button sits on the field at the top left. (components/academy/PlayActionFreezeGame.tsx:353)
- [x] The ball flies at one steady speed, so longer throws take longer. (components/academy/PlayActionFreezeGame.tsx:191)
- [x] A wrong pick shows the ball dropping, the defender who broke it up ringed red, and a teal "open here" ring on the right window. (components/academy/PlayActionFreezeGame.tsx:316)
- [x] A result word "COMPLETE" or "BROKEN UP" is written on the field. (components/academy/PlayActionFreezeGame.tsx:338)
- [x] Level effect: at Intermediate and Expert, after the answer, a teal "window closing" circle and an arrow for the safety are drawn. (components/academy/PlayActionFreezeGame.tsx:276)
- [x] Verdict has two tags: "Right read" or "Rethink it", plus a grey "Complete" or "Broken up". (components/academy/PlayActionFreezeGame.tsx:406)
- [x] Verdict title and body are written per option, and a wrong pick adds "The open window was the dig, behind the linebackers." (components/academy/PlayActionFreezeGame.tsx:401)
- [x] Then "COACH'S READ", level tabs and one of four level texts. (components/academy/PlayActionFreezeGame.tsx:413)
- [x] After the verdict the buttons are "↺ Replay" and "Try another level →", which moves the level tab on by one and restarts the play. (components/academy/PlayActionFreezeGame.tsx:427)
- [x] Screen reader support: Snap, Replay and the three choices have spoken labels and a button role. (components/academy/PlayActionFreezeGame.tsx:385)
- [x] Screen reader support: the verdict is read out when it appears. (components/academy/PlayActionFreezeGame.tsx:419)
- [x] Reduce Motion support: with that phone setting on, the throw animation is skipped and the end picture and verdict show at once. (components/academy/PlayActionFreezeGame.tsx:212)

#### Coach Speak (NFL, explorer, portrait)

- [x] Opens in portrait with the simple "‹ Coach's Corner" bar and the speaking head emoji with "Coach Speak". (screens/CoachesCornerScreen.tsx:137)
- [x] A search box with a magnifier and the hint "Search a term you heard…". (components/CoachSpeakBrowser.tsx:45)
- [x] The search box has no autocorrect and shows a clear button while typing (iPhone). (components/CoachSpeakBrowser.tsx:50)
- [x] Six category tabs: Personnel, Defense, Run game, Pass game, Situational, Sideline slang. Opens on Personnel. (lib/coachSpeak.ts:46)
- [x] Tapping a category gives a light haptic tick. (components/CoachSpeakBrowser.tsx:62)
- [x] A one line description of the chosen category sits under the tabs. (components/CoachSpeakBrowser.tsx:66)
- [x] 34 terms in all: Personnel 5, Defense 10, Run game 4, Pass game 5, Situational 4, Sideline slang 6. (lib/coachSpeak.ts:58)
- [x] Term card: the term in bold, and a grey nickname chip when it has one. (components/CoachSpeakBrowser.tsx:96)
- [x] Term card: position count chips (such as 1 RB, 1 TE, 3 WR) on personnel and defensive package terms. (components/CoachSpeakBrowser.tsx:102)
- [x] Term card: a "WHAT IT MEANS" paragraph. (components/CoachSpeakBrowser.tsx:111)
- [x] Term card: a "WHY IT MATTERS" paragraph. (components/CoachSpeakBrowser.tsx:114)
- [x] Term card: a "YOU'LL HEAR" quote in italics with an orange bar down its left side. (components/CoachSpeakBrowser.tsx:118)
- [x] All cards are fully open, there is nothing to tap to expand. (components/CoachSpeakBrowser.tsx:80)
- [x] Typing searches every category at once and hides the category tabs. (components/CoachSpeakBrowser.tsx:56)
- [x] While searching a line shows how many terms match, or a "No match" tip. (components/CoachSpeakBrowser.tsx:75)
- [x] Search looks in the term, the nickname and the meaning, ignoring capitals and punctuation. (lib/coachSpeak.ts:343)
- [x] A fixed footnote at the bottom explains the two digit personnel code. (components/CoachSpeakBrowser.tsx:83)
- [x] Dragging the list hides the keyboard. (components/CoachSpeakBrowser.tsx:37)
- [x] No levels, no scoring, nothing remembered. (components/CoachSpeakBrowser.tsx:25)

#### Stat Geek (MLB, NFL and NBA tiles, explorer, portrait)

- [x] The same piece is offered on the MLB, NFL and NBA tiles. (lib/coachesCorner.ts:69)
- [x] It opens already filtered to the sport it was opened from. (screens/CoachesCornerScreen.tsx:255)
- [x] 45 stats in all: 20 baseball, 13 football, 12 basketball. (lib/statGeek.ts:35)
- [x] A search box with the hint "Search a stat you heard…". (components/coachesCorner/StatGeekBrowser.tsx:122)
- [x] Search works inside whatever filters are set. (components/coachesCorner/StatGeekBrowser.tsx:85)
- [x] Two toolbar buttons side by side: a filter button and a sort button, each opening a panel below. (components/coachesCorner/StatGeekBrowser.tsx:132)
- [x] The filter button label shows "All sports", the one sport name, or "2 sports", plus a category count when any are picked. (components/coachesCorner/StatGeekBrowser.tsx:138)
- [x] Filter panel: a SPORT list with tick boxes and the number of stats in each, more than one can be ticked. (components/coachesCorner/StatGeekBrowser.tsx:164)
- [x] Filter panel: a CATEGORY list with tick boxes, showing only categories that exist for the ticked sports. (components/coachesCorner/StatGeekBrowser.tsx:170)
- [x] Changing the sport ticks clears any category ticks. (components/coachesCorner/StatGeekBrowser.tsx:160)
- [x] Filter panel: a "Clear filters" link appears when anything is ticked. (components/coachesCorner/StatGeekBrowser.tsx:189)
- [x] Sort panel: "By sport", "A to Z" or "By category", and the panel closes after picking. (components/coachesCorner/StatGeekBrowser.tsx:201)
- [x] A count line shows how many stats are listed, with the search words when searching. (components/coachesCorner/StatGeekBrowser.tsx:212)
- [x] An "Expand all" link opens every row, and becomes "Collapse all". (components/coachesCorner/StatGeekBrowser.tsx:222)
- [x] Rows start closed and show the stat's short name, a category tag and its spelled out name on one line. (components/coachesCorner/StatGeekBrowser.tsx:275)
- [x] A sport tag shows on each row only when the list mixes more than one sport. (components/coachesCorner/StatGeekBrowser.tsx:107)
- [x] Tapping a row opens it to show "WHAT IT MEANS", "WHY IT MATTERS" and a "SOUNDS LIKE" quote with an orange bar. (components/coachesCorner/StatGeekBrowser.tsx:290)
- [x] Empty states: a "No match" tip when searching, or "Nothing matches those filters." (components/coachesCorner/StatGeekBrowser.tsx:231)
- [x] A fixed footnote at the bottom about broadcast numbers. (components/coachesCorner/StatGeekBrowser.tsx:250)
- [x] Every tap on a button, tick box, row or link gives a light haptic tick. (components/coachesCorner/StatGeekBrowser.tsx:243)
- [x] No levels, no scoring, and filters, sort and open rows are forgotten on leaving. (components/coachesCorner/StatGeekBrowser.tsx:47)

#### Landing page parts read for this slice (header, rank card, strategy tip)

- [x] Header title "Sportswise Coach's Corner" with "wise" in the accent orange, in the Space Grotesk font. (components/CoachesCornerHeader.tsx:17) [changed: the shared 2.0 page header, in capitals and in the Big Shoulders font, no longer Space Grotesk]
- [x] Header tagline in small italics: "The why behind every play." (components/CoachesCornerHeader.tsx:18) [changed: same words, no longer in italics]
- [x] Rank card: rank emoji, the small label "YOUR RANK", the rank name, and "N pts" on the right. (components/RankCard.tsx:32)
- [x] Rank card: a progress bar that animates over 0.6 seconds to show progress to the next rank. (components/RankCard.tsx:20)
- [x] Rank card: a line under the bar with points, the next rank's threshold, name and emoji. (components/RankCard.tsx:40)
- [x] Rank card at the top rank: no bar, just a crown and "Legend, maxed". (components/RankCard.tsx:44)
- [x] Ranks and thresholds: Rookie 0, Starter 100, All-Star 300, Champion 700, Legend 1500. (lib/appState.tsx:31)
- [x] Strategy tip card: the label "TODAY'S STRATEGY TIP" with a brain emoji and an orange left edge. (components/StrategyTipCard.tsx:64) [changed: a drawn bulb icon replaces the brain emoji, and the card has no orange left edge]
- [x] The tip is random for the selected sport, and a new random tip is chosen each time the sport changes. It is not tied to the date. (components/StrategyTipCard.tsx:33)
- [x] "Next tip →" fades the text out and in with a different tip, never the same one twice in a row. (components/StrategyTipCard.tsx:50)
- [x] Tapping Next tip is counted once per session for usage stats. (components/StrategyTipCard.tsx:56)
- [x] 14 tips each for soccer, NFL and MLB. (lib/strategyTips.ts:19)
- [x] The tip card hides itself completely for a sport with no tips. (components/StrategyTipCard.tsx:47)

#### Language and what is remembered (this slice)

- [x] Every scenario, verdict, Coach's Read, glossary entry, tip, button and prompt in this slice is hard coded English, with no Spanish version. (lib/makeTheCall.ts:30) [changed: on the Formations screen only, the four level tab names now follow the app language; all content is still English]
- [x] The one translated string the tab uses is the greyed sport hint, and even its Spanish entry is in English. (lib/strings.ts:105)
- [x] The app's launch languages are English and Spanish only. (lib/appState.tsx:61)
- [x] Remembered between app opens: the points total, saved under "progression_points". (lib/appState.tsx:75)
- [x] Remembered between app opens: the daily streak count and last date, saved under "quiz_daily_streak". (lib/appState.tsx:74)
- [x] Remembered between app opens: the app level, saved under "user_level" (Make the Call and Read the Play can change it). (lib/appState.tsx:72)
- [x] Remembered between app opens: when the rating sheet was last shown, saved under "review_prompt". (lib/reviewPrompt.ts:11)
- [x] The daily streak adds one if yesterday was the last active day, restarts at one after a gap, and does nothing on a second visit the same day. (lib/appState.tsx:252)

### 3.3 Coach's Corner pieces: Rugby, NBA, Tennis, Golf, Cricket

#### Shared field kit for the Rugby, NBA, Tennis, Golf and Cricket pieces (27 pieces)

The game frame itself (back link, title, landscape turn, hidden tab bar, crash card) is listed once under "Shared host for game pieces" above and applies to these pieces too.

- [x] All 27 pieces are offered at every app level; none is hidden for Rookie (lib/coachesCorner.ts:61)
- [x] No Pro check: nothing in the list builder or in any piece file gates these pieces, so they are free (lib/coachesCorner.ts:50)
- [x] Rugby pieces appear under every rugby competition key, not just one (lib/coachesCorner.ts:85)
- [x] Scenario tabs are pill buttons showing a name only, no numbers; the active pill is filled with the accent colour (components/FieldEngine.tsx:474) [changed: tapping a pill now also gives a small buzz]
- [x] In landscape the pills wrap onto extra rows; in portrait they sit in one sideways scrolling row (components/FieldEngine.tsx:479)
- [x] Level tabs read Rookie, Beginner, Intermediate, Expert; the app's "kid" level is displayed as Rookie (components/FieldEngine.tsx:490)
- [x] Tapping a level tab swaps the explanation text at once; the active tab is highlighted (components/FieldEngine.tsx:504) [changed: the four tabs are now one segmented control with a pale active tab, and a tap gives a small buzz]
- [x] Level tabs use a smaller, tighter style in landscape (components/FieldEngine.tsx:500) [changed: the level tabs are now the same small size in both layouts; landscape only tightens the space around them]
- [x] Landscape layout: pills across the top, field on the left, a right column for prompt, buttons and verdict that is between 300 and 480 points wide (components/FieldEngine.tsx:587)
- [x] The right column scrolls on its own, with no scroll bar shown, so a long verdict is reached by dragging it (components/FieldEngine.tsx:616)
- [x] An optional footer row is pinned under the right column (used for Reset and Next) and does not scroll away (components/FieldEngine.tsx:619)
- [x] Extra left and right padding is added for the phone's notch or rounded corners (components/FieldEngine.tsx:598)
- [x] Pinch with two fingers to zoom the field, up to 4 times, in the landscape layout of every piece (components/FieldEngine.tsx:610)
- [x] Zoom limit is 4 times and the field cannot be shrunk below normal size (components/ZoomableField.tsx:60)
- [x] Two finger drag moves the zoomed field around, kept inside its own box (components/ZoomableField.tsx:75)
- [x] Pinching back to nearly normal size snaps the field back to fit with a short glide (components/ZoomableField.tsx:64)
- [x] A small "⤢ pinch to zoom" chip sits at the bottom left of the field and vanishes once zoomed (components/ZoomableField.tsx:104)
- [x] One finger taps still reach the field while zoom is available; there is no double tap to reset (components/ZoomableField.tsx:18)
- [x] The zoomed field is clipped to a rounded box so it never covers the buttons or the verdict (components/ZoomableField.tsx:113)
- [x] The shared Next button is hidden until a call has been made; it has an outline look and a filled accent look (components/FieldEngine.tsx:545) [changed: the arrow is a drawn icon, and the filled Next gives a light buzz when tapped]
- [x] English only: every scenario name, button, prompt and explanation in this slice is hard coded English; no piece reads the app language or lib/strings.ts (components/academy/RugbyReadEngine.tsx:50)
- [x] No scoring of any kind in this slice: no rank points, no streak, no daily streak, no happy moment mark; a call only buzzes and shows the verdict (components/academy/RugbyReadEngine.tsx:72)
- [x] Nothing is saved between app opens: each open starts on the first scenario with no answer (components/academy/RugbyReadEngine.tsx:56)
- [x] The level tabs start on the app level chosen in Settings; changing the tab inside a piece is not saved and does not change the app level (components/academy/RugbyReadEngine.tsx:57)
- [x] The level picked inside a piece carries over to the next scenarios during the same visit (components/academy/RugbyReadEngine.tsx:65)
- [x] There is no intro or how to play screen, no loading state and no "finished" screen in any piece; Next after the last scenario goes back to the first (components/academy/RugbyReadEngine.tsx:68)
- [x] Nothing depends on the date or time of day in any piece (components/academy/RugbyReadEngine.tsx:56)
- [x] Every piece also has a portrait layout (one scrolling column, no zoom); it is only seen for the moment before the screen turns sideways, or if the turn is refused (components/academy/RugbyReadEngine.tsx:169)
- [x] No text scaling limits are set in the shared kit; on-field labels are part of the picture and do not grow with the phone's text size (components/academy/fields/RugbyPitch.tsx:138) [changed: the level tab labels now shrink a little to fit their tab; nothing else limits text size]
- [x] No accessibility labels or roles on the shared pills, level tabs, Next button or zoom box (components/FieldEngine.tsx:474) [changed: the pills, level tabs and Next button now carry screen reader roles and labels; the zoom box still has none]

#### Rugby: shared pitch art (all ten rugby pieces)

- [x] Rugby pitch seen from above: ten mown stripes in two greens, white boundary, try lines, 22 metre lines, halfway line and dashed 10 metre lines; attack runs left to right (components/academy/fields/RugbyPitch.tsx:69)
- [x] Pitch colours are fixed and do not follow the app light or dark theme (components/academy/fields/RugbyPitch.tsx:27)
- [x] The pitch picture has rounded corners (components/academy/fields/RugbyPitch.tsx:158)
- [x] The ball is an oval with seams, never a circle, and can rotate (components/academy/fields/RugbyPitch.tsx:122)
- [x] Every on-pitch label is bold text with a dark green outline so it reads on grass (components/academy/fields/RugbyPitch.tsx:141)
- [x] Team colours: orange for the attack, blue for the defense, purple for the fullback or a highlighted player (components/academy/fields/RugbyPitch.tsx:29)
- [x] Verdict tag colours for rugby: green for good, amber for defensible, red for wrong (components/academy/fields/RugbyPitch.tsx:38)
- [x] Goal posts (two dots joined by a white bar on the right try line) are only drawn in Posts, Corner, or Scrum? (components/academy/fields/RugbyPitch.tsx:96)

#### Rugby: shared pattern A, the read engine (Jam or Drift?, Commit or Fan?, Exit Strategy, One More Phase?, Hold the Short Side?)

Representative file: components/academy/RugbyReadEngine.tsx. Each of the five pieces is a two line wrapper plus a data file; all five were read in full and none deviates from the engine.

- [x] The scene is a frozen picture: player dots on the pitch, each with a short label above; nothing moves in these five pieces (components/academy/RugbyReadEngine.tsx:97)
- [x] The "YOU" dot is bigger, with a thick white ring and a larger label (components/academy/RugbyReadEngine.tsx:99)
- [x] Dot colours: orange for players marked attack, purple for the one "watch this man" player, blue for everyone else including YOU (components/academy/RugbyReadEngine.tsx:45)
- [x] A small oval ball is drawn beside whoever has it (components/academy/RugbyReadEngine.tsx:103)
- [x] Before the answer, most scenarios show a pale dashed cue line with a short caption (for example "sprinting across"); it disappears on answering (components/academy/RugbyReadEngine.tsx:78)
- [x] The situation question is one sentence per scenario; in landscape it sits under the field with the piece's emoji in front and is removed after answering (components/academy/RugbyReadEngine.tsx:156) [changed: the line now starts with a drawn eye icon, the same in all five pieces, in place of each piece's emoji]
- [x] In portrait the situation question sits above the pills and stays after answering (components/academy/RugbyReadEngine.tsx:171)
- [x] Two or three option buttons, each a different fixed colour, with a title and a smaller second line (components/academy/RugbyReadEngine.tsx:121)
- [x] Tapping an option gives one medium haptic bump and shows the verdict at once; a second tap is ignored (components/academy/RugbyReadEngine.tsx:72)
- [x] After answering in landscape the option buttons are removed so the verdict has room (components/academy/RugbyReadEngine.tsx:160)
- [x] After answering in portrait the option buttons stay, faded to 40 percent and disabled (components/academy/RugbyReadEngine.tsx:122)
- [x] Reveal on the pitch for the chosen option only: one or two dashed coloured lines ending in a dot, each with a white caption saying what happens next (components/academy/RugbyReadEngine.tsx:89)
- [x] Reveal line colours come from the data: teal for a good outcome, red for the punishment, amber for a side note (lib/jamOrDrift.ts:36)
- [x] These five pieces use the shared VerdictCard (the bespoke pieces do not) (components/academy/RugbyReadEngine.tsx:135)
- [x] Verdict tag is two way only: "Good read" or "Rethink it" (components/academy/RugbyReadEngine.tsx:138)
- [x] Verdict headline is written for the exact option picked in that scenario (components/academy/RugbyReadEngine.tsx:140)
- [x] The level tabs sit directly under the headline; there is NO "COACH'S READ" label in these five pieces (components/FieldEngine.tsx:530)
- [x] The explanation paragraph is different for every level AND for every option: four levels times two or three options per scenario (components/academy/RugbyReadEngine.tsx:143)
- [x] The data uses the app's own level names (kid, beginner, intermediate, expert), with no separate "rookie" key (lib/jamOrDrift.ts:53)
- [x] The explanation appears in one place only: the verdict card in the right column (landscape) or under the buttons (portrait) (components/academy/RugbyReadEngine.tsx:175)
- [x] In landscape the verdict headline is forced onto one line and shrinks to fit, down to 70 percent of its size (components/FieldEngine.tsx:529)
- [x] "↺ Reset" is always visible, before and after answering; it clears the answer on the same scenario (components/academy/RugbyReadEngine.tsx:130)
- [x] "Next scenario →" (outline style) appears after an answer and moves to the next tab, wrapping from the third to the first (components/academy/RugbyReadEngine.tsx:133)
- [x] Tapping a scenario pill switches scenario and clears the answer (components/academy/RugbyReadEngine.tsx:65)
- [x] Every one of the five has exactly 3 scenarios at every level; nothing on the pitch is hidden or simplified by level (components/academy/RugbyReadEngine.tsx:112)
- [x] There is no colour legend in these five pieces (the bespoke rugby pieces have one) (components/academy/RugbyReadEngine.tsx:158)
- [x] No animation loop, no timers, no slider in these five pieces (components/academy/RugbyReadEngine.tsx:76)
- [x] No accessibility labels, roles or text scaling limits on the option buttons or Reset (components/academy/RugbyReadEngine.tsx:119) [changed: the option buttons and Reset now carry screen reader roles and labels; still no text scaling limits]

#### Rugby: Jam or Drift?

- [x] Tile: "Jam or Drift?", rugby ball icon, blurb "Two on one, trade grass for time" (screens/CoachesCornerScreen.tsx:121) [changed: the tile and the game header show a drawn icon in place of the emoji; the blurb is only held in the list, it is not shown on the tile and was not in 1.12 either]
- [x] Built on the read engine with no changes (components/academy/JamOrDriftGame.tsx:6)
- [x] You are the last defender facing two attackers; the under-field line starts with a shield emoji (lib/jamOrDrift.ts:10) [changed: the line now starts with a drawn eye icon, not the shield emoji]
- [x] Three option buttons: "Jam the carrier" (rush 13 now) in red, "Drift" (give ground, buy time) in teal, "Shoot the spare man" (attack 14 early) in amber (lib/jamOrDrift.ts:12)
- [x] Scenario 1 "Cover is coming": right answer Drift (lib/jamOrDrift.ts:24)
- [x] Scenario 2 "Cover has arrived": right answer Jam (lib/jamOrDrift.ts:77)
- [x] Scenario 3 "The touchline helps": right answer Drift (lib/jamOrDrift.ts:128)
- [x] Only scenario 1 has the dashed cue line ("sprinting across"); scenarios 2 and 3 show none (lib/jamOrDrift.ts:33)
- [x] Your covering team mate, the 7, is the purple dot (lib/jamOrDrift.ts:31)
- [x] Each wrong option's reveal names the attacker who punishes it, for example "13 releases 14 the moment you commit" (lib/jamOrDrift.ts:40)
- [x] 36 explanation texts in total: 3 scenarios times 3 options times 4 levels (lib/jamOrDrift.ts:52)

#### Rugby: Commit or Fan?

- [x] Tile: "Commit or Fan?", collision icon, blurb "The steal is a race, count the metres" (screens/CoachesCornerScreen.tsx:122) [changed: the tile and the game header show a drawn icon in place of the emoji; the blurb is only held in the list, it is not shown on the tile and was not in 1.12 either]
- [x] Built on the read engine with no changes (components/academy/CommitOrFanGame.tsx:5)
- [x] Only two option buttons: "Go for the steal" (hands on the ball, stay on your feet) in amber and "Fan out" (forget the ball, set the line) in teal (lib/commitOrFan.ts:11)
- [x] Scenario 1 "The ball is showing": right answer steal (lib/commitOrFan.ts:21)
- [x] Scenario 2 "Support is flying in": right answer fan (lib/commitOrFan.ts:67)
- [x] Scenario 3 "You're the last guard": right answer fan (lib/commitOrFan.ts:113)
- [x] All three scenarios have a dashed cue line, for example "their 6, six metres out" (lib/commitOrFan.ts:33)
- [x] Dots carry word labels here as well as numbers: "down", "tackler", "line" (lib/commitOrFan.ts:25)
- [x] The purple dot is THEIR arriving cleaner, the 6, whose distance is the thing to read (lib/commitOrFan.ts:29)
- [x] 24 explanation texts in total: 3 scenarios times 2 options times 4 levels (lib/commitOrFan.ts:46)

#### Rugby: Exit Strategy

- [x] Tile: "Exit Strategy", boot icon, blurb "Pinned in your 22, the 9's three doors" (screens/CoachesCornerScreen.tsx:123) [changed: the tile and the game header show a drawn icon in place of the emoji; the blurb is only held in the list, it is not shown on the tile and was not in 1.12 either]
- [x] Built on the read engine with no changes (components/academy/ExitStrategyGame.tsx:5)
- [x] Three option buttons: "Box kick" (high and short, chase it) in amber, "Long clearance" (boot it to touch) in teal, "Run it out" (trust the carries) in red (lib/exitStrategy.ts:13)
- [x] Scenario 1 "Your chase is set": right answer box kick (lib/exitStrategy.ts:24)
- [x] Scenario 2 "They left the grass": right answer long clearance (lib/exitStrategy.ts:78)
- [x] Scenario 3 "They expect the kick": right answer run it out (lib/exitStrategy.ts:131)
- [x] Colours are the other way round here: YOUR team (ruck, chasers, 10, 12) is blue and the opposition is orange (lib/exitStrategy.ts:28)
- [x] You are the 9 with the ball at a ruck near your own try line on the left edge (lib/exitStrategy.ts:29)
- [x] Every situation line states that the other team kicked the ball in, so the law point is given, not quizzed (lib/exitStrategy.ts:26)
- [x] 36 explanation texts in total: 3 scenarios times 3 options times 4 levels (lib/exitStrategy.ts:53)

#### Rugby: One More Phase?

- [x] Tile: "One More Phase?", target icon, blurb "Fix their 13, then cash the edge" (screens/CoachesCornerScreen.tsx:124) [changed: the tile and the game header show a drawn icon in place of the emoji; the blurb is only held in the list, it is not shown on the tile and was not in 1.12 either]
- [x] Built on the read engine with no changes (components/academy/OneMorePhaseGame.tsx:5)
- [x] Only two option buttons: "One more carry" (fix a defender first) in red and "Ship it wide" (two passes, hit the edge) in teal (lib/oneMorePhase.ts:11)
- [x] Scenario 1 "Their 13 is loose": right answer one more carry (lib/oneMorePhase.ts:21)
- [x] Scenario 2 "Their 13 just bit": right answer ship it wide (lib/oneMorePhase.ts:70)
- [x] Scenario 3 "Count again": right answer one more carry (lib/oneMorePhase.ts:118)
- [x] You are the attacking 10 with the ball; your team mates are orange, their defenders blue (lib/oneMorePhase.ts:26)
- [x] Two players can share the same number on the pitch (your 13 in orange, their 13 in blue), told apart only by colour (lib/oneMorePhase.ts:28)
- [x] All three scenarios have a dashed cue line, for example "their 13 can slide" (lib/oneMorePhase.ts:34)
- [x] 24 explanation texts in total: 3 scenarios times 2 options times 4 levels (lib/oneMorePhase.ts:49)

#### Rugby: Hold the Short Side?

- [x] Tile: "Hold the Short Side?", barrier icon, blurb "Why the quiet strip needs a guard" (screens/CoachesCornerScreen.tsx:125) [changed: the tile and the game header show a drawn icon in place of the emoji; the blurb is only held in the list, it is not shown on the tile and was not in 1.12 either]
- [x] Built on the read engine with no changes (components/academy/HoldShortSideGame.tsx:5)
- [x] Three option buttons: "Stay home" (guard the short side) in teal, "Fold to the open side" (go where the crowd is) in amber, "Shoot the 9" (kill it at the source) in red (lib/holdShortSide.ts:11)
- [x] Scenario 1 "The quiet side": right answer stay home (lib/holdShortSide.ts:22)
- [x] Scenario 2 "Nobody home": right answer fold (lib/holdShortSide.ts:80)
- [x] Scenario 3 "Slow ball, lone 9": right answer shoot the 9 (lib/holdShortSide.ts:136)
- [x] The ruck sits near the top touchline; your blue team mates in the line are labelled "line" (lib/holdShortSide.ts:30)
- [x] In scenario 3 the purple dot is your covering 6 (lib/holdShortSide.ts:143)
- [x] All three scenarios have a dashed cue line, for example "9 keeps looking short" (lib/holdShortSide.ts:37)
- [x] 36 explanation texts in total: 3 scenarios times 3 options times 4 levels (lib/holdShortSide.ts:55)

#### Rugby: shared pattern B, the five bespoke pieces (Posts, Corner, or Scrum?; Numbers Out Wide; Draw and Pass; How Many In?; Where's the Line?)

Representative file: components/academy/PostsCornerOrScrumGame.tsx. These five do NOT use the shared VerdictCard; each builds its own verdict card the same way.

- [x] A bordered prompt box holds the question, with key words in bold accent colour (components/academy/PostsCornerOrScrumGame.tsx:396)
- [x] The prompt text changes with the moment: the question before the call, live narration during the film, a closing line after the verdict (components/academy/PostsCornerOrScrumGame.tsx:391)
- [x] The bold markers in the written content are turned into bold accent text; the raw markers never show (components/academy/PostsCornerOrScrumGame.tsx:216)
- [x] All call buttons share one accent colour on purpose, so colour cannot give away the answer (components/academy/PostsCornerOrScrumGame.tsx:498)
- [x] Tapping a call gives one medium haptic bump (components/academy/PostsCornerOrScrumGame.tsx:249)
- [x] The call buttons disappear the moment a call is made, in both layouts (components/academy/PostsCornerOrScrumGame.tsx:457)
- [x] The chosen option then plays out as a short film on the pitch, drawn frame by frame (requestAnimationFrame, not the Animated library); there is no pause, scrub or skip (components/academy/PostsCornerOrScrumGame.tsx:258)
- [x] Captions pop up on the pitch at each beat of the film and stay (components/academy/PostsCornerOrScrumGame.tsx:376)
- [x] An expanding ring pulses for about 0.6 seconds at the outcome spot, in teal, amber or red (components/academy/PostsCornerOrScrumGame.tsx:362)
- [x] The verdict card appears when the film reaches its outcome, not at the tap (components/academy/PostsCornerOrScrumGame.tsx:239)
- [x] Verdict card, part 1: a coloured tag, a bold headline and a paragraph written for the option picked; this part is the same at every level (components/academy/PostsCornerOrScrumGame.tsx:427)
- [x] Verdict card, part 2: a small "COACH'S READ" label (components/academy/PostsCornerOrScrumGame.tsx:429)
- [x] Verdict card, part 3: the four level tabs, so the user can switch level inside the piece (components/academy/PostsCornerOrScrumGame.tsx:430)
- [x] Verdict card, part 4: the Coach's Read paragraph, one per scenario per level, the same whichever option was picked (components/academy/PostsCornerOrScrumGame.tsx:431)
- [x] The app's "kid" level reads the text stored under "rookie" in these five data files (components/academy/PostsCornerOrScrumGame.tsx:236)
- [x] Level changes only the Coach's Read paragraph; scenarios, buttons, pitch and film are the same at all four levels (components/academy/PostsCornerOrScrumGame.tsx:431)
- [x] Landscape: once the verdict shows, the right column holds only the verdict card (plus the legend in some pieces); prompt and hint are removed (components/academy/PostsCornerOrScrumGame.tsx:456)
- [x] Landscape: "↺ Reset" and a filled Next button are pinned in a footer row, and only after the verdict (components/academy/PostsCornerOrScrumGame.tsx:440)
- [x] Portrait: "↺ Reset" is always visible, Next joins it after the verdict, with a hint line beside them (components/academy/PostsCornerOrScrumGame.tsx:472)
- [x] A small grey hint line shows before the call and changes after the verdict (components/academy/PostsCornerOrScrumGame.tsx:397)
- [x] A colour legend (dot plus words) is shown in both layouts (components/academy/PostsCornerOrScrumGame.tsx:399)
- [x] Next wraps from the last scenario to the first (components/academy/PostsCornerOrScrumGame.tsx:443)
- [x] Tapping a scenario pill or Reset stops any film at once and restarts cleanly; leaving the piece also stops it (components/academy/PostsCornerOrScrumGame.tsx:245)
- [x] Landscape buttons, prompt, legend and hint use slightly smaller text than portrait (components/academy/PostsCornerOrScrumGame.tsx:497)
- [x] No accessibility labels or roles and no text scaling limits in any of the five; the Reset label is held to one line (components/academy/PostsCornerOrScrumGame.tsx:437) [changed: the call buttons, Reset and Next now carry screen reader roles and labels, and the level tab labels shrink a little to fit]

#### Rugby: Posts, Corner, or Scrum?

- [x] Tile: "Posts, Corner, or Scrum?", rugby ball icon, blurb "Penalty won, the captain's menu" (screens/CoachesCornerScreen.tsx:90) [changed: the tile and the game header show a drawn icon in place of the emoji; the blurb is only held in the list, it is not shown on the tile and was not in 1.12 either]
- [x] Four scenario tabs: "Take the lead?", "Chasing seven", "Out of range", "They're a man down" (tabs at lines 51, 80, 109, 138) (lib/postsCornerOrScrum.ts:51)
- [x] The picture is taller than the other rugby pieces: a stadium LED scoreboard on top with the pitch beneath it (components/academy/PostsCornerOrScrumGame.tsx:26)
- [x] Scoreboard has four cells: PENALTY AT (yellow), SCORE with YOU and THEM, CLOCK, and a note cell such as KICKER IN RANGE or YOUR MAUL DOMINANT (components/academy/PostsCornerOrScrumGame.tsx:277)
- [x] The note cell turns red for a warning ("THEY HAVE 14 MEN") (components/academy/PostsCornerOrScrumGame.tsx:280)
- [x] Scoreboard text uses a typewriter style font: Courier New on iPhone, the system monospace on Android (components/academy/PostsCornerOrScrumGame.tsx:30)
- [x] Long scoreboard values shrink in three steps to fit their cell (components/academy/PostsCornerOrScrumGame.tsx:293)
- [x] Pitch before the call: goal posts, the ball on the mark, your 10, 9 and 13 labelled, their six man line, their fullback "FB" in purple (components/academy/PostsCornerOrScrumGame.tsx:341)
- [x] A dashed pale blue line with the caption "their line, back 10m" shows the law; it is hidden once a corner kick is chosen (components/academy/PostsCornerOrScrumGame.tsx:324)
- [x] Four call buttons with second lines: "Kick at goal" (3 points), "Kick to corner" (lineout → maul), "Take the scrum" (set-piece launch), "Quick tap" (catch them cold) (components/academy/PostsCornerOrScrumGame.tsx:407)
- [x] Kick at goal film: the ball tumbles end over end in an arc to the posts; captions "OVER, +3", "over, but it's not enough" or "SHORT" (components/academy/PostsCornerOrScrumGame.tsx:101)
- [x] A made kick that is the right call gets a green celebration burst (two rings and eight sparks) instead of the plain ring (components/academy/PostsCornerOrScrumGame.tsx:367)
- [x] Missed long kick: their fullback runs to gather it, caption "FB gathers, counter on" (components/academy/PostsCornerOrScrumGame.tsx:111)
- [x] Corner film: ball kicked into touch, both packs jog to a lineout, "hooker, your throw", then the throw, a maul and a shove ending "TRY!" or "held up" (components/academy/PostsCornerOrScrumGame.tsx:156)
- [x] Corner in the out of range scenario ends at the lineout with "attacking platform, their 22" (components/academy/PostsCornerOrScrumGame.tsx:140)
- [x] Scrum film: two packs of eight dots form at the mark and shove; caption "the shove is on" or "absorbed" (components/academy/PostsCornerOrScrumGame.tsx:181)
- [x] Quick tap film: the carrier runs; if wrong the nearest defender closes and wraps him, "wrapped up, held" or "swallowed" (components/academy/PostsCornerOrScrumGame.tsx:202)
- [x] Prompt narration during the films teaches the laws in passing, for example that a penalty kicked to touch keeps your throw (components/academy/PostsCornerOrScrumGame.tsx:123)
- [x] At the outcome the scoreboard flickers and becomes one full width message in green, yellow or red, for example "OVER! +3", "HELD UP", "ABSORBED" (components/academy/PostsCornerOrScrumGame.tsx:305)
- [x] When the outcome scores, a second scoreboard line shows the new score, "SCORE NOW YOU 15, THEM 14" style (components/academy/PostsCornerOrScrumGame.tsx:306)
- [x] The scoreboard message stays up behind the verdict until Reset or Next (components/academy/PostsCornerOrScrumGame.tsx:268)
- [x] Verdict tag is three way: "Captain's call", "Defensible", "Wrong call" (components/academy/PostsCornerOrScrumGame.tsx:425)
- [x] Each scenario grades all four options, with a headline and paragraph each: 16 option write-ups in total (lib/postsCornerOrScrum.ts:54)
- [x] 16 Coach's Read texts: 4 scenarios times 4 levels (lib/postsCornerOrScrum.ts:72)
- [x] Prompt before the call: "Penalty, your call, captain. Where do you point?" (components/academy/PostsCornerOrScrumGame.tsx:392)
- [x] Hint before the call: "Score, clock, spot, the board has everything."; after: "Reset, or take another penalty." (components/academy/PostsCornerOrScrumGame.tsx:397)
- [x] Legend: "Your team (attacking right)", "Their defense", "Their fullback"; shown in the right column in landscape, before and after the verdict (components/academy/PostsCornerOrScrumGame.tsx:401)
- [x] Next button reads "Next penalty →" (components/academy/PostsCornerOrScrumGame.tsx:443)

#### Rugby: Numbers Out Wide

- [x] Tile: "Numbers Out Wide", rugby ball icon, blurb "Count shirts, then beat the slide" (screens/CoachesCornerScreen.tsx:107) [changed: the tile and the game header show a drawn icon in place of the emoji; the blurb is only held in the list, it is not shown on the tile and was not in 1.12 either]
- [x] Three scenario tabs: "Ruck near touch", "Short-side door", "Blitz, kick it" (tabs at lines 66, 99, 132) (lib/numbersOutWide.ts:66)
- [x] Right answers by scenario: go open, go short, kick behind (lines 75, 108, 141) (lib/numbersOutWide.ts:75)
- [x] Pitch before the call: a ruck pile of three dots labelled "ruck", your 9, your runners with shirt numbers on both sides, their defenders with labels such as "guard" and "wing", their fullback "FB" (components/academy/NumbersOutWideGame.tsx:300)
- [x] Three call buttons: two side buttons whose wording changes per scenario ("Go open (top)", "Go short (bottom)" and so on) and "Kick behind" (components/academy/NumbersOutWideGame.tsx:366)
- [x] Blitz scenario only, before the call: small arrow heads in front of each defender and the caption "their line is flying up"; both vanish on the call (components/academy/NumbersOutWideGame.tsx:291)
- [x] The instant a call is made, large "4 v 2" style counts appear beside each side of the ruck and stay (components/academy/NumbersOutWideGame.tsx:278)
- [x] The counts are worked out from the players on the pitch, not typed in (lib/numbersOutWide.ts:60)
- [x] Pass film: the ball travels along the chain of runners at about a third of a second per pass, nose pointing along its flight (lib/numbersOutWide.ts:39)
- [x] While the ball moves, their line slides across one after another, the far side defender folds round the ruck and the fullback scrambles over (components/academy/NumbersOutWideGame.tsx:122)
- [x] Right call: one defender is pulled onto the passer with the caption "drawn in", a dashed running lane appears and the last man runs through, "the spare man, through" (components/academy/NumbersOutWideGame.tsx:196)
- [x] Wrong side: a defender jumps the last pass, red ring, "swallowed, the slide got there" (components/academy/NumbersOutWideGame.tsx:205)
- [x] Kick film: the ball tumbles in a high arc while their line surges forward under it; "regathered, nobody home" or "FB fields it, possession gone" (components/academy/NumbersOutWideGame.tsx:169)
- [x] Prompt before the call is written per scenario (lib/numbersOutWide.ts:76)
- [x] Prompt during the film: "The nine goes, watch their line slide with the ball…" or "Chip over the top…" (components/academy/NumbersOutWideGame.tsx:177)
- [x] Verdict tag is two way: "Right call" or "Wrong call" (components/academy/NumbersOutWideGame.tsx:379)
- [x] 9 option write-ups (3 scenarios times 3 options) and 12 Coach's Read texts (3 scenarios times 4 levels) (lib/numbersOutWide.ts:77)
- [x] Hint before the call: "Count both sides before you call it."; after: "Reset, or pick another ruck." (components/academy/NumbersOutWideGame.tsx:352)
- [x] Legend: "Attack (going right)", "Defense", "Fullback (last line)"; in landscape it sits in a strip UNDER the field (components/academy/NumbersOutWideGame.tsx:410)
- [x] In landscape the right column after the verdict holds the verdict card only (components/academy/NumbersOutWideGame.tsx:412)
- [x] Next button reads "Next ruck →" (components/academy/NumbersOutWideGame.tsx:397)

#### Rugby: Draw and Pass

- [x] Tile: "Draw and Pass", handball icon, blurb "Two on one, time the release" (screens/CoachesCornerScreen.tsx:108) [changed: the tile and the game header show a drawn icon in place of the emoji; the blurb is only held in the list, it is not shown on the tile and was not in 1.12 either]
- [x] Three scenario tabs: "Flat defender", "Drifting defender", "Rushing defender" (tabs at lines 88, 117, 146) (lib/drawAndPass.ts:88)
- [x] The only rugby piece where the answer is a moment in time, not a choice (components/academy/DrawAndPassGame.tsx:201)
- [x] Before play: a "▶ Play" button in accent colour; tapping it starts the run (no haptic on Play) (components/academy/DrawAndPassGame.tsx:300)
- [x] While the carrier runs, Play is replaced by a large "PASS!" button, the biggest target on screen (components/academy/DrawAndPassGame.tsx:305)
- [x] Tapping PASS! gives a medium haptic bump and grades the exact moment of the tap (components/academy/DrawAndPassGame.tsx:203)
- [x] If PASS! is never tapped, the defender reaches the carrier and it counts as too late; there is no "nothing happened" ending (components/academy/DrawAndPassGame.tsx:192)
- [x] The run takes roughly 2.2, 2.4 and 1.5 seconds to reach the tackle in the three scenarios (timeline speed 34 units a second) (lib/drawAndPass.ts:80)
- [x] A timeline bar with a moving marker sits under the pitch in landscape (and under the legend in portrait) (components/academy/DrawAndPassGame.tsx:271)
- [x] Timeline status text: "Press play, then time the pass", then "Live, make the call", then "Released inside the window", "Released before the window" or "Never released" (components/academy/DrawAndPassGame.tsx:262)
- [x] The timing bands are hidden while playing and appear on the timeline only after the verdict: amber for too early, teal for the right window, red for too late (components/academy/DrawAndPassGame.tsx:268)
- [x] After the verdict a note beside the status reads "green = the fix moment" (components/academy/DrawAndPassGame.tsx:275)
- [x] The marker stays where the user released, so they can see how close they were (components/academy/DrawAndPassGame.tsx:261)
- [x] Pitch: carrier 13 with the ball, support runner 11, the last defender (purple "FB", or blue "7" in the rushing scenario), two beaten chasers 8 and 6 with the caption "beaten, chasing back" (components/academy/DrawAndPassGame.tsx:252)
- [x] Rushing scenario only: a purple covering fullback scrambles behind and chases the receiver after a good pass (components/academy/DrawAndPassGame.tsx:109)
- [x] Too early film: the defender reads the pass and hits the receiver, "read it, hit as it arrived" (components/academy/DrawAndPassGame.tsx:96)
- [x] Good film: the defender wraps the carrier, "drawn in", and the receiver runs clear along a dashed lane, "through, in the clear" (components/academy/DrawAndPassGame.tsx:111)
- [x] Too late film: the defender takes carrier and ball together, "wrapped up, ball and all" (components/academy/DrawAndPassGame.tsx:84)
- [x] The grade is worked out from the release time against each scenario's window, never typed in (lib/drawAndPass.ts:59)
- [x] Verdict tag: "Perfect timing" or "Not this time" (components/academy/DrawAndPassGame.tsx:313)
- [x] Verdict headline and paragraph are written per outcome (too early, good, too late): 9 write-ups in total (lib/drawAndPass.ts:95)
- [x] 12 Coach's Read texts: 3 scenarios times 4 levels (lib/drawAndPass.ts:109)
- [x] Prompt before play: "Tap Play to start the break. The PASS button goes live while the carrier runs." (components/academy/DrawAndPassGame.tsx:282)
- [x] Prompt while running is written per scenario, for example "The fullback is holding his ground… PASS when he commits to you." (lib/drawAndPass.ts:94)
- [x] Legend: "Carrier (13) + support (11)", "Defense", "Fullback (last line)"; in the right column in landscape, before and after the verdict (components/academy/DrawAndPassGame.tsx:290)
- [x] There is no hint line in this piece (components/academy/DrawAndPassGame.tsx:362)
- [x] Next button reads "Next break →" (components/academy/DrawAndPassGame.tsx:330)

#### Rugby: How Many In?

- [x] Tile: "How Many In?", collision icon, blurb "The ruck is a market, spend wisely" (screens/CoachesCornerScreen.tsx:109) [changed: the tile and the game header show a drawn icon in place of the emoji; the blurb is only held in the list, it is not shown on the tile and was not in 1.12 either]
- [x] Three scenario tabs: "Jackal on the ball", "No threat", "Isolated in your half" (tabs at lines 81, 113, 145) (lib/howManyIn.ts:81)
- [x] Right answers by scenario: send 2, send 1, send 3 (lib/howManyIn.ts:81)
- [x] Four call buttons with second lines: "Send 0" (trust the placement), "Send 1" (seal it), "Send 2" (clear + seal), "Send 3" (everything) (lib/howManyIn.ts:31)
- [x] Pitch before the call: the tackled carrier and the tackler drawn as flat ovals on the ground (components/academy/HowManyInGame.tsx:206)
- [x] Their thieves over the ball ("jackals") are blue dots with a thick amber ring and a yellow label (components/academy/HowManyInGame.tsx:191)
- [x] Also on the pitch: their hovering defenders, their set wide line, your three forwards 4, 5 and 6, your wide players already in place, your 9 and the ball (components/academy/HowManyInGame.tsx:214)
- [x] Caption under the tackle reads "tackle, ball on the ground" and switches to "ruck, the fence goes up" when your first man arrives (components/academy/HowManyInGame.tsx:236)
- [x] Film: the chosen number of forwards run in one after another (components/academy/HowManyInGame.tsx:73)
- [x] Ball kept: with two or more sent the jackals are pushed back off the ball, and the caption reads "QUICK BALL" or "SLOW BALL" (components/academy/HowManyInGame.tsx:102)
- [x] Ball kept, second beat: the forwards you did not send jog out to the wide line, and a top caption reads "next phase: 4 wide v 4" with "overlap!", "even numbers" or "a man short" (components/academy/HowManyInGame.tsx:116)
- [x] The wide count is worked out from who was left over, not typed in (lib/howManyIn.ts:61)
- [x] Ball lost: a thief takes the ball and walks off with it, "stolen, their ball" (components/academy/HowManyInGame.tsx:91)
- [x] Prompt before the call is written per scenario (lib/howManyIn.ts:86)
- [x] Prompt during the film: "Sending 2…" (or "Nobody goes in, trusting the placement…"), then "Ball secured, now look wide…" (components/academy/HowManyInGame.tsx:67)
- [x] Verdict tag is three way: "Right spend", "Kept it, at a price", "Turnover" (lib/howManyIn.ts:76)
- [x] 12 option write-ups (3 scenarios times 4 send choices) and 12 Coach's Read texts (3 scenarios times 4 levels) (lib/howManyIn.ts:87)
- [x] Hint before the call: "Threat over the ball first, then count what's wide."; after: "Reset, or pick another tackle." (components/academy/HowManyInGame.tsx:251)
- [x] Legend has five entries, including a ringed dot for the jackal and two flat pills for players on the ground (components/academy/HowManyInGame.tsx:257)
- [x] In landscape the legend sits in a two row strip UNDER the field (components/academy/HowManyInGame.tsx:307)
- [x] Next button reads "Next tackle →" (components/academy/HowManyInGame.tsx:295)

#### Rugby: Where's the Line?

- [x] Tile: "Where's the Line?", ruler icon, blurb "Drag the offside fence, lock it in" (screens/CoachesCornerScreen.tsx:110) [changed: the tile and the game header show a drawn icon in place of the emoji; the blurb is only held in the list, it is not shown on the tile and was not in 1.12 either]
- [x] Four scenario tabs: "Clean ruck", "Messy ruck", "Tackle only", "Caterpillar" (tabs at lines 96, 110, 124, 137) (lib/wheresTheLine.ts:96)
- [x] The only rugby piece where the answer is a position; it has no film and no animation at all (components/academy/WheresTheLineGame.tsx:59)
- [x] A slider under the pitch moves the user's line left and right, in the pitch's own scale, starting in the middle (components/academy/WheresTheLineGame.tsx:118)
- [x] The user's line is an orange dashed line with a round handle marked with a two way arrow at the top of the pitch (components/academy/WheresTheLineGame.tsx:105)
- [x] Under the slider: "◀ slide your line ▶"; after locking it reads "Yellow = the real line" or "No ruck, no line to draw" (components/academy/WheresTheLineGame.tsx:123) [changed: the no ruck text now reads "No ruck, so no line to draw"]
- [x] Two call buttons in the same accent colour: "Lock it in" and "There's no line yet" (components/academy/WheresTheLineGame.tsx:149)
- [x] Either button gives a medium haptic bump and shows the verdict at once (components/academy/WheresTheLineGame.tsx:61)
- [x] The slider is switched off after locking (components/academy/WheresTheLineGame.tsx:119)
- [x] Reveal: a solid yellow line across the pitch captioned "last defender's back foot" (components/academy/WheresTheLineGame.tsx:96)
- [x] Reveal: the defender who sets the line gets a yellow ring (components/academy/WheresTheLineGame.tsx:78)
- [x] Reveal, Caterpillar only: a dashed white bracket from the ball to the line captioned "the nine's protected pocket" (components/academy/WheresTheLineGame.tsx:101)
- [x] The user's own line stays on the pitch after locking so the two can be compared (components/academy/WheresTheLineGame.tsx:105)
- [x] "Tackle only" is a trick scenario: nobody is on their feet over the ball, so the right answer is "There's no line yet" and no yellow line is drawn (lib/wheresTheLine.ts:125)
- [x] The true line is worked out from the players' positions, and a guess within 14 units either side counts as correct (lib/wheresTheLine.ts:76)
- [x] Verdict tag: "Correct" or "Not quite" (lib/wheresTheLine.ts:61)
- [x] Five possible verdict write-ups shared by all scenarios: locked on the back foot, too far forward, too deep, no ruck so no line, there is a line here (lib/wheresTheLine.ts:56)
- [x] 16 Coach's Read texts: 4 scenarios times 4 levels (lib/wheresTheLine.ts:102)
- [x] The prompt keeps showing the scenario's question after locking; only the hint changes (components/academy/WheresTheLineGame.tsx:131)
- [x] Hint before locking: "Drag the slider under the pitch to move your line."; after: "Reset, or pick another ruck." (components/academy/WheresTheLineGame.tsx:134)
- [x] Pitch: circles are players on their feet, flat ovals are players on the ground; only the 9 in Caterpillar carries a label (components/academy/WheresTheLineGame.tsx:69)
- [x] Legend has five entries: attack, defense, ball, on the ground, true offside line (components/academy/WheresTheLineGame.tsx:142)
- [x] In landscape the slider sits in a strip under the field and the legend in the right column (components/academy/WheresTheLineGame.tsx:188)
- [x] Next button reads "Next ruck →" (components/academy/WheresTheLineGame.tsx:175)

#### NBA: shared pattern (all five NBA pieces)

Representative file: components/academy/HelpOrStayGame.tsx. The five NBA pieces do NOT use the shared VerdictCard; each builds its own verdict card, but all five build it the same way.

- [x] The court is a half court seen from above with the baseline at the bottom: wood plank stripes, boundary, painted key, free throw circle (solid top half, dashed bottom half), three point line, restricted arc, backboard and orange rim (components/academy/fields/BasketballCourt.tsx:63)
- [x] Court colours are fixed hardwood colours and do not follow the app light or dark theme (components/academy/fields/BasketballCourt.tsx:28)
- [x] The court picture has rounded corners (radius 14) (components/academy/fields/BasketballCourt.tsx:142)
- [x] The ball is drawn as a real basketball (orange with seam lines), never a plain dot (components/academy/fields/BasketballCourt.tsx:98)
- [x] Every on-court label is bold text with a dark brown outline so it stays readable on the wood (components/academy/fields/BasketballCourt.tsx:111)
- [x] Words marked for emphasis in the written content show in colour: amber inside the prompt box, orange inside the stat chips; the markup itself never shows (components/academy/fields/BasketballCourt.tsx:127)
- [x] Players are coloured dots with a navy outline: orange for the attacking team, blue for the defending team, purple for YOU (components/academy/HelpOrStayGame.tsx:278)
- [x] A position or stat label sits above every dot and travels with the player as he moves (components/academy/HelpOrStayGame.tsx:289)
- [x] Scenario tabs (pills) run across the top; tapping one at any time, even mid animation, cancels what is playing and restarts that scenario (components/academy/HelpOrStayGame.tsx:313)
- [x] A prompt box under or beside the court holds the question; during the outcome animation it turns into a live narration line that changes as the play unfolds (components/academy/HelpOrStayGame.tsx:332)
- [x] The call buttons all use the same accent colour on purpose, so colour cannot give away the answer; each has a main label and a smaller second line (components/academy/HelpOrStayGame.tsx:437)
- [x] Call buttons are disabled and faded to 40 percent while a film or an outcome is playing (components/academy/HelpOrStayGame.tsx:336)
- [x] Tapping a call gives one medium haptic bump (components/academy/HelpOrStayGame.tsx:170)
- [x] After the call the chosen outcome plays out on the court: players run, the ball is passed or shot in an arc; it is one frame by frame animation (requestAnimationFrame), not the Animated library (components/academy/HelpOrStayGame.tsx:98)
- [x] When the outcome ends, an expanding ring pulses once (about 0.6 seconds) at the key spot: teal for a good call, amber for a defensible one, red for a bad one (components/academy/HelpOrStayGame.tsx:118)
- [x] Teaching marks appear on the court at the end: a dashed teal ring with a short label showing where the right call was, plus a short coloured outcome note (components/academy/HelpOrStayGame.tsx:291)
- [x] The verdict card opens with a coloured tag: green for good, amber for defensible, red for wrong (components/academy/HelpOrStayGame.tsx:356)
- [x] Under the tag: a bold headline and a paragraph written specifically for the option the user picked in that scenario (components/academy/HelpOrStayGame.tsx:359)
- [x] Then a small "COACH'S READ" label (components/academy/HelpOrStayGame.tsx:361)
- [x] Then the four level tabs: Rookie, Beginner, Intermediate, Expert; the user can switch level right here inside the piece (components/academy/HelpOrStayGame.tsx:362)
- [x] Then the Coach's Read paragraph for the chosen level; it is one text per scenario per level, the same whichever option was picked; switching tab swaps only this paragraph (components/academy/HelpOrStayGame.tsx:363)
- [x] The level tab starts on the user's app level (components/academy/HelpOrStayGame.tsx:78)
- [x] The app's "kid" level is shown as Rookie and reads the "rookie" text in the data (components/academy/HelpOrStayGame.tsx:91)
- [x] A level picked in the verdict stays selected for the next scenarios while the piece is open; it is not saved and does not change the app level (components/academy/HelpOrStayGame.tsx:158)
- [x] All four levels see the same scenarios, tabs, buttons and court in four of the five pieces; only the Coach's Read paragraph differs (Attack the Closeout is the exception, see its section) (components/academy/HelpOrStayGame.tsx:363)
- [x] A "↺ Reset" button is always visible and restarts the current scenario from the top, including mid animation (components/academy/HelpOrStayGame.tsx:366)
- [x] A filled Next button appears only after the verdict; after the last scenario it wraps round to the first, there is no "finished" screen (components/academy/HelpOrStayGame.tsx:165)
- [x] A one line hint shows before the call and is replaced by a second hint after the verdict (components/academy/HelpOrStayGame.tsx:267)
- [x] Landscape layout (the normal one, GameHost locks these pieces sideways): court on the left, and on the right the scouting info, prompt and call buttons before the call, then ONLY the verdict card after it (components/academy/HelpOrStayGame.tsx:388)
- [x] Landscape footer pinned under the right column: Reset on the left, then the hint (max two lines) before the call or a full width "Next →" button after it (components/academy/HelpOrStayGame.tsx:371)
- [x] In landscape the level tabs and call buttons use a smaller, tighter style (components/academy/HelpOrStayGame.tsx:362) [changed: the level tabs are now the same small size in both layouts, landscape only tightens the space around them; the call buttons still get smaller in landscape]
- [x] The court can be pinch zoomed in landscape because the landscape shell wraps it; the portrait layout has no zoom (components/academy/HelpOrStayGame.tsx:383)
- [x] Portrait layout (only seen if the phone has not rotated): everything stacked in one scrolling column, with a colour legend under the court that the landscape layout does not show (components/academy/HelpOrStayGame.tsx:401)
- [x] Leaving the piece mid animation stops the animation cleanly (components/academy/HelpOrStayGame.tsx:95)
- [x] No points, streaks, daily streak or "happy moment" marks are recorded by any NBA piece; the only app state read is the user's level (components/academy/HelpOrStayGame.tsx:69)
- [x] Nothing is remembered between app opens, nothing depends on the date, and there is no Pro check inside the pieces; every open starts on scenario 1 (components/academy/HelpOrStayGame.tsx:75)
- [x] All wording is English only, written directly in the data files and components; lib/strings.ts is not used (lib/helpOrStay.ts:62)
- [x] No text scaling limits are set (no allowFontScaling, maxFontSizeMultiplier or adjustsFontSizeToFit); the Reset label is held to one line (components/academy/HelpOrStayGame.tsx:368) [changed: the level tab labels now shrink a little to fit their tab; nothing else limits text size]
- [x] There is no loading or error screen of its own; a crash falls through to the shared "This one's broken" card (components/academy/GameErrorBoundary.tsx:41)

#### NBA: Help or Stay?

- [x] Coach's Corner tile: "Help or Stay?", basketball icon, blurb "Tag the roller or guard the corner", opens sideways (screens/CoachesCornerScreen.tsx:91) [changed: the tile and the game header show a drawn icon in place of the emoji; the blurb is only held in the list, it is not shown on the tile and was not in 1.12 either]
- [x] Offered for NBA at every level (lib/coachesCorner.ts:73)
- [x] Four scenario tabs: "Lob threat diving", "Flamethrower corner", "Up 3, 0:14", "Two threats at once" (tabs at lines 71, 112, 153, 194) (lib/helpOrStay.ts:71)
- [x] You play the weak side "low man" on defense: a purple dot labelled "YOU, low man" (the source writes it with a long dash) (lib/helpOrStay.ts:72)
- [x] Two stat chips per scenario above the court, for example "Corner SG 29% 3PT" and "Their C lob threat", numbers in orange (components/academy/HelpOrStayGame.tsx:316)
- [x] A scout strip titled "THEIR FIVE, the scout" with five small cards, one per position, each with a one line scouting note (components/academy/HelpOrStayGame.tsx:321)
- [x] Stat labels ride on three players and change per scenario, for example "SG, 29% 3PT" and "C, lob threat" (components/academy/HelpOrStayGame.tsx:275)
- [x] Opening film of about 3.3 seconds: their center comes up to screen, the point guard turns the corner, defenders shift, then everything freezes at the decision (components/academy/HelpOrStayGame.tsx:145)
- [x] During the film the prompt reads "Watch the play develop… their C lifts to screen, your C sits in drop." (lib/helpOrStay.ts:63)
- [x] At the freeze the prompt changes to the scenario's question, for example "…your man, their SG, shoots 29%. You're the low man, what do you give up?" (components/academy/HelpOrStayGame.tsx:149)
- [x] A "↺ watch the play again" button sits over the top right corner of the court, only while waiting for the call (components/academy/HelpOrStayGame.tsx:297)
- [x] Three call buttons: "Help at the rim" (tag the roller), "Stay on the corner" (your man, your shot), "Stunt & recover" (fake the tag, sprint home) (components/academy/HelpOrStayGame.tsx:62)
- [x] Six different outcome animations with their own narration line: the tag, the lob, the skip pass three, the floater that rims out, the conceded layup, the forced pull-up (components/academy/HelpOrStayGame.tsx:183)
- [x] A red "open runway" stripe is washed down the lane when the roller is left free (components/academy/HelpOrStayGame.tsx:272)
- [x] A teal "open shot" wedge is drawn from the corner shooter to the rim when the skip pass finds him (components/academy/HelpOrStayGame.tsx:273)
- [x] End of play court notes and ghost ring labels, for example "tagged, lob dead", "the tag you owed", "TIE GAME" (lib/helpOrStay.ts:82)
- [x] Verdict tag wording: "Right read", "Defensible", "Wrong read" (lib/helpOrStay.ts:67)
- [x] Right answers by scenario: Help, Stay, Stay, Stunt (lines 77, 118, 159, 200) (lib/helpOrStay.ts:77)
- [x] Scenario 3 ("Up 3, 0:14") has two wrong options and no defensible one; the other three have one good, one defensible, one wrong (lib/helpOrStay.ts:167)
- [x] Hint before the call: "Rim ≈ 1.30 points a shot. The corner depends on who's standing in it."; after: "Reset, or pick another possession." (lib/helpOrStay.ts:65)
- [x] Next button reads "Next →" in landscape and "Next possession →" in portrait (components/academy/HelpOrStayGame.tsx:406)
- [x] Portrait only legend: Their offense, Your defense, YOU (low man), open shot window, open runway, where the right call was (components/academy/HelpOrStayGame.tsx:344)

#### NBA: Pick Your Poison

- [x] Coach's Corner tile: "Pick Your Poison", basketball icon, blurb "Drop, switch or blitz, every coverage sends a bill", opens sideways (screens/CoachesCornerScreen.tsx:111) [changed: the tile and the game header show a drawn icon in place of the emoji; the blurb is only held in the list, it is not shown on the tile and was not in 1.12 either]
- [x] Offered for NBA at every level (lib/coachesCorner.ts:86)
- [x] Four scenario tabs: "He can't shoot", "Flamethrower handler", "Late clock, iso star", "Don't leave two" (tabs at lines 82, 125, 168, 211) (lib/pickYourPoison.ts:82)
- [x] You play the defending big man behind the screen: purple dot labelled "YOU, big" (lib/pickYourPoison.ts:83)
- [x] Two or three stat chips per scenario, for example "Their PG 28% 3PT", "SHOT CLOCK 0:06" (components/academy/PickYourPoisonGame.tsx:362)
- [x] No scout strip in this piece (unlike Help or Stay and Foul Up Three); landscape shows chips, prompt and buttons only (components/academy/PickYourPoisonGame.tsx:421)
- [x] Opening film of about 2.5 seconds: their center jogs up and plants the screen on your guard, then freeze (components/academy/PickYourPoisonGame.tsx:147)
- [x] Film prompt: "Watch the play develop… their C walks up to plant the screen on your PG." (lib/pickYourPoison.ts:74)
- [x] "↺ watch the play again" button over the court at the freeze (components/academy/PickYourPoisonGame.tsx:343)
- [x] Three call buttons: "Drop" (sink, wall the paint), "Switch" (trade assignments), "Blitz" (two on the ball) (components/academy/PickYourPoisonGame.tsx:64)
- [x] Seven authored outcome animations with narration: pull-up over the drop, step-back against the switch, drive past the switched big, seal and entry pass, trap where the pass sails out, trap beaten by the short roll, trap split for a layup (components/academy/PickYourPoisonGame.tsx:194)
- [x] Shots look different by type: a three hangs higher and longer, a make drops through the rim, a miss bounces out to a set spot (components/academy/PickYourPoisonGame.tsx:185)
- [x] When the blitz is beaten, three dashed white lines fan out from the roller to both corners and the rim: "the 4-on-3" (components/academy/PickYourPoisonGame.tsx:313)
- [x] A teal open shot wedge is drawn from the open shooter to the rim (components/academy/PickYourPoisonGame.tsx:319)
- [x] End of play notes and ghost labels, for example "28% pull-up, clank", "the blitz lived here", "drop lived here" (lib/pickYourPoison.ts:89)
- [x] Verdict tag wording: "Right coverage", "Defensible", "Wrong coverage" (lib/pickYourPoison.ts:78)
- [x] Right answers by scenario: Drop, Blitz, Switch, Drop (lines 87, 130, 173, 216) (lib/pickYourPoison.ts:87)
- [x] Scenario 1 has one good and two defensible options; scenario 4 has one good and two wrong (lib/pickYourPoison.ts:221)
- [x] Hint before the call: "Scout the screener, not just the handler."; after: "Reset, or call the next coverage." (lib/pickYourPoison.ts:76)
- [x] Next button reads "Next →" in landscape and "Next coverage →" in portrait (components/academy/PickYourPoisonGame.tsx:438)
- [x] Portrait only legend: Their offense, Your defense, YOU (the big), open shot window, dashed lanes = the 4-on-3 the pass opens, where the right coverage was (components/academy/PickYourPoisonGame.tsx:377)
- [x] The Reset button has a slightly enlarged touch area here (and in Two-for-One and Foul Up Three), which Help or Stay lacks (components/academy/PickYourPoisonGame.tsx:400) [found lost by the 2026-11-29 check and fixed the same day: the shared tool button now has a 10 point touch margin, so every Reset and "watch again" button has the larger area]

#### NBA: Two-for-One

- [x] Coach's Corner tile: "Two-for-One", stopwatch icon, blurb "Shoot early and the ball comes back", opens sideways (screens/CoachesCornerScreen.tsx:112) [changed: the tile and the game header show a drawn icon in place of the emoji; the blurb is only held in the list, it is not shown on the tile and was not in 1.12 either]
- [x] Offered for NBA at every level (lib/coachesCorner.ts:86)
- [x] Four scenario tabs: "0:41, corner open", "0:35, nothing on", "0:22, clock off", "0:30, 3-on-1!" (tabs at lines 89, 141, 192, 244; the source uses long dashes) (lib/twoForOne.ts:89)
- [x] Here you are the OFFENSE: orange dots are your team, blue are their defense, and there is no purple YOU dot (components/academy/TwoForOneGame.tsx:439)
- [x] The picture is taller than the other courts: a stadium LED scoreboard on top, a "possession map" strip under it, then the half court (components/academy/TwoForOneGame.tsx:27)
- [x] Scoreboard shows four cells: GAME CLOCK (yellow digits), SHOT CLOCK, SCORE (YOU and THEM), PERIOD (components/academy/TwoForOneGame.tsx:73)
- [x] The shot clock cell turns red when it reads "OFF" (scenario 3) (components/academy/TwoForOneGame.tsx:75)
- [x] The scoreboard clock does not tick; it shows the frozen moment until the call is made (components/academy/TwoForOneGame.tsx:455)
- [x] Scoreboard text uses a typewriter style font: Courier New on iPhone, the system monospace on Android (components/academy/TwoForOneGame.tsx:25)
- [x] Before the call the map strip reads "POSSESSION MAP" and "your call plays out here" (components/academy/TwoForOneGame.tsx:121)
- [x] No opening film and no "watch the play again" button: the scene opens frozen at the decision (components/academy/TwoForOneGame.tsx:233)
- [x] A pre-call fact label sits on the court, for example "their SG sags off, your corner is open"; it disappears the moment a call is made (components/academy/TwoForOneGame.tsx:447)
- [x] Three call buttons: "Shoot now" (bank shot 1, buy shot 2), "Run the set" (hunt quality first), "Hold for last shot" (one-shot quarter) (components/academy/TwoForOneGame.tsx:163)
- [x] After the call the prompt reads "Watch the play develop…" for 0.6 seconds, then narrates the play (components/academy/TwoForOneGame.tsx:288)
- [x] Eight authored plays: open corner three, drive and kick, forced heave when the shot clock runs out, early contested pull-up, hold and floater at the horn, rushed three, 3-on-1 layup, pulling the break back out (components/academy/TwoForOneGame.tsx:292)
- [x] After the play, the possession map fills in one band at a time (about 0.9 seconds apart): orange bands are your possessions, blue are theirs, each with a caption and clock times above (components/academy/TwoForOneGame.tsx:274)
- [x] With each new band the scoreboard flips to a full width message such as "THEIR BALL" or "SHOT 2, BALL'S BACK, 0:09 LEFT", with a quick dim and flicker (components/academy/TwoForOneGame.tsx:279)
- [x] The scoreboard ends on a full width verdict message in the grade colour that stays up, for example "2-FOR-1 BANKED" over "SHOT 1 +3 · SHOT 2 AT 0:09" (components/academy/TwoForOneGame.tsx:414)
- [x] Scoreboard message colours: green good, yellow defensible, red bad, blue for their ball, orange for your ball (lib/twoForOne.ts:61)
- [x] The 3-on-1 scenario uses its own fast break line-up of ten players with labels like "PG, last man" and "PF, trailing" (lib/twoForOne.ts:245)
- [x] Verdict tag wording: "Right call", "Defensible", "Wrong call" (lib/twoForOne.ts:85)
- [x] Right answers by scenario: Shoot now, Run the set, Hold for last shot, Shoot now (lines 96, 148, 199, 256) (lib/twoForOne.ts:96)
- [x] Scenario 4 (3-on-1) has two wrong options; the first three have good, defensible and wrong (lib/twoForOne.ts:278)
- [x] Hint before the call: "Game clock vs shot clock, they vote together."; after: "Reset, or try another clock." (lib/twoForOne.ts:81)
- [x] Next button reads "Next →" in landscape and "Next clock →" in portrait (components/academy/TwoForOneGame.tsx:547)
- [x] Landscape right column before the call holds only the prompt and the three buttons (no chips, no scout strip) (components/academy/TwoForOneGame.tsx:531)
- [x] Portrait only legend: Your offense, Their defense, your possession (map), their possession (map), the shot you passed up (components/academy/TwoForOneGame.tsx:487)

#### NBA: Foul Up Three?

- [x] Coach's Corner tile: "Foul Up Three?", siren icon, blurb "Two free throws can never tie you", opens sideways (screens/CoachesCornerScreen.tsx:113) [changed: the tile and the game header show a drawn icon in place of the emoji; the blurb is only held in the list, it is not shown on the tile and was not in 1.12 either]
- [x] Offered for NBA at every level (lib/coachesCorner.ts:86)
- [x] Four scenario tabs: "0:08, no timeouts", "0:02, ball live", "0:12, they have a TO", "0:07, 58% at the line" (tabs at lines 103, 145, 187, 228; the source uses long dashes) (lib/foulUpThree.ts:103)
- [x] You play the defender on the ball: purple dot labelled "YOU, on the ball"; orange is their offense, blue your defense (lib/foulUpThree.ts:78)
- [x] The picture is a stadium LED scoreboard above the half court (no possession map here) (components/academy/FoulUpThreeGame.tsx:29)
- [x] Scoreboard cells: GAME CLOCK, SCORE (YOU and THEM), THEIR TIMEOUTS (red when they have one left), and a fourth cell that changes per scenario: "YOU LEAD BY 3", "BALL LIVE", "PENALTY 2 SHOTS", "THEIR PG FT% 58%" (components/academy/FoulUpThreeGame.tsx:78)
- [x] A scout strip titled "THEIR FIVE, who would you rather see at the line?" with five cards giving each player's shooting numbers (components/academy/FoulUpThreeGame.tsx:431)
- [x] A small shooter quality tag floats above the ball handler's starting spot, for example "their closer · 39% from deep" (components/academy/FoulUpThreeGame.tsx:402)
- [x] No opening film and no "watch the play again" button: the scene opens frozen at the decision (components/academy/FoulUpThreeGame.tsx:210)
- [x] Only two call buttons: "Foul" (on the floor, before the shot) and "Defend" (contest the three, no whistle) (components/academy/FoulUpThreeGame.tsx:136)
- [x] Foul outcome step 1: YOU step in and wrap the ball handler, an amber ring pulses and a court tag appears such as "foul, on the floor, before any shot" (components/academy/FoulUpThreeGame.tsx:254)
- [x] Foul outcome step 2: all ten players jog, one after another, into the free throw line-up with your defenders in the low spots (components/academy/FoulUpThreeGame.tsx:260)
- [x] The prompt then reads "Free throws. Your defenders take the low lane slots. Watch the second one…" (components/academy/FoulUpThreeGame.tsx:141)
- [x] Foul outcome step 3: two free throws are shot; the scoreboard flips after each one, for example "FT 1 GOOD" then "FT 2, MISSED ON PURPOSE / BOX OUT…" (components/academy/FoulUpThreeGame.tsx:280)
- [x] On the deliberate miss your center grabs the rebound with the narration "Intentional miss, your C is boxed out and waiting…" (components/academy/FoulUpThreeGame.tsx:286)
- [x] Scenario 3's foul plays a long "parade" of about 11 seconds: both free throws made, they foul you back, a timeout, a sideline inbound play and a tying three, with the scoreboard flipping at each stop (components/academy/FoulUpThreeGame.tsx:294)
- [x] Defend outcomes: a contested step-back that misses and is rebounded at the horn, a swing to the corner for a pump fake three, or a 40 foot heave that banks in (components/academy/FoulUpThreeGame.tsx:318)
- [x] The scoreboard ends on a full width result that stays up: "GAME OVER" with the final score, or "OVERTIME" (components/academy/FoulUpThreeGame.tsx:365)
- [x] Verdict tag wording: "Right call", "Defensible", "Wrong call" (lib/foulUpThree.ts:99)
- [x] Right answers by scenario: Foul, Foul, Defend, Foul (lines 109, 151, 193, 234) (lib/foulUpThree.ts:109)
- [x] The other option is "Defensible" in scenarios 1 and 4 and "Wrong call" in scenarios 2 and 3 (lines 118, 160, 200, 243) (lib/foulUpThree.ts:118)
- [x] Hint before the call: "Clock, timeouts, and who'd shoot the free throws, all three vote."; after: "Reset, or defend another lead." (lib/foulUpThree.ts:97)
- [x] Next button reads "Next →" in landscape and "Next lead →" in portrait (components/academy/FoulUpThreeGame.tsx:513)
- [x] Landscape right column before the call: scout strip, prompt, two buttons (components/academy/FoulUpThreeGame.tsx:496)
- [x] Portrait only legend: Their offense (they trail by 3), Your defense, YOU (on the ball), dashed teal = where the right call would have happened (components/academy/FoulUpThreeGame.tsx:454)

#### NBA: Attack the Closeout

- [x] Coach's Corner tile: "Attack the Closeout", basketball icon, blurb "He is running too fast to stop", opens sideways (screens/CoachesCornerScreen.tsx:114) [changed: the tile and the game header show a drawn icon in place of the emoji; the blurb is only held in the list, it is not shown on the tile and was not in 1.12 either]
- [x] Offered for NBA at every level (lib/coachesCorner.ts:92)
- [x] Only ONE scenario: a single tab "Wing catch"; tapping it just restarts the film (components/academy/AttackTheCloseoutGame.tsx:352)
- [x] You are on OFFENSE: the purple YOU dot is the shooter on the right wing; orange is your team, blue the defense (components/academy/AttackTheCloseoutGame.tsx:317)
- [x] Two chips: "Half court · plenty of shot clock" and "Ball swung to the right wing" (lib/attackTheCloseout.ts:57)
- [x] Opening film: a short hold, then the pass swings from the top to you while your defender sprints out of the paint; it freezes at the catch (components/academy/AttackTheCloseoutGame.tsx:164)
- [x] The very first time the piece opens the hold is longer (1.5 seconds instead of 0.65) so the screen has finished turning sideways before the pass happens (components/academy/AttackTheCloseoutGame.tsx:35)
- [x] Film prompt "Watch the swing… your defender was helping in the paint.", then at the freeze "You just caught it. He is sprinting at you. What is your move?" (lib/attackTheCloseout.ts:58)
- [x] "↺ watch the play again" button over the court at the freeze (components/academy/AttackTheCloseoutGame.tsx:337)
- [x] FOUR call buttons (the other NBA pieces have two or three): "Shoot the three now", "Drive to the baseline", "Drive to the middle", "Pass back to the top", each with a second line (lib/attackTheCloseout.ts:68)
- [x] Exactly one is right (Drive to the baseline) and it is deliberately not the first button (lib/attackTheCloseout.ts:65)
- [x] Taps are ignored until the freeze, and only the first tap counts (components/academy/AttackTheCloseoutGame.tsx:200)
- [x] All players move at one steady speed and the ball at one passing speed, so nothing looks rushed or slow (components/academy/AttackTheCloseoutGame.tsx:29)
- [x] Four outcomes with narration and a court note: baseline drive and short pass to "our C" for a score, a contested three that rims out, a drive into two defenders, a pass back that the top defender gets a hand on while everyone resets (components/academy/AttackTheCloseoutGame.tsx:213)
- [x] After any wrong pick the open baseline lane flashes teal three times and then stays lit, with a dashed teal ring and the label "the open side" (components/academy/AttackTheCloseoutGame.tsx:293)
- [x] Verdict tag is two way only: "Right read" or "Not this time"; there is no "Defensible" (lib/attackTheCloseout.ts:75)
- [x] Verdict headline and paragraph are written per option (four of each) (lib/attackTheCloseout.ts:78)
- [x] "COACH'S READ" label, level tabs, then the teaching text: Rookie gets one sentence; Beginner, Intermediate and Expert get that sentence plus an extra idea each (lib/attackTheCloseout.ts:99)
- [x] Rookie only: the open baseline lane is shaded teal BEFORE the pick as a hint (components/academy/AttackTheCloseoutGame.tsx:303)
- [x] Rookie, Beginner and Intermediate: player labels ("closing out", "their C", "our C", "nail", "guard", "top D") and a dashed arrow showing the defender's sprint are shown at the freeze (components/academy/AttackTheCloseoutGame.tsx:306)
- [x] Expert: all helper labels and the sprint arrow are removed; only the "YOU" label stays (components/academy/AttackTheCloseoutGame.tsx:322)
- [x] Intermediate and Expert, after the right pick: two extra arrows appear, amber for their center rotating over and teal for the short pass behind him (components/academy/AttackTheCloseoutGame.tsx:307)
- [x] These court helpers follow the level tab too: changing the tab in the verdict changes what is drawn straight away and on the next replay (components/academy/AttackTheCloseoutGame.tsx:124)
- [x] The footer button is "↺ Replay" (not Reset) and the after verdict button is "Try again →" in both layouts; both replay the same scenario, there is no next scenario (components/academy/AttackTheCloseoutGame.tsx:398)
- [x] Hint before the call: "Look at which side of you he is coming from."; after: "Replay, or try another read." (lib/attackTheCloseout.ts:61)
- [x] Screen reader support (only NBA piece that has it): the court is announced as a picture with a description of the situation (components/academy/AttackTheCloseoutGame.tsx:335)
- [x] Screen reader: each call button is marked as a button with its label, and the replay buttons have spoken labels (components/academy/AttackTheCloseoutGame.tsx:363)
- [x] Screen reader: the verdict (tag, headline and paragraph) is read out automatically when it appears (components/academy/AttackTheCloseoutGame.tsx:284)
- [x] The closing defender's label drops below his dot when he is right beside YOU so the two labels do not overlap (components/academy/AttackTheCloseoutGame.tsx:328)
- [x] Portrait only legend: Your team, Defense, YOU (with the ball), open lane (components/academy/AttackTheCloseoutGame.tsx:371)

#### Tennis: shared pattern (court renderer and the common play and verdict flow)

- [x] All four tennis pieces draw on one shared top-down court picture: your baseline on the left, the net as a vertical band in the middle with a small "NET" caption, their baseline on the right (components/academy/fields/TennisCourt.tsx:95)
- [x] The court shows the outer rectangle, both singles sidelines, both service lines, the centre service line and the centre marks on each baseline (components/academy/fields/TennisCourt.tsx:81)
- [x] Two fixed court colour sets exist: hard court (blue court on green surround) and clay (terracotta), and they do not change with the app theme (components/academy/fields/TennisCourt.tsx:39)
- [x] The court picture has rounded corners (radius 14) and clips anything outside them (components/academy/fields/TennisCourt.tsx:114)
- [x] Pieces with a scoreboard (Approach or Stay?, Serve Target) use a taller picture: an LED scoreboard strip on top and the court moved down beneath it (components/academy/fields/TennisCourt.tsx:52)
- [x] Pieces without a scoreboard (Serve +1, Pass or Lob?) use the plain court on its own (components/academy/fields/TennisCourt.tsx:102)
- [x] A row of scenario tabs (pills) sits at the top; tapping any tab at any moment, even mid-animation, cancels what is playing and restarts that scenario from its intro (components/academy/ServePlusOneGame.tsx:195)
- [x] Scenario tabs wrap onto several rows in landscape and scroll sideways in portrait (components/academy/ServePlusOneGame.tsx:346)
- [x] You are an orange dot labelled "YOU" and the other player is a blue dot with a name label; the labels travel with the dots (components/academy/ServePlusOneGame.tsx:330)
- [x] The ball is a small yellow tennis ball with two white seam curves, and it swells slightly at the top of a lofted shot (components/academy/ServePlusOneGame.tsx:442)
- [x] A prompt box shows the situation text, with key phrases in bold amber, and a smaller grey hint line under it (components/academy/ServePlusOneGame.tsx:354)
- [x] The choice buttons are all the same orange (on purpose, so colour cannot leak the answer), each with a title and a small subtitle (components/academy/ServePlusOneGame.tsx:507)
- [x] Choice buttons are greyed to 40 percent and cannot be tapped until the intro has finished, and again once a choice is made (components/academy/ServePlusOneGame.tsx:362)
- [x] Choosing an option gives one medium haptic tap (components/academy/ServePlusOneGame.tsx:202)
- [x] The consequence then plays as a timed animation on the court: dashed shot paths, moving players, fading trail dots behind a running player, and outcome labels written on the court (components/academy/ServePlusOneGame.tsx:113)
- [x] A coloured ring bursts outward (about 0.6 seconds) where a ball finishes (components/academy/ServePlusOneGame.tsx:462)
- [x] A right call gets a small celebration at the ball: two expanding green rings plus eight green sparks (components/academy/ServePlusOneGame.tsx:464)
- [x] On a wrong call (and most "defensible" calls) a dashed teal marker showing the better choice appears about half a second after the outcome, never at the same instant; the code marks this delay as owner-driven, do not change (components/academy/ServePlusOneGame.tsx:31)
- [x] The verdict card appears when the animation reaches its end point and replaces the choice buttons (components/academy/ServePlusOneGame.tsx:382)
- [x] Verdict card line 1: a coloured tag reading "Right call" (green), "Defensible" (amber) or "Wrong call" (red) (lib/servePlusOne.ts:43)
- [x] Verdict card line 2: a bold title written for the option you picked in this scenario (components/academy/ServePlusOneGame.tsx:385)
- [x] Verdict card line 3: a paragraph explaining what happened with the option you picked; this paragraph is the same at every level (components/academy/ServePlusOneGame.tsx:386)
- [x] Verdict card line 4: a small capital label "COACH'S READ" (components/academy/ServePlusOneGame.tsx:387)
- [x] Verdict card line 5: four level tabs, Rookie, Beginner, Intermediate, Expert, which the user can tap inside the piece (components/academy/ServePlusOneGame.tsx:388)
- [x] Verdict card line 6: the Coach's Read paragraph, written once per scenario and per level; it changes immediately when a level tab is tapped and does not depend on which option was picked (components/academy/ServePlusOneGame.tsx:389)
- [x] The level shown first is the app-wide level; changing it here is local to this piece (it is not saved back), it sticks while moving between scenarios, and it returns to the app level next time the piece is opened (components/academy/ServePlusOneGame.tsx:95)
- [x] The app's "kid" level is shown as "Rookie" and is mapped to the "rookie" text in the tennis data (components/academy/ServePlusOneGame.tsx:108)
- [x] After the verdict two buttons appear: "↺ Reset" (replays the same scenario from its intro) and a filled orange Next button (components/academy/ServePlusOneGame.tsx:394)
- [x] Reset is only offered after the verdict; before that the only way to restart is to tap a scenario tab (components/academy/ServePlusOneGame.tsx:395)
- [x] Next moves to the following scenario and wraps from the last one back to the first; there is no "all done" screen, no score, no streak, no points (components/academy/ServePlusOneGame.tsx:197)
- [x] Landscape (the normal view, since the host locks landscape): court on the left, a scrolling right column with the prompt and buttons before the call and the verdict after, and Reset plus Next pinned at the bottom of that column (components/academy/ServePlusOneGame.tsx:399)
- [x] Portrait fallback layout also exists: one scrolling column of tabs, court, legend, prompt, then buttons or verdict (components/academy/ServePlusOneGame.tsx:412)
- [x] Pinch to zoom on the court (two fingers, with the "pinch to zoom" hint) comes from the shared landscape shell, so it is available in landscape only (components/FieldEngine.tsx:610)
- [x] Words drawn on the court are part of the picture (bold Space Grotesk with a dark outline), so they do not follow the phone's text size setting and are not read by screen readers (components/academy/ServePlusOneGame.tsx:431)
- [x] Words on the court are nudged sideways so they never run off the left or right edge (components/academy/ServePlusOneGame.tsx:36)
- [x] None of the four tennis pieces sets any accessibility label or role, or any text scaling limit, on its buttons (components/academy/ServePlusOneGame.tsx:362) [changed: the choice buttons, Reset and Next now carry screen reader roles and labels; no text scaling limits apart from the level tab labels shrinking a little to fit]
- [x] All tennis wording is hard-coded English inside the four data files; nothing comes from lib/strings.ts and there is no Spanish version (lib/servePlusOne.ts:46)
- [x] Nothing is remembered between app opens, nothing depends on the date, and there is no Pro check anywhere in the tennis pieces: every scenario is free (components/academy/ServePlusOneGame.tsx:93)
- [x] No points are awarded, no daily streak is recorded and no "happy moment" is marked by any tennis piece (components/academy/ServePlusOneGame.tsx:303)

#### Tennis: Approach or Stay?

- [x] Five scenario tabs: "Backhand corner", "Stranded wide", "Not that short", "Break point", "Camped deep (clay)" (lib/approachOrStay.ts:62)
- [x] An LED stadium scoreboard above the court shows four cells: "POINT SCORE (YOU FIRST)" in yellow, "GAMES", "SETS", and a fourth cell that is either "SURFACE" (HARD or CLAY) or a red warning such as "BREAK POINT, ON YOUR SERVE" (components/academy/ApproachOrStayGame.tsx:543)
- [x] The court is repainted terracotta for the two clay scenarios ("Not that short" and "Camped deep (clay)") (components/academy/ApproachOrStayGame.tsx:376)
- [x] Intro animation (about 1.1 seconds): the short ball arcs in from the opponent along a faint dashed path and you step to the contact point; buttons unlock when it lands (components/academy/ApproachOrStayGame.tsx:185)
- [x] A text tag under the opponent describes where he is, for example opponent in the backhand corner or camped 4m deep; it disappears once you choose (components/academy/ApproachOrStayGame.tsx:177)
- [x] A "contact height" chip appears at your contact point when the intro ends: a mini gauge with a "net cord" line and a green ball above it labelled "contact ABOVE the net", or a red ball below it labelled "contact BELOW the cord"; it disappears once you choose (components/academy/ApproachOrStayGame.tsx:488)
- [x] The prompt box shows the scenario's intro paragraph with bold amber phrases (lib/approachOrStay.ts:66)
- [x] Hint line before the call: "Contact height + real depth + where he's standing." (components/academy/ApproachOrStayGame.tsx:29)
- [x] Four choice buttons with subtitles: "Approach down the line" (follow it in, cover the line), "Approach crosscourt" (hit the angle, come in behind it), "Stay back" (reset, keep the baseline), "Drop shot" (make him run the runway) (components/academy/ApproachOrStayGame.tsx:394)
- [x] While the outcome plays, the prompt text changes step by step to narrate it, for example "You take it early, drive it down the line… and follow it in.", then "He scrambles for it, watch the race…", then "Floats up, volley." (components/academy/ApproachOrStayGame.tsx:219) [changed: the long dashes in these narration lines are now full stops, commas or colons, for example "He scrambles for it. Watch the race…" and "Floats up: volley."]
- [x] A wrong approach draws a red shaded, dashed lane showing the corridor his passing shot used, plus a pink dashed path for his shot (components/academy/ApproachOrStayGame.tsx:255)
- [x] The opponent leaves fading blue trail dots as he runs (components/academy/ApproachOrStayGame.tsx:359)
- [x] A drop shot shows two small pale bounce rings where the ball dies (components/academy/ApproachOrStayGame.tsx:318)
- [x] An outcome label is written on the court at the end, for example "put away", "passed clean", "double bounce", coloured green, amber or pink by result (components/academy/ApproachOrStayGame.tsx:268)
- [x] "Stay back" on the "Camped deep (clay)" scenario has an extra beat: he ambles over, pushes you back, and a second label "pinned back, the moment is gone" appears (components/academy/ApproachOrStayGame.tsx:303)
- [x] At the verdict the scoreboard dims, flips to one big message (for example "POINT YOU", "PASSED", "RESET", "BREAK SAVED") on a green, amber or red screen, then pulses; some results add a small "SCORE NOW" line with the new score (components/academy/ApproachOrStayGame.tsx:211)
- [x] Long scoreboard messages (over 12 characters) are drawn in a smaller size so they fit (components/academy/ApproachOrStayGame.tsx:531)
- [x] Reveal on a wrong call (and on a defensible "Stay back" or "Drop shot"): a dashed teal road showing the right shot with a caption, plus a dashed teal ring where you should stand afterwards, captioned "…then stand here" or the scenario's own wording (components/academy/ApproachOrStayGame.tsx:150)
- [x] The verdict card follows the shared layout: tag, title, what-happened paragraph, "COACH'S READ" label, level tabs, level paragraph (components/academy/ApproachOrStayGame.tsx:420) [changed: the tag text is now shown in capitals]
- [x] The Coach's Read has four versions per scenario (rookie, beginner, intermediate, expert) in the data file (lib/approachOrStay.ts:89)
- [x] After the verdict the prompt changes to "Height, depth, his feet, three checks, one call." with the hint "Reset, or take another short ball."; this box is shown in portrait only, because landscape replaces it with the verdict (components/academy/ApproachOrStayGame.tsx:164)
- [x] A legend shows coloured dots for "You", "Opponent" and "Ball" plus the line "teal = the right call · red lane = the corridor you left open"; in landscape it sits at the bottom of the right column in both states (components/academy/ApproachOrStayGame.tsx:411)
- [x] After the verdict: "↺ Reset" plus "Next scenario →" in portrait, or "Next →" pinned in the landscape footer (components/academy/ApproachOrStayGame.tsx:427)
- [x] Next wraps from the fifth scenario back to the first (components/academy/ApproachOrStayGame.tsx:192)

#### Tennis: Serve Target

- [x] Five scenario tabs: "Deep, shading the T", "Cheating wide", "Crowding a 2nd serve", "Break point, he knows", "15 to 40, second serve" (the last two use long dashes in the app's own text) (lib/serveTarget.ts:46)
- [x] LED scoreboard above the court shows "POINT SCORE (YOU FIRST)", "GAMES", "SERVE" (1ST SERVE or 2ND SERVE) and a note cell: "SURFACE HARD", or a red warning such as "RETURNER CROWDING", "BREAK POINT 75% WIDE TODAY", "BREAK POINTS TWO" (components/academy/ServeTargetGame.tsx:400)
- [x] There is no intro animation: the scene is ready and the buttons are live as soon as the scenario opens (components/academy/ServeTargetGame.tsx:125)
- [x] Before the call the court shows the service box you are aiming into, lightly highlighted (components/academy/ServeTargetGame.tsx:174)
- [x] Before the call a blue wedge (the returner's "reach fan") shows what his feet can cover, with a caption such as his reach parked over the T or camped on the wide ball (components/academy/ServeTargetGame.tsx:197)
- [x] The other player is labelled "returner"; the ball waits beside you at the baseline (components/academy/ServeTargetGame.tsx:249)
- [x] The prompt shows the scenario's intro with bold amber phrases; hint line starts "Read his feet first" and says the fan is what they can cover (components/academy/ServeTargetGame.tsx:35)
- [x] Up to four choice buttons in capitals with subtitles: "SERVE WIDE", "SERVE DOWN THE T", "SERVE AT THE BODY", "HEAVY KICK SERVE" (components/academy/ServeTargetGame.tsx:41)
- [x] "HEAVY KICK SERVE" is only offered in the two second-serve scenarios ("Crowding a 2nd serve" and "15 to 40, second serve"); the other three scenarios show three buttons (components/academy/ServeTargetGame.tsx:283)
- [x] After a pick the serve flies to its bounce (about 0.6 seconds), leaves a small bounce ring, then carries on past the bounce to where it reaches the returner (components/academy/ServeTargetGame.tsx:219)
- [x] As the ball reaches him the reach fan changes shape: it shrinks when he is jammed, tightens when the ball is inside his reach, or stretches, turns amber and goes dashed when he has to lunge (components/academy/ServeTargetGame.tsx:193)
- [x] The fan caption is then replaced by one of three notes: "on his body, no swing room", "inside his reach, he swings in balance", "outside his reach, he's lunging" (components/academy/ServeTargetGame.tsx:94)
- [x] His reply then flies back along a dashed path (green tint if your call was right, pink otherwise), both players move to their finishing spots, and an outcome label is written on the court (components/academy/ServeTargetGame.tsx:228)
- [x] Two options in "15 to 40, second serve" are double faults: the serve stops at its landing spot with a red X and red pulse, a label such as "LONG, double fault" or "NET, double fault", no rally, and the verdict arrives after about one second (components/academy/ServeTargetGame.tsx:215)
- [x] At the verdict the scoreboard flips to one big message (for example "POINT YOU", "ACE", "JAMMED", "BROKEN", "NEUTRAL") with a "SCORE NOW" line when the score changed (components/academy/ServeTargetGame.tsx:261)
- [x] The verdict appears about 2 seconds after a normal serve; the teal reveal follows about half a second later (components/academy/ServeTargetGame.tsx:112)
- [x] Reveal after a right call: a dashed teal rectangle marks the "+1 zone", the open court your serve created for the next shot (components/academy/ServeTargetGame.tsx:183)
- [x] Reveal after a wrong or defensible call: the teal zone of the best serve with its caption (for example "+1 into the open court"), plus a dashed teal ring where the best serve would have landed (components/academy/ServeTargetGame.tsx:188)
- [x] The verdict card follows the shared layout: tag, title, what-happened paragraph, "COACH'S READ" label, level tabs, level paragraph (components/academy/ServeTargetGame.tsx:307) [changed: the tag text is now shown in capitals]
- [x] After the verdict the prompt box stays on screen (in both layouts) and changes to "You're not serving for an ace, you're serving for the geometry." with the hint "Reset, or serve the next point." (components/academy/ServeTargetGame.tsx:325)
- [x] Legend: dots for "You", "Returner", "Ball"; a blue square "Reach fan" explained as what his feet cover before the bounce; a dashed teal square "Teal = the +1 zone the right serve opens"; and a faint line saying the serve carries PAST the bounce and where it reaches him is the read (components/academy/ServeTargetGame.tsx:297)
- [x] After the verdict: "↺ Reset" plus "Next point →" in portrait, or "Next →" pinned in the landscape footer; Next wraps from the fifth scenario to the first (components/academy/ServeTargetGame.tsx:342)
- [x] The court here is always the blue hard court (components/academy/ServeTargetGame.tsx:266)

#### Tennis: Serve +1

- [x] Four scenario tabs: "Stranded wide", "Sprinting home", "Great serve, dead geometry", "You're the gassed one" (lib/servePlusOne.ts:74)
- [x] No scoreboard; instead three small rounded stat chips describe the point, for example "Serve: wide, 1st", "Return: floaty, short", "His trail: outside the sideline", with the value part highlighted (components/academy/ServePlusOneGame.tsx:349)
- [x] In landscape the stat chips sit at the top of the right column and are only shown before the verdict; in portrait they sit above the court all the time (components/academy/ServePlusOneGame.tsx:407)
- [x] Intro animation (about 1 second): the return arcs in to your contact point and everything freezes; a caption "ball 3, your call" appears there and the buttons unlock (components/academy/ServePlusOneGame.tsx:189)
- [x] The core clue is the "recovery trail": a row of still dots, oldest faintest and newest brightest, showing where the returner has been, with a caption such as "his sprint, flying back" or "already home" (components/academy/ServePlusOneGame.tsx:178)
- [x] In "You're the gassed one" the trail is yours: orange dots with the caption "YOUR trail, dragged wide" (components/academy/ServePlusOneGame.tsx:176)
- [x] In "Great serve, dead geometry" a small ring with a leader line and the words "return landed HERE" marks where his deep return bounced (components/academy/ServePlusOneGame.tsx:182)
- [x] Hint line before the call: "Read the trail, not the ball." (lib/servePlusOne.ts:59)
- [x] Three choice buttons with subtitles: "Hit open court" (the space he left), "Hit behind him" (reverse him mid-sprint), "Reset deep middle" (buy a new ball) (lib/servePlusOne.ts:47)
- [x] The moment you choose, the clue captions fade to 25 percent so the outcome stands out (components/academy/ServePlusOneGame.tsx:206)
- [x] The prompt switches to a short narration for the option picked, for example "Ball three, into the space…" (lib/servePlusOne.ts:54)
- [x] On a wrong call the prompt reads "He read it off your strings…" and then "He beat the ball there…"; these are racquet strings in the story text, not the app's translation file (components/academy/ServePlusOneGame.tsx:249)
- [x] "Reset deep middle" flies a visibly taller arc with a caption "high & heavy, margin" at its peak (components/academy/ServePlusOneGame.tsx:244)
- [x] A right "Hit behind him" shows the returner overrunning, a caption "plants, reverses", then the celebration (components/academy/ServePlusOneGame.tsx:258)
- [x] A wrong call shows his counter shot coming back with the labels for the result and "into YOUR open court" (components/academy/ServePlusOneGame.tsx:280)
- [x] Two "hero ball" misses ("Hit behind him" in the third scenario, "Hit open court" in the fourth) show a red X where the ball died, a result label, a written cause line (for example launched from 2m back, below net height), and their own narration (components/academy/ServePlusOneGame.tsx:231)
- [x] On the third scenario's hero miss the "return landed HERE" ring also pulses red to show why the swing was uphill (components/academy/ServePlusOneGame.tsx:233)
- [x] Reveal on wrong or defensible calls: a dashed teal ring where the better third shot would have finished, half a second after the outcome (components/academy/ServePlusOneGame.tsx:318)
- [x] The verdict card follows the shared layout: tag, title, what-happened paragraph, "COACH'S READ" label, level tabs, level paragraph (components/academy/ServePlusOneGame.tsx:387) [changed: the tag text is now shown in capitals]
- [x] After the verdict the prompt becomes "Moving man? Hit behind him. Parked man? Hit space, or reset." with the hint "Reset, or play the next +1."; shown in portrait only, because landscape replaces the prompt with the verdict (lib/servePlusOne.ts:61)
- [x] Legend: dots for "You (served)" and "Returner", then "● fading dots = his recovery trail" and, in teal, "dashed teal ring = the better +1" (components/academy/ServePlusOneGame.tsx:376)
- [x] In landscape the legend sits in a reserved strip under the court (not in the right column), so the court never changes size between states (components/academy/ServePlusOneGame.tsx:406)
- [x] A teaching paragraph is shown before the call, under the buttons: it says the third shot is tennis's RPO and tells you to watch his recovery trail, with bold phrases (lib/servePlusOne.ts:62)
- [x] A small footnote with statistics (first serves set up an attacking +1 on about 58 percent of points, second serves about 23 percent) is shown at the bottom: always in portrait, and under the verdict in landscape (lib/servePlusOne.ts:63)
- [x] After the verdict: "↺ Reset" plus "Next +1 →" in both layouts; Next wraps from the fourth scenario to the first (components/academy/ServePlusOneGame.tsx:396)

#### Tennis: Pass or Lob?

- [x] Four scenario tabs: "Shading the line", "Leaning crosscourt", "Crowding the net", "Parked at the service line" (lib/passOrLob.ts:69)
- [x] Three stat chips per scenario, for example "Distance: 1.2m off the net" and "His lean: shading YOUR line", with the value part highlighted; in landscape they show only before the verdict (components/academy/PassOrLobGame.tsx:309)
- [x] Intro animation (about 1 second): the prompt reads "He's coming in off the short ball…", his approach shot pushes you to your corner and he runs in to the net leaving fading trail dots (lib/passOrLob.ts:60)
- [x] When the intro ends the prompt changes to the scenario's own paragraph, the clue drawings appear and the buttons unlock (components/academy/PassOrLobGame.tsx:175)
- [x] Clue 1: an amber shaded wedge behind him labelled "smash zone", the area where a lob gets smashed (components/academy/PassOrLobGame.tsx:408)
- [x] Clue 2: a blue dashed circle around him showing his volley reach; it is bigger the closer he stands to the net and is cut off at the net so it never shows on your side (components/academy/PassOrLobGame.tsx:410)
- [x] Clue 3: a white measuring bracket from the net to him with his distance written on it, for example "1.2m off the net" or "6.4m off the net" (components/academy/PassOrLobGame.tsx:421)
- [x] Clue 4: two faint dashed lines from you to his baseline, labelled "line lane" and "cross lane" (components/academy/PassOrLobGame.tsx:424)
- [x] The other player is labelled "net player" (components/academy/PassOrLobGame.tsx:296)
- [x] Hint line before the call: "Distance says lob or not; lean says which lane." (lib/passOrLob.ts:62)
- [x] Three choice buttons with subtitles: "Pass crosscourt" (the long diagonal lane), "Pass down the line" (the short straight lane), "Throw the lob" (over the top) (lib/passOrLob.ts:48)
- [x] The moment you choose, the clue drawings fade (shapes to 16 percent, their labels to 20 percent) but stay on the court (components/academy/PassOrLobGame.tsx:34)
- [x] The prompt switches to a short narration, for example "You rip it crosscourt…" or "You throw it up and over…" (lib/passOrLob.ts:54)
- [x] A lob flies a tall arc and the ball swells; a good lob shows "He's backpedaling…" and lands behind him, a bad one shows him stepping back and "He's under it, SMASH." (components/academy/PassOrLobGame.tsx:227)
- [x] A pass into his reach is stopped at his racquet with a red burst and a "cut off" label, the prompt reads "On his strings, punch volley…" (racquet strings in the story text, not the translation file), and his volley goes into your open court (components/academy/PassOrLobGame.tsx:254)
- [x] A pass through an open lane shows his lunge coming up short, a burst and an outcome label such as "through the cross lane" (components/academy/PassOrLobGame.tsx:269)
- [x] Reveal on wrong or defensible calls, half a second after the outcome: a dashed teal ring at the best shot's finish with the caption "over the top was open" or "the open lane was here" (components/academy/PassOrLobGame.tsx:213)
- [x] The verdict card follows the shared layout: tag, title, what-happened paragraph, "COACH'S READ" label, level tabs, level paragraph (components/academy/PassOrLobGame.tsx:348) [changed: the tag text is now shown in capitals]
- [x] After the verdict the prompt becomes "Distance picks pass or lob; the lean picks the lane." with the hint "Reset, or defend the next net rush."; shown in portrait only, because landscape replaces the prompt with the verdict (lib/passOrLob.ts:61)
- [x] Legend: dots for "You (baseline)" and "Net player", then coloured lines "blue circle = his volley reach", "amber arc = his smash zone (lobs die inside it)", "dashed teal = the read you missed" (components/academy/PassOrLobGame.tsx:335)
- [x] In landscape the legend sits in a reserved strip under the court (about three compact rows) (components/academy/PassOrLobGame.tsx:81)
- [x] A teaching paragraph is shown before the call, under the buttons: net players win about 69 percent of these, and your two reads are his distance from the net and his lean (lib/passOrLob.ts:64)
- [x] A small footnote with statistics (overheads win about 81 percent, about 21 percent of first passes are clean winners) is shown at the bottom: always in portrait, and under the verdict in landscape (lib/passOrLob.ts:65)
- [x] After the verdict: "↺ Reset" plus "Next net rush →" in portrait or "Next rush →" in the landscape footer; Next wraps from the fourth scenario to the first (components/academy/PassOrLobGame.tsx:357)

#### Golf: shared pattern (all four golf pieces)

Representative file: components/academy/GoOrLayGame.tsx. Sucker Pin, The Pinch and Escape or Hero? were read in full and follow the same structure unless their own section says otherwise.

- [x] Quoted on-screen wording in the golf sections has long dashes swapped for commas; the app copy itself uses long dashes in many chips, labels and verdicts (lib/goOrLay.ts:75) [changed: wording typed inside the four golf screen files (legend lines such as "Oval: where misses land") has had its long dashes replaced; the wording in the lib data files is untouched and still has them]
- [x] Each golf piece paints its own hole picture, a 680 by 420 scene with tree clumps, fairway, hazards, layered green, cup and orange flag; there is no shared golf drawing file (components/academy/GoOrLayGame.tsx:17)
- [x] The only shared imports are the chrome: scenario tabs, level tabs, Next button and the landscape shell; the GolfHole drawing in FieldEngine is not used by any of the four (components/academy/GoOrLayGame.tsx:10) [changed: the pieces now also take the shared result tag, Reset button, card and text parts from the 2.0 kit; the hole drawings are still their own]
- [x] Scenario tabs across the top, one pill per scenario, wrapping onto more rows in landscape (components/academy/GoOrLayGame.tsx:267)
- [x] Tapping a tab at any time, even mid-animation, cancels the animation and loads that scenario fresh (components/academy/GoOrLayGame.tsx:101)
- [x] Row of small "LABEL: VALUE" situation chips, with warning values shown in red (components/academy/GoOrLayGame.tsx:272)
- [x] Prompt box with the scenario question; key phrases show in amber bold (the data marks them with b tags, which are converted and never shown raw) (components/academy/GoOrLayGame.tsx:64)
- [x] Prompt text changes through the play: the question before the call, a short narration while the ball is moving, a one-line lesson once the verdict shows (components/academy/GoOrLayGame.tsx:277)
- [x] Smaller hint line under the prompt, one wording before the call and a "Reset, or try another ..." wording after (components/academy/GoOrLayGame.tsx:281)
- [x] Choice buttons stacked in a column, each with a bold capital title and a smaller subtitle (components/academy/GoOrLayGame.tsx:287)
- [x] All choice buttons are the same accent colour on purpose, so colour never gives away the answer (components/academy/GoOrLayGame.tsx:379)
- [x] Buttons work once: one tap locks all of them (dimmed to 40 percent while the shot plays), then they are replaced by the verdict (components/academy/GoOrLayGame.tsx:288)
- [x] Medium haptic bump on every call (components/academy/GoOrLayGame.tsx:115)
- [x] After a call the reading labels on the hole fade to about a quarter strength so the outcome owns the picture (components/academy/GoOrLayGame.tsx:133)
- [x] The shot plays as a frame-by-frame animation (requestAnimationFrame, one loop, cancelled on reset, tab change and on leaving the piece) (components/academy/GoOrLayGame.tsx:120)
- [x] The white ball arcs to its landing spot and swells mid flight to suggest height (components/academy/GoOrLayGame.tsx:219)
- [x] Landing marks: an expanding ring in the grade colour (teal good, amber ok, red bad) (components/academy/GoOrLayGame.tsx:237)
- [x] Water landings instead show three staggered pale blue splash rings and a "SPLASH" label (components/academy/GoOrLayGame.tsx:225)
- [x] After the outcome a teal dashed "ghost" shows the better choice on the hole, with a short teal label (components/academy/GoOrLayGame.tsx:246)
- [x] Legend explaining the symbols, shown under the hole in portrait (components/academy/GoOrLayGame.tsx:296)
- [x] In landscape the legend sits in a strip under the hole whose height is always reserved, so the picture never changes size between states (components/academy/GoOrLayGame.tsx:75)
- [x] The verdict card appears by itself when the animation reaches its reveal point; no extra tap is needed (components/academy/GoOrLayGame.tsx:124)
- [x] The verdict card is each piece's own copy, not the shared VerdictCard component, so a restyle of the shared card will not reach golf (components/academy/GoOrLayGame.tsx:308) [changed: still each piece's own card, but it is now built from the shared 2.0 Card and result tag, so a restyle of those parts does reach golf]
- [x] Verdict card part 1: a coloured tag reading "Right call" (green), "Defensible" (amber) or "Wrong call" (red); three grades, not just right or wrong (components/academy/GoOrLayGame.tsx:311) [changed: the tag text is now shown in capitals]
- [x] Verdict card part 2: a bold title specific to the option that was picked (components/academy/GoOrLayGame.tsx:313)
- [x] Verdict card part 3: a paragraph explaining the option that was picked; this text is the same at every level (components/academy/GoOrLayGame.tsx:314)
- [x] Verdict card part 4: a small "COACH'S READ" label (components/academy/GoOrLayGame.tsx:315)
- [x] Verdict card part 5: level tabs Rookie, Beginner, Intermediate, Expert; tapping one swaps the Coach's Read text straight away (components/academy/GoOrLayGame.tsx:316)
- [x] Verdict card part 6: the Coach's Read paragraph for the chosen level; one text per scenario per level, the same whichever option was picked (components/academy/GoOrLayGame.tsx:317)
- [x] The level tabs start on the app's current level (components/academy/GoOrLayGame.tsx:87)
- [x] The app level "kid" is shown as Rookie and reads the data's "rookie" text (components/academy/GoOrLayGame.tsx:92)
- [x] A level picked inside the piece is kept while moving between scenarios, is not saved back to the app setting, and resets when the piece is reopened (components/academy/GoOrLayGame.tsx:101)
- [x] Level changes only the Coach's Read text: same scenarios, same tabs, same labels, nothing hidden or simplified at any level (components/academy/GoOrLayGame.tsx:91)
- [x] The level tabs and Coach's Read can only be reached after making a call; there is no way to read them beforehand (components/academy/GoOrLayGame.tsx:308)
- [x] "↺ Reset" button, shown only after the verdict, replays the same scenario from the start (components/academy/GoOrLayGame.tsx:351)
- [x] Next button (filled accent colour), shown only after the verdict, goes to the next scenario and wraps from the last back to the first; there is no "all done" screen (components/academy/GoOrLayGame.tsx:103)
- [x] Portrait layout: tabs, chips, hole, legend, prompt, then buttons or verdict, then Reset and Next, in one scrolling column (components/academy/GoOrLayGame.tsx:342)
- [x] Landscape layout (the normal one, since GameHost locks landscape): hole on the left with pinch zoom, right column shows chips, prompt and buttons before the call, then prompt and verdict after (the chips disappear) (components/academy/GoOrLayGame.tsx:334)
- [x] In landscape Reset and Next sit in a pinned footer row under the scrolling right column, with Next stretched to fill the row (components/academy/GoOrLayGame.tsx:322)
- [x] In landscape the level tabs use the compact size and prompt, hint, button and legend text are one step smaller (components/academy/GoOrLayGame.tsx:316) [changed: the level tabs are now the compact size in portrait as well]
- [x] No scoring of any kind: no rank points, no streak, no daily streak mark, no rating prompt "happy moment", no tally of right answers (components/academy/GoOrLayGame.tsx:113)
- [x] Nothing is remembered between opens: the piece always starts on the first tab with no call made (components/academy/GoOrLayGame.tsx:84)
- [x] Nothing depends on the date and there is no Pro check inside the piece (components/academy/GoOrLayGame.tsx:77)
- [x] Outcomes are fixed, not random: the same choice always lands in the same authored spot (lib/goOrLay.ts:85)
- [x] All wording is hard-coded English in each piece's lib data file; nothing comes from lib/strings.ts and there is no Spanish version (lib/goOrLay.ts:62)
- [x] No accessibility labels or roles on the buttons or the hole picture, and no font scaling limits are set (components/academy/GoOrLayGame.tsx:287) [changed: the choice buttons, scenario tabs, level tabs, Reset and Next now have screen reader roles and labels; the hole picture still has none; level tab labels now shrink to fit their pill]
- [x] Labels on the hole are drawn text at fixed sizes (about 8.5 to 12) that do not follow the phone's text size setting (components/academy/GoOrLayGame.tsx:48)
- [x] No intro or how-to-play screen and no loading state; the piece opens straight on scenario one ready for a call (components/academy/GoOrLayGame.tsx:85)

#### Golf: Go or Lay?

- [x] Four scenario tabs: "Open front", "Forced carry 238", "The pinched neck", "Match play: he's wet" (lib/goOrLay.ts:70)
- [x] Three choices: "GO FOR THE GREEN" (3-wood, all carry), "LAY UP CLOSE" (mid-iron, get near the green), "LAY UP TO 100" (the "full wedge" number) (lib/goOrLay.ts:50)
- [x] Three or four situation chips per tab, for example YOUR BALL, CONDITIONS, 3-WOOD CARRY, WATER CLEARS AT, MATCH, OPPONENT (lib/goOrLay.ts:71)
- [x] Three dashed white ovals on the hole, one per choice, showing where the misses land (components/academy/GoOrLayGame.tsx:205)
- [x] A dark "E x.xx" bubble above each oval giving expected strokes to hole out (components/academy/GoOrLayGame.tsx:208)
- [x] A small caption under most ovals such as "leaves ~45", "leaves 100" or "mostly wet" (components/academy/GoOrLayGame.tsx:209)
- [x] Dashed carry arcs with labels: amber "your 3-wood carry: 232" and, when there is water, a pale blue "CARRY 238" style arc for the distance needed (components/academy/GoOrLayGame.tsx:198)
- [x] Water is a bean-shaped pond with ripples that cuts the fairway, labelled "water" (components/academy/GoOrLayGame.tsx:164)
- [x] The pinched neck tab adds two bunkers and the label "the neck, sand both sides" (components/academy/GoOrLayGame.tsx:172)
- [x] "N to the flag" label over the green and a "you" label over the ball (components/academy/GoOrLayGame.tsx:184)
- [x] The match play tab shows the opponent's purple ball in the pond labelled "OPP, wet" (components/academy/GoOrLayGame.tsx:188)
- [x] On a call the chosen oval brightens while the other ovals and labels fade (components/academy/GoOrLayGame.tsx:204)
- [x] Ball flight takes about 1.1 seconds; a splash adds a 0.7 second pause (components/academy/GoOrLayGame.tsx:35)
- [x] After a splash a penalty ball appears short of the water labelled "drop, hitting 4" with its own ring (components/academy/GoOrLayGame.tsx:231)
- [x] Result banner drawn on the hole, top left, for example "27 YDS OUT, CHIPPING" or "SPLASH, DROP, HITTING 4", outlined teal, red or grey by grade (components/academy/GoOrLayGame.tsx:241)
- [x] Ghost reveal: a teal dashed oval on the better zone with its own teal E bubble and a label such as "55 yds closer, E 2.78" (components/academy/GoOrLayGame.tsx:252)
- [x] The verdict appears about 0.4 seconds after the banner, at the same moment as the ghost (components/academy/GoOrLayGame.tsx:109)
- [x] Prompt while the ball flies: "Committed. The 3-wood is out…", "Smart club out, hugging the trouble line…" or "Wedge-number layup…" (lib/goOrLay.ts:56)
- [x] Prompt after the verdict: "The lesson lives in the ovals: where do the misses go?" (lib/goOrLay.ts:64)
- [x] Hint before the call: "The E bubbles are expected strokes to hole out from each zone."; after: "Reset, or try another second shot." (lib/goOrLay.ts:62)
- [x] Legend items: Your ball, Water, Sand, "E 2.92 = expected strokes to hole out from that spot", "flat lie · calm air", "Oval, where misses land", "Ghost = the better zone" (components/academy/GoOrLayGame.tsx:300)
- [x] Portrait Next label is "Next second shot →"; landscape shortens it to "Next →" (components/academy/GoOrLayGame.tsx:352)
- [x] Coach's Read: four level texts for each of the four scenarios, 16 in total, all present (lib/goOrLay.ts:103)
- [x] Each of the 12 option results has its own verdict title and body (lib/goOrLay.ts:87)
- [x] The right answer moves by tab: Go, Lay up close, Lay up to 100, Lay up close, so no button is always right (lib/goOrLay.ts:181)

#### Golf: Sucker Pin

- [x] Five scenario tabs: "Green light", "Tucked behind sand", "Rough + wind at water", "Front pin, deep bunker", "Match play: must-win" (lib/suckerPin.ts:79)
- [x] Four choices: "AIM AT FLAG" (pin seeker), "AIM CENTER" (middle of the green), "AIM FAT SIDE" (away from the trouble), "TAKE MORE CLUB" (one club longer) (lib/suckerPin.ts:59)
- [x] Top-down green picture: layered green, flag at that tab's pin position, bunkers labelled "sand", pond labelled "water" (components/academy/SuckerPinGame.tsx:139)
- [x] A short strip of fairway below the green with two break marks, showing the shot is longer than the picture (components/academy/SuckerPinGame.tsx:126)
- [x] "N yds" and "you" labels beside the ball at the bottom (components/academy/SuckerPinGame.tsx:230)
- [x] Before the call an amber crosshair aim marker and a dashed white miss oval both sit on the middle of the green (components/academy/SuckerPinGame.tsx:163)
- [x] The wind tab shows a white arrow labelled "wind, toward the water" (components/academy/SuckerPinGame.tsx:155)
- [x] The wind tab also shows a visibly bigger oval with the note "rough + wind: the oval GREW" (components/academy/SuckerPinGame.tsx:232)
- [x] The match play tab shows the opponent's purple ball near the hole labelled "OPP, 8 ft" (components/academy/SuckerPinGame.tsx:150)
- [x] Teaching sequence step 1: on a call the aim marker slides to the chosen target first, about half a second (components/academy/SuckerPinGame.tsx:161)
- [x] Step 2: the whole oval then slides to re-centre on the marker (components/academy/SuckerPinGame.tsx:162)
- [x] With wind, the oval lands off the marker; a dashed line and the label "wind pushed the pattern" show the push (components/academy/SuckerPinGame.tsx:167)
- [x] Step 3: four faded balls appear inside the oval with the label "faded balls = other days, same swing" (components/academy/SuckerPinGame.tsx:178)
- [x] Step 4: today's ball flies for one second and lands (components/academy/SuckerPinGame.tsx:184)
- [x] A ball finishing on the green gets a dashed line to the hole and an "N ft putt" label, the feet worked out from the drawing (components/academy/SuckerPinGame.tsx:208)
- [x] A ball finishing off the green adds "off the green, chipping" (components/academy/SuckerPinGame.tsx:209)
- [x] A ball in sand shows "in the sand" (components/academy/SuckerPinGame.tsx:196)
- [x] The short-sided sand case adds two dashed fan lines to the hole and "SHORT-SIDED, ≈N ft of green to land on" (components/academy/SuckerPinGame.tsx:201)
- [x] A ball in water shows splash rings and "SPLASH, hitting 4" (components/academy/SuckerPinGame.tsx:192)
- [x] Front pin tab reveal: a dashed arc on the short edge of the oval, red with "your SHORT TAIL, a thin one still finds this sand" or teal with "your SHORT TAIL now lands on grass, bunker deleted" (components/academy/SuckerPinGame.tsx:217)
- [x] Ghost reveal: a teal dashed oval where the better aim would have put the pattern, with a label such as "center, a 25-footer" (components/academy/SuckerPinGame.tsx:223)
- [x] The verdict shows about 2.95 seconds after the tap; the whole animation runs about 3.55 seconds (components/academy/SuckerPinGame.tsx:34)
- [x] Prompt changes four times: the question, "Target picked, watch the oval follow it.", "Your misses live inside that oval. Swing.", "No wind trick, no slice, every swing lands somewhere in the oval. Today:", then the closing lesson "You never aimed a shot, you aimed an oval..." (components/academy/SuckerPinGame.tsx:251)
- [x] Hint before the call: "Ask where a NORMAL miss ends up, that's the whole read."; after: "Reset, or try another pin." (lib/suckerPin.ts:69)
- [x] Legend items: Your ball, "⌖ Aim, moves first", "Oval, re-centers on aim", Sand, Water, "Ghost = the better aim" (components/academy/SuckerPinGame.tsx:276)
- [x] Portrait Next label is "Next pin →"; landscape shortens it to "Next →" (components/academy/SuckerPinGame.tsx:327)
- [x] Coach's Read: four level texts for each of the five scenarios, 20 in total, all present (lib/suckerPin.ts:109)
- [x] Each of the 20 option results has its own verdict title and body, and the putt lengths quoted in that text match the on-green label (lib/suckerPin.ts:90)
- [x] The last tab reuses the "Tucked behind sand" green but flips the right answer to "AIM AT FLAG" because of the match situation (lib/suckerPin.ts:248)

#### Golf: The Pinch

- [x] Six scenario tabs: "Wide open", "Classic pinch", "Pinch opens late", "Short hitter", "Dogleg + OB", "Crosswind + water" (lib/thePinch.ts:71)
- [x] Four choices: "HIT DRIVER", "HIT 3-WOOD", "HIT IRON", "DRIVER, AIM AWAY" (lib/thePinch.ts:57)
- [x] The three club buttons show that tab's distance as the subtitle (for example "275 yds", or "235 yds" for the short hitter); Aim Away shows "same club, different line" (components/academy/ThePinchGame.tsx:330)
- [x] Hole map runs from the tee on the left to the green on the right, with a ruler of ticks and numbers every 50 yards under the fairway (components/academy/ThePinchGame.tsx:179)
- [x] "tee" label at the ball (components/academy/ThePinchGame.tsx:295)
- [x] Hole length "N yds" above the flag (components/academy/ThePinchGame.tsx:215)
- [x] Bunker pairs get a red shaded band with dashed edges and a worked-out label such as "265 to 296 out" (components/academy/ThePinchGame.tsx:199)
- [x] Dogleg tab: the fairway bends up to a green at the top, with extra trees guarding the inside corner and the label "the corner, 258" (components/academy/ThePinchGame.tsx:171)
- [x] Dogleg tab: a pink zone with white stakes straight through the corner labelled "OUT OF BOUNDS" (components/academy/ThePinchGame.tsx:159)
- [x] Crosswind tab: a long pond down one side labelled "water" (components/academy/ThePinchGame.tsx:190)
- [x] Crosswind tab: a white arrow labelled "wind" pointing toward the water (components/academy/ThePinchGame.tsx:221)
- [x] Before the call an amber crosshair and a faint driver-sized oval sit at a stock spot midway between driver and iron distance (components/academy/ThePinchGame.tsx:225)
- [x] Step 1 on a call: the aim marker slides to the chosen club's target, about half a second (components/academy/ThePinchGame.tsx:226)
- [x] Step 2: an oval sized for the chosen club (driver biggest, iron smallest) brightens and re-centres on the marker (components/academy/ThePinchGame.tsx:230)
- [x] With crosswind the oval is pushed off the marker, shown by a dashed line and "wind pushed the pattern" (components/academy/ThePinchGame.tsx:234)
- [x] Step 3: five faded balls fade in one by one inside the oval, labelled "possible finishes, same swing" (components/academy/ThePinchGame.tsx:249)
- [x] Step 4: today's ball flies from the tee for 0.8 seconds and lands with a grade-coloured ring (components/academy/ThePinchGame.tsx:257)
- [x] Landing labels: "SPLASH" with splash rings, "in the sand", "OB, stroke AND distance", "in the corner trees" (components/academy/ThePinchGame.tsx:273)
- [x] Two-line banner on the hole, top left, comparing approach distances, for example "DRIVER: 126 IN" over "vs 3-WOOD: 162 IN" (components/academy/ThePinchGame.tsx:280)
- [x] Ghost reveal: a teal dashed oval for the better club with a label such as "the 3-wood oval, short of all of it" (components/academy/ThePinchGame.tsx:289)
- [x] The verdict shows about 3.3 seconds after the tap; the whole animation runs about 3.9 seconds, the longest of the golf pieces (components/academy/ThePinchGame.tsx:40)
- [x] Prompt: the question, then "That oval is every normal outcome of this swing. Watch a few of them…", then "…and this one is today's.", then "Safety is a yardage, not a club." (components/academy/ThePinchGame.tsx:314)
- [x] Hint before the call: "Find the trouble's yardage, then pick the club that misses it."; after: "Reset, or play another tee shot." (lib/thePinch.ts:66)
- [x] Legend items: Your ball, "⌖ Aim, moves first", "Oval, every normal outcome", Sand, Water, "Ghost = the safer club", "numbers = yards from tee" (components/academy/ThePinchGame.tsx:343)
- [x] Portrait Next label is "Next tee shot →"; landscape shortens it to "Next →" (components/academy/ThePinchGame.tsx:392)
- [x] Coach's Read: four level texts for each of the six scenarios, 24 in total, all present (lib/thePinch.ts:105)
- [x] Each of the 24 option results has its own verdict title, body and two-line banner (lib/thePinch.ts:82)
- [x] The right answer moves by tab: driver on three, 3-wood on one, iron on one, aim away on one (lib/thePinch.ts:306)

#### Golf: Escape or Hero?

- [x] Four scenario tabs: "The 11-yard gap", "A real door (34 yds)", "Blocked sideways", "Match play: must win" (lib/escapeOrHero.ts:82)
- [x] Four choices: "PUNCH TO FAIRWAY" (sideways, low, done), "THREAD THE GAP" (long club, all the way to the green), "ADVANCE SAFE" (mid-iron through, stop before the next trouble), "PLAY BACKWARD" (give up yards on purpose) (lib/escapeOrHero.ts:60)
- [x] Warning chips here get a red outline as well as a red value (components/academy/EscapeOrHeroGame.tsx:267)
- [x] Picture: the ball in a grove of round trees with brown trunk dots, two striped fairway bands, a green and flag (components/academy/EscapeOrHeroGame.tsx:182)
- [x] On-picture labels "the trees", "fairway" and "you" (components/academy/EscapeOrHeroGame.tsx:183)
- [x] "N to the flag" under the green, worked out from the drawing (components/academy/EscapeOrHeroGame.tsx:254)
- [x] The core read: two width brackets side by side, chalk white for the gap ("the gap: 11 yds") and amber for the shot ("your spread: 22 yds") (components/academy/EscapeOrHeroGame.tsx:187)
- [x] The "A real door" tab adds a third bracket, "second gate: 24 yds" (components/academy/EscapeOrHeroGame.tsx:189)
- [x] The "Blocked sideways" tab adds an extra tree and the red label "the NEXT tree, sideways is shut" (components/academy/EscapeOrHeroGame.tsx:184)
- [x] The match play tab shows the opponent's purple ball on the green labelled "OPP, on in 2, putting for par" (components/academy/EscapeOrHeroGame.tsx:178)
- [x] Brackets and reading labels fade after the call (components/academy/EscapeOrHeroGame.tsx:142)
- [x] Low shots (punch, advance, backward) run flat along a dashed trail, some in two legs with a bounce point (components/academy/EscapeOrHeroGame.tsx:221)
- [x] The full shot swells in flight to show height, which is how it reads differently from the low shots (components/academy/EscapeOrHeroGame.tsx:218)
- [x] Tree hit: the ball flies to a trunk, a red ring bursts, a "CLACK" label appears, then a red dashed ricochet carries it to a worse spot (components/academy/EscapeOrHeroGame.tsx:212)
- [x] Result label at the landing spot, for example "out, 150 in, from the FAIRWAY" or "off the trunk, 184 out, still jailed" (components/academy/EscapeOrHeroGame.tsx:233)
- [x] The good backward escape draws a pale cone from the ball to the green, then the label "clear line, nothing but grass" (components/academy/EscapeOrHeroGame.tsx:241)
- [x] The ghost reveal here is a route, not an oval: a teal dashed line from the ball to a dashed ring, with a label such as "the punch, 150 out, zero trees involved" (components/academy/EscapeOrHeroGame.tsx:247)
- [x] Timing: 0.8 to 1.2 seconds of ball travel depending on the shot, then the verdict 0.45 seconds after landing (components/academy/EscapeOrHeroGame.tsx:78)
- [x] Prompt while the ball moves: one narration line per choice, for example "Turn around. Pay the yards, buy the exit…" (lib/escapeOrHero.ts:67)
- [x] Prompt after the verdict is a "mantra": "Judge every shot by what it does nine times out of ten..." on three tabs (lib/escapeOrHero.ts:74)
- [x] On the match play tab the mantra is replaced by "Down one, two to play: the nine-of-ten rule bends..." (components/academy/EscapeOrHeroGame.tsx:273)
- [x] Hint before the call: "Gap width vs shot width, the two brackets are the whole decision."; after: "Reset, or find another jail." (lib/escapeOrHero.ts:75)
- [x] Extra intro paragraph before the call ("You're in the trees. ... Compare the gap's width to your shot's width. They're both drawn."), hidden once the verdict shows (components/academy/EscapeOrHeroGame.tsx:311)
- [x] That intro sits under the buttons in landscape and at the very bottom of the page in portrait (components/academy/EscapeOrHeroGame.tsx:327)
- [x] Extra footnote with reference numbers ("hero-from-trees ≈4.2 vs punch-then-fairway ≈3.8 · 150 from fairway 2.98 vs 150 from rough 3.22 ..."), under the verdict in landscape and always at the bottom in portrait (components/academy/EscapeOrHeroGame.tsx:312)
- [x] Legend items: Your ball, Tree (canopy), a bracket symbol with "chalk = the gap's width · amber = your shot's width", "Ghost = the smarter route" (components/academy/EscapeOrHeroGame.tsx:295) [changed: the bracket symbol is now drawn and the text reads "chalk bracket = the gap's width"]
- [x] Next label is "Next jail →" in both portrait and landscape (components/academy/EscapeOrHeroGame.tsx:315)
- [x] Coach's Read: four level texts for each of the four scenarios, 16 in total, all present (lib/escapeOrHero.ts:117)
- [x] Each of the 16 option results has its own verdict title and body (lib/escapeOrHero.ts:97)
- [x] Same grove, different right answer: punch on tab 1, advance on tab 2, backward on tab 3, thread the gap on tab 4 (lib/escapeOrHero.ts:241)

#### Cricket: shared pattern (oval ground, call buttons, verdict card with Coach's Read)

- [x] All four cricket pieces draw the same top-down oval ground: mown grass rings, white boundary line, dashed 30-yard circle, pitch strip with creases and stumps at both ends (components/academy/fields/CricketOval.tsx:131)
- [x] Faint "OFF SIDE" (left) and "LEG SIDE" (right) words are printed at the top of the ground (components/academy/fields/CricketOval.tsx:143)
- [x] Optional small footnote under the pitch, "right-hand batter: off side left, leg side right", used by Review or Save? and Set the Trap only (components/academy/fields/CricketOval.tsx:145)
- [x] Every player is a coloured dot with a position name that travels with the dot; names can sit above or below so neighbours do not overlap (components/academy/fields/CricketOval.tsx:80)
- [x] The ball is a red cricket ball with a seam line, never a plain dot (components/academy/fields/CricketOval.tsx:92)
- [x] On-field labels have a dark outline so they read on grass (components/academy/fields/CricketOval.tsx:61)
- [x] Long on-field labels are pushed inward so they never run off the edge of the ground (components/academy/fields/CricketOval.tsx:74)
- [x] Result effects: an expanding ring for a neutral or bad result (components/academy/fields/CricketOval.tsx:103)
- [x] Result effects: a teal ring with 8 flying sparks for a good result (components/academy/fields/CricketOval.tsx:109)
- [x] Ground colours are fixed (grass, orange, blue, purple keeper) and do not follow the app's light or dark theme (components/academy/fields/CricketOval.tsx:31)
- [x] The ground picture has rounded corners (components/academy/fields/CricketOval.tsx:163)
- [x] Scenario tabs across the top, named not numbered; tapping one cancels any animation and resets the piece to that scenario (components/academy/PaceTheChaseGame.tsx:315)
- [x] Choice buttons all share one colour on purpose so colour never gives away the answer; each has a bold capital title and a small second line (components/academy/PaceTheChaseGame.tsx:325)
- [x] Prompt box: the situation in a tinted box with key words in bold accent colour, plus a smaller grey hint line under it (components/academy/PaceTheChaseGame.tsx:316)
- [x] Bold words come from markers in the text that the piece turns into bold spans; no raw tags reach the screen in any of the four pieces (components/academy/PaceTheChaseGame.tsx:448)
- [x] A medium haptic bump fires once when a call is made, nowhere else (components/academy/PaceTheChaseGame.tsx:151) [changed: the call still gives its one medium bump, but the shared scenario tabs, level tabs and Next button now give a light tap of their own]
- [x] A second tap while the play is animating is ignored (components/academy/PaceTheChaseGame.tsx:150)
- [x] The play animates on a frame-by-frame loop that is stopped on Reset, tab change and leaving the piece (components/academy/PaceTheChaseGame.tsx:95)
- [x] Verdict card (the piece's own card, not the shared VerdictCard): coloured tag, bold title, then a paragraph specific to the option the user picked (components/academy/PaceTheChaseGame.tsx:343) [changed: still the piece's own card, now built from the shared 2.0 Card and result tag; tag text is shown in capitals]
- [x] Verdict tag has three grades, not two: green good, amber "Defensible", red "Wrong call" (lib/paceTheChase.ts:50) [changed: the tag text is now shown in capitals]
- [x] Under that paragraph a small "COACH'S READ" label (components/academy/PaceTheChaseGame.tsx:346)
- [x] Under the label the four level tabs: Rookie, Beginner, Intermediate, Expert (smaller in landscape) (components/academy/PaceTheChaseGame.tsx:347) [changed: the level tabs are now the compact size in portrait as well]
- [x] Under the tabs the Coach's Read paragraph: one per scenario per level, the same whichever option was picked (components/academy/PaceTheChaseGame.tsx:348)
- [x] The starting level is the level set in the app (components/academy/PaceTheChaseGame.tsx:80)
- [x] Tapping a level tab swaps the Coach's Read text at once; it is local to the piece, stays as chosen across scenarios, and does not change the app setting (components/academy/PaceTheChaseGame.tsx:347)
- [x] The app's "kid" level shows the text stored under "rookie" (components/academy/PaceTheChaseGame.tsx:93)
- [x] Level changes nothing else: same tabs, same buttons, same labels, arrows and shaded hints at every level (components/academy/PaceTheChaseGame.tsx:92)
- [x] After the verdict: an outline "Reset" button and a filled "Next" button; in landscape they sit in a pinned row at the bottom of the right column (components/academy/PaceTheChaseGame.tsx:354)
- [x] In portrait the same two buttons sit in a row under the verdict (components/academy/PaceTheChaseGame.tsx:378)
- [x] Next goes to the following scenario and wraps from the last back to the first; there is no "all done" screen and no score (components/academy/PaceTheChaseGame.tsx:145)
- [x] Reset replays the same scenario from the start (components/academy/PaceTheChaseGame.tsx:353)
- [x] A one-paragraph intro line explains the piece until the verdict, then disappears (components/academy/PaceTheChaseGame.tsx:351)
- [x] A small-print rules line (cricket laws in plain words) is shown as teaching text (components/academy/PaceTheChaseGame.tsx:352)
- [x] A colour legend says who each dot colour is (components/academy/PaceTheChaseGame.tsx:332)
- [x] Landscape (the normal case): shared two-column shell, ground left with two-finger pinch zoom, controls right in a scrolling column (components/academy/PaceTheChaseGame.tsx:360)
- [x] Portrait fallback: one scrolling column, no pinch zoom (components/academy/PaceTheChaseGame.tsx:371)
- [x] No points, no streak, no daily streak, no "happy moment" mark: none of the four cricket pieces imports any scoring helper (components/academy/PaceTheChaseGame.tsx:12)
- [x] Nothing is saved between app opens, nothing depends on the date, nothing is random, and there is no Pro check inside the pieces: all state is in memory (components/academy/PaceTheChaseGame.tsx:78)
- [x] English only: all wording is hard-coded in the lib data files, nothing comes from lib/strings.ts (lib/paceTheChase.ts:68)
- [x] No text-scaling limits are set on any text (no allowFontScaling, maxFontSizeMultiplier or adjustsFontSizeToFit), so the right column follows the phone's text size (components/academy/PaceTheChaseGame.tsx:318) [changed: still no scaling limits, but level tab labels now shrink to fit their pill, and the tag, Reset and Next labels are held to one line]
- [x] On-field words are part of the picture, so they grow only with the picture and with pinch zoom (components/academy/fields/CricketOval.tsx:64)

#### Cricket: Review or Save?

- [x] Five scenario tabs: "Plumb in front", "The loudest appeal", "You're given out", "Clipping leg stump", "Feather behind" (lib/reviewOrSave.ts:135)
- [x] On opening, and after every Reset or tab change, a short film plays by itself (about 3 seconds): bowler runs in with the ball, delivery, strike, appeal, umpire's answer (components/academy/ReviewOrSaveGame.tsx:105)
- [x] During the film there are no buttons; the prompt box narrates ("The bowler turns at the top of his mark", "He lets it go") (components/academy/ReviewOrSaveGame.tsx:144)
- [x] At the appeal the prompt explains "HOWZAT?!" as the formal appeal to the umpire (components/academy/ReviewOrSaveGame.tsx:113)
- [x] Film labels on the ground: "struck on the pad", "taken, keeper's up!", "HOWZAT!!" with a small "how is that?! the appeal" line (components/academy/ReviewOrSaveGame.tsx:295)
- [x] On the second tab only, extra fielders rush in and "all eleven up!" appears (components/academy/ReviewOrSaveGame.tsx:298)
- [x] Umpire's answer drawn on the ground: "finger goes up, OUT" with a raised red finger, or "umpire shakes his head, not out" (components/academy/ReviewOrSaveGame.tsx:301)
- [x] LED scoreboard strip above the ground with four cells: THE APPEAL, UMPIRE SAYS (red when OUT), REVIEWS LEFT, MATCH (components/academy/ReviewOrSaveGame.tsx:239)
- [x] REVIEWS LEFT is shown as two round token lights, lit green for each review in hand (components/academy/ReviewOrSaveGame.tsx:250)
- [x] When the film freezes the prompt becomes the scenario's decision text (teaches the relevant LBW or edge rule) (lib/reviewOrSave.ts:139)
- [x] At the freeze the hint reads "15 seconds on the DRS clock. Your call." (components/academy/ReviewOrSaveGame.tsx:165)
- [x] Two choice buttons appear only at the freeze: "REVIEW IT" (send it upstairs, lose it if the call stands) and "SAVE THE REVIEW" (trust the umpire, keep the token) (components/academy/ReviewOrSaveGame.tsx:342)
- [x] The two buttons sit side by side in portrait and stacked in landscape (components/academy/ReviewOrSaveGame.tsx:340)
- [x] Replay slider under the ground: drag to run the delivery backward and forward and see where it pitched; it only works at the freeze and is greyed at all other times (components/academy/ReviewOrSaveGame.tsx:323)
- [x] Slider caption: "drag to replay the delivery, watch where it pitches" with a rewind icon (components/academy/ReviewOrSaveGame.tsx:326)
- [x] While dragging, a live word at the right names the moment: "in flight", "PITCHED here, then into the pad", "past the bat, listen", "taken by the keeper" (lib/reviewOrSave.ts:102)
- [x] After the call the prompt narrates: "The 'T' sign goes up, upstairs we go" for a review, or "You pat the air, review saved. Here's what the tracking would have said" for a save (components/academy/ReviewOrSaveGame.tsx:195)
- [x] A ball-tracking panel then appears over the left of the ground, titled "DRS, BALL TRACKING" on a review (components/academy/ReviewOrSaveGame.tsx:413)
- [x] On a save the same panel is shown as a faded "ghost" with a dashed border titled "THE TRACKING YOU SAVED", so the user learns the truth either way (components/academy/ReviewOrSaveGame.tsx:412)
- [x] LBW panel reveals in up to three beats, each a coloured chip: "1 · PITCHING", "2 · IMPACT", "3 · WICKETS" (red, blue or amber) (components/academy/ReviewOrSaveGame.tsx:477)
- [x] When an early check kills the appeal the later chips are greyed "not checked" with a one-line reason ("outside leg = LBW impossible", "outside off + a shot = not out") (components/academy/ReviewOrSaveGame.tsx:479)
- [x] Umpire's call shows amber stumps, a dashed projected path and the note "less than half the ball, his call stands" (components/academy/ReviewOrSaveGame.tsx:497)
- [x] On a review the prompt walks the beats: "Beat one: where did it pitch?", "Beat two: where did it strike him?", "Beat three: was it hitting?" (components/academy/ReviewOrSaveGame.tsx:184)
- [x] Edge panel (last tab): side view of the bat, the ball's path, an "ULTRAEDGE, STUMP MIC" sound trace with a spike, a three-line explainer of the stump microphone, and a "SPIKE, CONTACT CONFIRMED" chip (components/academy/ReviewOrSaveGame.tsx:439)
- [x] The tracking result is worked out from the delivery's geometry, not typed in by hand (lib/reviewOrSave.ts:58)
- [x] The LED board then flips to one big result message in green, amber or red (for example "OUT, OVERTURNED", "REVIEW LOST", "GOOD SAVE") (components/academy/ReviewOrSaveGame.tsx:235)
- [x] Under the message a small line gives the token result (for example "REVIEW LOST, 0 LEFT", "OVERTURNED, REVIEW RETAINED: 1 LEFT", "REVIEWS LEFT: 1, TOKEN BANKED") (lib/reviewOrSave.ts:124)
- [x] Verdict tag wording: "Right call", "Defensible", "Wrong call" (components/academy/ReviewOrSaveGame.tsx:355) [changed: the tag text is now shown in capitals]
- [x] "Defensible" appears in exactly one place: reviewing on "Clipping leg stump" (lib/reviewOrSave.ts:217)
- [x] Verdict card order: tag, title, paragraph for the option picked, "COACH'S READ" label, level tabs, level text (components/academy/ReviewOrSaveGame.tsx:357)
- [x] After the verdict the prompt becomes "A review is a bet, and the odds were printed on the pitch before you asked." and the hint "Reset, or take another appeal." (components/academy/ReviewOrSaveGame.tsx:220)
- [x] Legend has four entries: "Fielding side (you, most tabs)", "Batters", "Wicket-keeper", "Umpire" (components/academy/ReviewOrSaveGame.tsx:333)
- [x] Intro line about what DRS is shows until the verdict (lib/reviewOrSave.ts:265)
- [x] Rules line (what LBW means, the three checks in order, umpire's call, what HOWZAT means) is always shown, in both layouts (lib/reviewOrSave.ts:262)
- [x] Next button reads "Next appeal" with an arrow (components/academy/ReviewOrSaveGame.tsx:369)
- [x] In landscape the slider sits in a reserved strip under the ground, outside the pinch-zoom area (components/academy/ReviewOrSaveGame.tsx:380)
- [x] The tracking panel and the board message stay on screen behind the verdict until Reset or Next (components/academy/ReviewOrSaveGame.tsx:307)

#### Cricket: Set the Trap

- [x] Five scenario tabs: "Test, new batter", "T20 powerplay, FLIP", "ODI, singles leaking", "T20 death, defend it", "1 to win, 1 ball, ALL IN" (lib/setTheTrap.ts:54)
- [x] A row of small match-fact chips (format and over, rules in force, what the batter is doing); warning chips are outlined and lettered in red (components/academy/SetTheTrapGame.tsx:216)
- [x] The "evidence": the batter's last two shots drawn as faded dashed arcs with a caption each, on screen the whole time including after the verdict (components/academy/SetTheTrapGame.tsx:128)
- [x] Eleven named fielders (keeper in purple, the rest orange) plus "batter (RH)" and "non-striker" in blue (components/academy/SetTheTrapGame.tsx:157)
- [x] Three choice buttons: "ADD A CATCHER" (hunt the edge), "PLUG THE SINGLE" (a ring man in the lane he keeps using), "GUARD THE ROPE" (a rider in his boundary sector) (components/academy/SetTheTrapGame.tsx:33)
- [x] The user does not drag fielders: picking a plan makes the chosen fielder or fielders slide to the new post by themselves, trailing a dashed amber line (components/academy/SetTheTrapGame.tsx:156)
- [x] A moved fielder is renamed when he arrives (for example midwicket becomes "3rd slip") (components/academy/SetTheTrapGame.tsx:150)
- [x] The buttons dim and stop responding while the play runs (components/academy/SetTheTrapGame.tsx:231)
- [x] Only after the field is set does the bowler deliver; the batter plays the same stroke whichever plan was picked, drawn as a dashed line (components/academy/SetTheTrapGame.tsx:174)
- [x] A ball hit in the air gets a soft white glow that swells mid-flight (components/academy/SetTheTrapGame.tsx:205)
- [x] Outcome label appears where it happened (for example "CAUGHT, 3rd slip!", "FOUR, through the gap you left"), tinted green, amber or red (components/academy/SetTheTrapGame.tsx:194)
- [x] Good outcomes get the teal sparks, other outcomes an amber or red ring (components/academy/SetTheTrapGame.tsx:191)
- [x] On a wrong or second-best pick, a teal dashed ring shows where the right fielder would have stood, with a label such as "3rd slip catches this" (components/academy/SetTheTrapGame.tsx:198)
- [x] Last tab, right answer: five men move in at once, an amber dashed ring lights with "everyone in" (components/academy/SetTheTrapGame.tsx:137)
- [x] Last tab, right answer: a dashed yellow throw line runs to the bowler's end for the run-out (components/academy/SetTheTrapGame.tsx:181)
- [x] The prompt box keeps the scenario's question throughout (it does not narrate) (components/academy/SetTheTrapGame.tsx:224)
- [x] Hint line has three states: "Two faded arcs on the grass. Move a man onto the evidence.", "Field set, the bowler runs in", "Reset, or set another field." (components/academy/SetTheTrapGame.tsx:225)
- [x] The verdict card replaces the three buttons, and appears at the same moment as the teal ring (components/academy/SetTheTrapGame.tsx:115)
- [x] Verdict tag wording: "Right call", "Defensible", "Wrong call" (components/academy/SetTheTrapGame.tsx:253) [changed: the tag text is now shown in capitals]
- [x] Verdict card order: tag, title, paragraph for the plan picked, "COACH'S READ" label, level tabs, level text (components/academy/SetTheTrapGame.tsx:255)
- [x] Legend: "Fielding side (you)", "Wicket-keeper", "Batters", "Faded arcs = his last two shots (the evidence)", "Teal ring = where the answer stood" (components/academy/SetTheTrapGame.tsx:241)
- [x] Legend ends with a muted line: "your man moves BEFORE the delivery, the bowler waits for the field" (components/academy/SetTheTrapGame.tsx:246)
- [x] Intro line (you captain the fielding side, nine movable fielders, read his last two shots) shows until the verdict (lib/setTheTrap.ts:344)
- [x] Rules line (a side is 11, what the dashed circle is, position names are on the dots) is always shown, in both layouts (lib/setTheTrap.ts:342)
- [x] Reset and "Next field" appear only after the verdict, in both layouts (components/academy/SetTheTrapGame.tsx:265)
- [x] In landscape the match-fact chips disappear once the verdict is showing; in portrait they stay (components/academy/SetTheTrapGame.tsx:277)
- [x] Timing: fielder move 0.8 to 0.9 s, bowler waits 1.1 to 1.25 s, then about 1 s of ball and stroke before the verdict (components/academy/SetTheTrapGame.tsx:63)
- [x] Footnote under the pitch: "right-hand batter: off side left, leg side right" (components/academy/SetTheTrapGame.tsx:26)

#### Cricket: Pace the Chase

- [x] Four scenario tabs: "48 off 30", "96 off 60, FLIP", "36 off 24, 3 left, FLIP", "Test, day 5, SURVIVE" (lib/paceTheChase.ts:78)
- [x] Here the user is the batter: orange dots labelled "you" and "partner"; the fielders are blue (the reverse of the fielding pieces) (components/academy/PaceTheChaseGame.tsx:296)
- [x] LED scoreboard strip above the ground with four cells per tab (for example THE CHASE, WICKETS, REQ. RATE, BOWLING); the first cell is yellow and warning cells are red (components/academy/PaceTheChaseGame.tsx:418)
- [x] Shaded hint on the ground before the call: an amber dashed wedge over the unguarded part of the boundary with a caption (for example "OPEN, nobody behind square") (components/academy/PaceTheChaseGame.tsx:275)
- [x] Shaded hint on the ground before the call: a thin teal lane from the bat marked "easy single" (components/academy/PaceTheChaseGame.tsx:284)
- [x] On the third tab the only wedge is the teal single, captioned "the gap they're PAYING you to take" (lib/paceTheChase.ts:207)
- [x] Three choice buttons in fixed orange: "ATTACK THE BOUNDARY" (hunt 4 or 6, accept the risk), "TAKE THE SINGLE" (rotate strike, bank the ball), "DEFEND THIS BALL" (block it dead) (lib/paceTheChase.ts:54)
- [x] The buttons disappear as soon as one is tapped (components/academy/PaceTheChaseGame.tsx:322)
- [x] Prompt changes to "The bowler runs in", the ball is bowled, and the shot travels along the ground or in a lofted arc (components/academy/PaceTheChaseGame.tsx:168)
- [x] Nearby fielders take a step toward wherever the ball went (components/academy/PaceTheChaseGame.tsx:177)
- [x] On a single the two batters run and swap ends (components/academy/PaceTheChaseGame.tsx:194)
- [x] An outcome label appears on the ground (for example "FOUR, through the open sector", "blocked, rate burns 9.6 to 9.9") with a ring or sparks (components/academy/PaceTheChaseGame.tsx:189)
- [x] The prompt then gives a one-line reaction to the outcome (for example "Nothing off it, and the board quietly got worse.") (lib/paceTheChase.ts:64)
- [x] The LED board dims, flips to a big outcome word in green, amber or red, and pulses (components/academy/PaceTheChaseGame.tsx:162)
- [x] Under the outcome word the board re-does the sum (for example "NEED 48 OFF 29 · RATE 9.9"): this is the main teaching beat (lib/paceTheChase.ts:118)
- [x] If the attack is caught (third tab), a teal dashed ring marks the single that was on offer, labelled "the single was FREE" (components/academy/PaceTheChaseGame.tsx:217)
- [x] Test tab: a yellow "SURVIVE: 11" counter sits on the ground (components/academy/PaceTheChaseGame.tsx:301)
- [x] Test tab, defend: a montage of ten more blocked balls plays while the counter ticks down to 0, then "SURVIVED, IT'S A DRAW" with sparks (about 5 seconds before the verdict) (components/academy/PaceTheChaseGame.tsx:246)
- [x] Test tab, single: the counter drops by one and the board asks "ONE RUN, WHY?" (lib/paceTheChase.ts:284)
- [x] Verdict tag wording: "Right call", "Defensible", "Wrong call" (lib/paceTheChase.ts:50) [changed: the tag text is now shown in capitals]
- [x] Verdict card order: tag, title, paragraph for the option picked, "COACH'S READ" label, level tabs, level text (components/academy/PaceTheChaseGame.tsx:344)
- [x] Hint line: "Balls and wickets, which one is scarce right now?" before the call, "Reset, or face another ball." after (lib/paceTheChase.ts:69)
- [x] Legend: "You, the batters", "Their fielders (labeled)", "Their keeper", plus a teal line "green wedge = safe single · lit sector = open rope" (components/academy/PaceTheChaseGame.tsx:334)
- [x] Intro line (two resources: balls left and wickets left) with bold words shows until the verdict (lib/paceTheChase.ts:71)
- [x] Rules line (how required rate is worked out, an over is 6 balls, a Test can be drawn, what boundary riders are): in landscape it only appears after the verdict; in portrait always (components/academy/PaceTheChaseGame.tsx:365)
- [x] Reset and "Next ball" appear only after the verdict, in both layouts (components/academy/PaceTheChaseGame.tsx:355)
- [x] The ball-by-ball board, wedges and counter are the same at every level (components/academy/PaceTheChaseGame.tsx:273)

#### Cricket: Bowl or Change?

- [x] Four scenario tabs: "The strangle", "Best figures, FLIP", "New ball, tailender", "Short-boundary trap" (lib/bowlOrChange.ts:108)
- [x] A row of match-fact chips (format and over, the spinner's figures, rope distances); warning chips in red (components/academy/BowlOrChangeGame.tsx:370)
- [x] Ground geometry is drawn: a pulled-in boundary rope as a dashed arc with a darker strip out to the real fence and a caption such as "rope in short, 62m" (components/academy/BowlOrChangeGame.tsx:298)
- [x] Dotted arrows from the bat to each boundary carry the distance in metres; the short side is orange, the long side pale blue (components/academy/BowlOrChangeGame.tsx:308)
- [x] The third tab has no ropes or arrows (the read there is the new ball, not the ground) (lib/bowlOrChange.ts:237)
- [x] The fourth tab shows the spinner's deliberate wide line as an amber dashed line with a caption (components/academy/BowlOrChangeGame.tsx:315)
- [x] Bowlers are roles, never names: "SPINNER (on)" at the mark, and two fielders tagged "fine leg · quick" and "mid-on · left-arm spin" (lib/bowlOrChange.ts:121)
- [x] The batter's label changes by tab: "batter (RH)", "batter (LH)", "#10 (tailender)" (lib/bowlOrChange.ts:239)
- [x] Three choice buttons in fixed orange: "KEEP THIS BOWLER", "BRING THE STRIKE QUICK", "BRING THE MATCHUP SPINNER", each with a second line (lib/bowlOrChange.ts:85)
- [x] Beside each option that would move somebody there is a small square eye button marked "see"; tap to preview that field before committing (components/academy/BowlOrChangeGame.tsx:401) [changed: the eye is a drawn icon on a round button, and "see" shows in capitals]
- [x] The eye button turns solid teal and reads "ON" while its preview is showing; tap again to clear; only one preview at a time (components/academy/BowlOrChangeGame.tsx:403)
- [x] There is deliberately no eye beside an option that moves nobody (KEEP THIS BOWLER on every tab) (components/academy/BowlOrChangeGame.tsx:394)
- [x] The preview draws, on top of everything: a white dashed ring where each man stands now, a teal dashed arrow, and a teal dot at his new post with the new name (components/academy/BowlOrChangeGame.tsx:350)
- [x] The preview adds a caption pill at the top of the ground starting "PREVIEW" that names the change in words, and says "only change: from, to" when just one thing moves (components/academy/BowlOrChangeGame.tsx:357)
- [x] A helper line under the buttons explains the eye, with different wording when a preview is on (components/academy/BowlOrChangeGame.tsx:412) [changed: the wording now says "The eye button" and "Preview on" in place of the eye emoji]
- [x] Preview is only available before the call and is cleared by making a call, Reset or changing tab (components/academy/BowlOrChangeGame.tsx:343)
- [x] On a change, the incoming bowler jogs to the mark and is relabelled "QUICK (on)" or "LEFT-ARM SPIN (on)" (components/academy/BowlOrChangeGame.tsx:215)
- [x] The outgoing spinner walks to the incoming man's post and is relabelled to it, for example "fine leg · spinner" (components/academy/BowlOrChangeGame.tsx:218)
- [x] Other fielders walk to new posts and are renamed (keeper "up" becomes "keeper (back)", slips and gully form) (components/academy/BowlOrChangeGame.tsx:222)
- [x] Prompt narrates in steps: the change or keep line, then "Field set. In he comes", then a reaction to the outcome (components/academy/BowlOrChangeGame.tsx:237)
- [x] The delivery is deliberately slow (about half a second to the bat, one second for the stroke) so the line can be read (components/academy/BowlOrChangeGame.tsx:34)
- [x] On the fourth tab, keeping the spinner sends the ball down the drawn wide line (components/academy/BowlOrChangeGame.tsx:236)
- [x] Outcome label on the ground: a catch or dot ball gets teal sparks, a six or four a red ring, a two an amber ring (components/academy/BowlOrChangeGame.tsx:248)
- [x] On a two the batters run and swap ends (components/academy/BowlOrChangeGame.tsx:280)
- [x] Teaching marks added after the outcome: a teal dashed ring with a caption (for example "the mishit was landing HERE all evening") (components/academy/BowlOrChangeGame.tsx:266)
- [x] Teaching marks added after the outcome: an amber dashed arc showing the same swing to the short side ("the SAME swing at the 55m side = six") (components/academy/BowlOrChangeGame.tsx:323)
- [x] Teaching marks added after the outcome: the wide line fades and gets a caption naming the trap that was dismantled (components/academy/BowlOrChangeGame.tsx:272)
- [x] Verdict tag wording is different here: "Captain's call", "Defensible", "Wrong call" (lib/bowlOrChange.ts:81) [changed: the tag text is now shown in capitals]
- [x] Verdict card order: tag, title, paragraph for the option picked, "COACH'S READ" label, level tabs, level text (components/academy/BowlOrChangeGame.tsx:430)
- [x] Hint line: "Figures describe the past. Geometry describes the next over." before the call, "Reset, or hand out another over." after (lib/bowlOrChange.ts:101)
- [x] Legend: "Your XI (positions on dots)", "Your keeper", "Their batter", "hatched strip = rope pulled in short" (components/academy/BowlOrChangeGame.tsx:420)
- [x] Intro line (figures are the past, matchup and ground geometry are the next over, preview a choice) shows until the verdict (lib/bowlOrChange.ts:103)
- [x] Rules line (one over is 6 balls then rotate, T20 cap of 4 overs, keeper up to spin and back to pace): in landscape only after the verdict; in portrait always (components/academy/BowlOrChangeGame.tsx:451)
- [x] In landscape the match-fact chips disappear once the verdict is showing (components/academy/BowlOrChangeGame.tsx:451)
- [x] Reset and "Next over" appear only after the verdict, in both layouts (components/academy/BowlOrChangeGame.tsx:441)
- [x] The eye button is the only cricket control with screen-reader support: role "button", selected state, and a spoken label "Preview the field for ..." or "Hide the field preview for ..." (components/academy/BowlOrChangeGame.tsx:398) [changed: the choice buttons, scenario tabs, level tabs, Reset and Next now have screen reader roles and labels too; the eye button keeps its role, selected state and spoken labels]
- [x] No haptic on the eye button, only on the final call (components/academy/BowlOrChangeGame.tsx:198)

## 4. Academy tab

### 4.1 Academy home page

- [x] Header: "Sportswise Academy" ("wise" in the accent colour) with the line "Quizzes and facts to level up your game IQ." (screens/AcademyScreen.tsx:192) [2.0: the shared ScreenHeader wordmark, same words and tagline]
- [x] A chip top right with a flame, the number of days in a row and "DAY STREAK", shown from a 1-day streak upward. (screens/AcademyScreen.tsx:196) [2.0: a drawn flame icon, not the emoji]
- [x] A category strip with 11 categories in fixed order: MLB, NFL, NBA, WNBA, NHL, College Football, Soccer, Rugby, Tennis, Golf, Cricket. It does not follow My Sports and cannot be reordered. (lib/academyCategories.ts:16)
- [x] Tapping a category switches the whole page to that sport, with a tick haptic. (screens/AcademyScreen.tsx:113)
- [x] The Academy opens on MLB, unless the user arrived from a Live tab button, in which case it opens on that sport's category. (screens/AcademyScreen.tsx:35)
- [x] The shared rank card with the heading "YOUR ACADEMY RANK". (screens/AcademyScreen.tsx:218)
- [x] A "FEATURED" card showing the first game for the category with icon, title, one-line description and a play arrow; tapping opens it. (screens/AcademyScreen.tsx:225) [2.0: a hero card with the drawn game icon and a round play button]
- [x] A section label naming the sport, such as "MLB GAMES", over a grid of game tiles (icon and one-line title). (screens/AcademyScreen.tsx:246) [2.0: the drawn sport icon and "MLB GAMES" in the display face; tiles show drawn game icons]
- [x] Games on offer: Quick Quiz, Match Up, Read the Score, Crest Rush, Kit Clash, Higher or Lower, Zone Tap, Sportswise Jeopardy; the list changes with the category. (lib/academyGames.ts:46)
- [x] Opening a game gives a tick haptic and slides it in from the right; it fills the screen above the tab bar. (screens/AcademyScreen.tsx:177)
- [x] The "Did You Know" facts card sits under the game grid. (screens/AcademyScreen.tsx:263)
- [x] "Common (sport) Questions" list, always open here: four questions, "Show more (N)" and "Show less"; tapping a question opens its answer ("Thinking…" first), one at a time, with a tick haptic. (screens/AcademyScreen.tsx:272)
- [x] The questions are the same sets as on the Live tab, including the seasonal ones pinned on top with their ready-written answers. (screens/AcademyScreen.tsx:133)
- [x] An "Ask anything about (sport)" box at the bottom; the answer appears under it in a card headed by the question; one answer at a time. (screens/AcademyScreen.tsx:303)
- [x] Academy questions and answers are free and unlimited, written at the user's level and language. (screens/AcademyScreen.tsx:158)
- [x] A failed answer shows "Could not get an answer. Try again." (screens/AcademyScreen.tsx:160)
- [x] Answers already shown are cleared when the category, level or language changes. (screens/AcademyScreen.tsx:102)
- [x] The home page fades in; the page lifts above the keyboard on iPhone. (screens/AcademyScreen.tsx:186)
- [x] Tapping the Academy tab while inside a game returns to the Academy home. (screens/AcademyScreen.tsx:70)
- [x] Leaving a game with its back link may trigger the store rating sheet if the user just did well. (screens/AcademyScreen.tsx:179)
- [x] The Academy header, tagline, "FEATURED", "GAMES" label and category names are English only; the question list heading and the ask box follow the app language. (screens/AcademyScreen.tsx:193)

### 4.2 Academy games and cards

The game frame is listed again here because Academy games run in portrait with the tab bar showing, which is a different layout to check from the landscape Coach's Corner pieces.

#### GameHost shell (the full screen frame every game opens in)

- [x] Every Academy game opens full screen inside one shared frame: a top bar, then the game underneath. (components/academy/GameHost.tsx:160)
- [x] Top left back button reads "‹ Academy" and returns to the Academy home. (components/academy/GameHost.tsx:169) [CHANGED: a back pill with a chevron and "Academy", the same pill as the Live tab's Game view]
- [x] The back button has an enlarged tap area (10 points of extra slop on each side). (components/academy/GameHost.tsx:168)
- [x] The back word is a setting of the frame (default "Academy"), so another screen can show a different word. (components/academy/GameHost.tsx:111)
- [x] The title in the centre shows the game icon plus the game name on one line, cut off if too long. (components/academy/GameHost.tsx:178) [CHANGED: a drawn game icon; Coach's Corner pieces show the sport's drawn icon]
- [x] An invisible spacer the same width as the back button (92 minimum) keeps the title centred. (components/academy/GameHost.tsx:181)
- [x] Only the top safe area is padded; the game runs down to the bottom tab bar. (components/academy/GameHost.tsx:162)
- [x] Status bar text colour follows the light or dark theme. (components/academy/GameHost.tsx:166)
- [x] Each game is handed the chosen category's sport keys and its emoji. (components/academy/GameHost.tsx:184)
- [x] The frame can rotate a game to landscape and hide the bottom tab bar, but only for games flagged as landscape. (components/academy/GameHost.tsx:149)
- [x] The landscape rotation is deliberately delayed 400 ms after opening (fix for dead touch areas on both platforms). (components/academy/GameHost.tsx:56)
- [x] Leaving a landscape game restores portrait and brings the tab bar back. (components/academy/GameHost.tsx:153)
- [x] None of the 8 Academy games is flagged landscape, so every Academy game plays in portrait (the flag is used by Coach's Corner pieces). (lib/academyGames.ts:43)
- [x] The whole app is locked to portrait at start-up, which is what the Academy games rely on. (App.tsx:84)
- [x] Hidden feature: pressing and holding the title for about 1 second (900 ms) shows or hides a touch diagnostic box. (components/academy/GameHost.tsx:176)
- [x] The title gives no visual hint that it can be pressed (no dimming on touch). (components/academy/GameHost.tsx:175)
- [x] The diagnostic box lists window size, screen size, frame size, safe area insets, orientation, OS version and the position of the last tap. (components/academy/GameHost.tsx:94)
- [x] The diagnostic box sits bottom left and never blocks taps. (components/academy/GameHost.tsx:105)
- [x] While the diagnostic is on, every touch anywhere in the game updates the "LAST TAP" reading without affecting the game. (components/academy/GameHost.tsx:165)
- [x] While the diagnostic is on, the orientation reading refreshes every second. (components/academy/GameHost.tsx:86)
- [x] If a game crashes, the frame keeps the back button and shows a "This one's broken" card instead of closing the app. (components/academy/GameErrorBoundary.tsx:41)
- [x] The crash card names the game and says the rest of the app is fine, tap back to keep going. (components/academy/GameErrorBoundary.tsx:44)
- [x] The crash card shows the raw error text under "WHAT WENT WRONG", and the text can be selected and copied. (components/academy/GameErrorBoundary.tsx:48)
- [x] The crash card asks the user to screenshot it and send it over. (components/academy/GameErrorBoundary.tsx:50)
- [x] The crash card is always dark navy, in light and dark theme alike. (components/academy/GameErrorBoundary.tsx:57) [2.0 night navy]
- [x] A crash cancels any pending "happy moment", so no rating prompt follows a crash. (components/academy/GameErrorBoundary.tsx:29)
- [x] The bottom tab bar stays visible during portrait games; tapping the Academy tab while inside a game returns to the Academy home. (screens/AcademyScreen.tsx:70)
- [x] Opening a game slides it in from the right in 220 ms. (screens/AcademyScreen.tsx:177)
- [x] Opening a game gives a light selection haptic. (screens/AcademyScreen.tsx:119)
- [x] Nothing about a game in progress is saved: backing out throws away the current question, the in-game streak and any Jeopardy board, while points already earned are kept. (components/academy/QuizGame.tsx:27)
- [x] No game or card in this slice checks for Pro: the Academy games are free at every level (the code only carries comments marking where a Pro gate could go later). (components/academy/ReadTheScoreGame.tsx:51)
- [x] No game or card in this slice reads the app language: game chrome, questions, answers and explanations are English only, also when the app is set to Spanish. (lib/facts.ts:5)

#### Shared in-game header, points and streak (same code copied into every game except Match Up)

- [x] Slim header line at the top of the game: category emoji, rank badge emoji, rank name and lifetime points, for example "Rookie · 40 pts". (components/academy/QuizGame.tsx:167) [CHANGED: the drawn sport icon and drawn rank badge replace the two emoji; one shared header, components/academy/kit/scoreHeader.tsx]
- [x] Second header line shows the in-game streak as "N in a row!", with a target emoji from 1, one fire emoji from 3 and two fire emojis from 5. (components/academy/QuizGame.tsx:155) [CHANGED: drawn target and flame icons replace the emoji]
- [x] Before the first correct answer the streak line shows a prompt in muted text; each game has its own wording. (components/academy/QuizGame.tsx:158)
- [x] The streak counter bounces on every correct answer, with a bigger bounce at 3, 5, 7 and 10. (components/academy/QuizGame.tsx:62)
- [x] Milestone banner over the header for about 2 seconds: "Heating up!" at 3, "On fire!" at 5, "Unstoppable!" at 7, "Legendary!" at 10. (components/academy/QuizGame.tsx:70) [2.0: the words in the display face with a drawn icon, covering the header]
- [x] On a correct answer a "+N" number floats up from the top right of the header and fades in about 1 second. (components/academy/QuizGame.tsx:109)
- [x] The "+N" float carries a fire emoji when a streak bonus was part of the award. (components/academy/QuizGame.tsx:211) [CHANGED: a drawn flame]
- [x] The points number in the header pulses larger for a moment on each award. (components/academy/QuizGame.tsx:119)
- [x] Points for a correct answer by level: Rookie 5, Beginner 10, Intermediate 20, Expert 40. (components/academy/QuizGame.tsx:17)
- [x] Streak bonus: plus 1 point for each answer already in the streak, capped at plus 10. (components/academy/QuizGame.tsx:204)
- [x] Wrong answers award nothing and reset the in-game streak to zero. (components/academy/QuizGame.tsx:216)
- [x] Rank-up moment: when an award crosses into a new rank, an orange "RANK UP!" panel with the new badge and rank name covers the header for about 2 seconds. (components/academy/QuizGame.tsx:190) [2.0: the drawn rank badge]
- [x] The float, milestone banner and rank-up panel never block taps. (components/academy/QuizGame.tsx:175)
- [x] The first answer in a game session, right or wrong, counts as today's activity for the daily streak. (components/academy/QuizGame.tsx:96)
- [x] The first answer in a session also re-arms the 7 pm "come back" reminder, only when Game Alerts is switched on. (components/academy/QuizGame.tsx:99)
- [x] Reaching 5 in a row marks a "happy moment" that can lead to the store rating prompt after leaving the game. (components/academy/QuizGame.tsx:60)
- [x] A wrong answer cancels a pending happy moment. (components/academy/QuizGame.tsx:216)
- [x] The in-game streak is never saved; it ends when the user leaves the game. (components/academy/QuizGame.tsx:37)
- [x] The same header and feedback block is repeated word for word in Read the Score, Crest Rush, Kit Clash, Higher or Lower, Zone Tap and Jeopardy. (components/academy/ReadTheScoreGame.tsx:98) [CHANGED: no longer copied; every game uses the one kit header]

#### Shared explanation card shown after an answer (VerdictCard)

- [x] Read the Score, Crest Rush, Kit Clash, Higher or Lower, Zone Tap and Jeopardy all show the same explanation card under the answers once the user has answered. (components/FieldEngine.tsx:515) [now components/academy/kit/chrome.tsx VerdictCard, with the marker circle]
- [x] The card stays hidden until an answer is given (or the timer runs out). (components/FieldEngine.tsx:521)
- [x] Top row of the card: a green or red result tag plus a neutral tag naming the question's tier (ROOKIE, BEGINNER, INTERMEDIATE, EXPERT). (components/FieldEngine.tsx:525)
- [x] Headline of the card: a short title for the ruling (the score verdict, the team name, the stat comparison or the term). (components/FieldEngine.tsx:529)
- [x] Four depth tabs (Rookie, Beginner, Intermediate, Expert) let the user re-read the same explanation at any depth. (components/FieldEngine.tsx:496)
- [x] The body text under the tabs is the "why" explanation for the selected depth. (components/FieldEngine.tsx:531)
- [x] The depth tabs start on the user's app level and only change this card, not the app-wide level. (components/academy/ReadTheScoreGame.tsx:76)
- [x] The depth tabs snap back to the user's app level on each new question. (components/academy/ReadTheScoreGame.tsx:214)
- [x] The "Next" button appears only after answering, in the filled orange style, left aligned under the card. (components/FieldEngine.tsx:540) [2.0: the orange Cta]

#### Quick Quiz

- [x] One multiple choice question at a time on a raised card inside a scrolling page. (components/QuizCard.tsx:277)
- [x] A row of four level pills sits at the top of the card: Rookie, Beginner, Intermediate, Expert; the highlighted pill is the current level. (components/QuizCard.tsx:255)
- [x] Tapping a level pill gives a selection haptic and changes the app-wide level (the same level Settings and the Live tab use), not just the quiz. (components/QuizCard.tsx:262)
- [x] Changing level or category resets the card to a fresh question from the new pool. (components/QuizCard.tsx:188)
- [x] Questions are pooled across all league keys of the category, then narrowed to the current level. (components/QuizCard.tsx:150)
- [x] The answer options are shuffled once per question, so the right answer is not always in the same place. (components/QuizCard.tsx:55)
- [x] Questions do not repeat until the whole pool for that level has been shown. (components/QuizCard.tsx:165)
- [x] Tapping an option locks all options; no changing the answer. (components/QuizCard.tsx:128)
- [x] Haptic on answering: success buzz for right, error buzz for wrong. (components/QuizCard.tsx:207)
- [x] After answering, the correct option turns green with a tick, a wrong pick turns red with a cross, and the other options dim to half strength. (components/QuizCard.tsx:249)
- [x] The chosen correct option does a small bounce. (components/QuizCard.tsx:99)
- [x] A wrong pick shakes side to side. (components/QuizCard.tsx:105)
- [x] The whole card does a small bounce on a correct answer. (components/QuizCard.tsx:213)
- [x] A random praise line shows on a correct answer (5 variants such as "Nice work!" and "Nailed it!"). (components/QuizCard.tsx:212) [2.0: the emoji are gone; a drawn tick or cross leads the line]
- [x] A random consolation line shows on a wrong answer (4 variants such as "So close!" and "Good try!"). (components/QuizCard.tsx:219) [2.0: emoji gone, long dash removed: "Not quite, but now you know!"]
- [x] EXPLANATION: one explanation sentence for the question fades in under the options after every answer, right or wrong. (components/QuizCard.tsx:298)
- [x] The quiz explanation is a single text per question; it has no depth tabs. (lib/facts.ts:227)
- [x] "Next question →" link appears bottom right after answering; there is no auto-advance and no skip before answering. (components/QuizCard.tsx:301) [2.0: the arrow is a drawn icon]
- [x] "Next question" is hidden when the level has only one question. (components/QuizCard.tsx:299)
- [x] Moving to the next question fades the card out and back in (about 150 ms each way). (components/QuizCard.tsx:237)
- [x] Empty state: when the category has no questions at the chosen level the card says there are no questions at this level yet and to try another level; the level pills stay usable. (components/QuizCard.tsx:308)
- [x] There are no rounds, no timer and no end screen: the quiz runs until the user leaves. (components/academy/QuizGame.tsx:197)
- [x] Points use the app-wide level at the moment of answering (5, 10, 20 or 40) plus the streak bonus. (components/academy/QuizGame.tsx:205)
- [x] Idle streak prompt reads "Answer correctly to heat up!". (components/academy/QuizGame.tsx:158)
- [x] Quick Quiz has no sport limit, so it is offered in all 11 categories, College Football included. (lib/academyGames.ts:52)
- [x] It is the first game in the list, so it is the "Featured" game on the Academy home for every category. (lib/academyGames.ts:48)
- [x] Option rows are at least 52 points tall; level pills at least 34 points tall. (components/QuizCard.tsx:339)
- [x] Level pill labels shrink to fit on one line. (components/QuizCard.tsx:267) [CHANGED: the shared LevelPills keep every name at full size and scroll sideways, as on the Live tab]

#### Match Up

- [x] Instruction line reads "Tap a term, then its meaning." (components/academy/MatchGame.tsx:272)
- [x] Board of two columns: 5 terms on the left, their 5 short meanings on the right, each column shuffled separately. (components/academy/MatchGame.tsx:77)
- [x] The meaning tiles use a different background shade from the term tiles. (components/academy/MatchGame.tsx:283)
- [x] Tap order is free: term first or meaning first both work. (components/academy/MatchGame.tsx:221)
- [x] The first tap selects a tile: orange border, slight enlargement, selection haptic. (components/academy/MatchGame.tsx:218)
- [x] Tapping another tile in the same column moves the selection there. (components/academy/MatchGame.tsx:219)
- [x] Correct pair: success haptic, both tiles turn green, dim to half strength and lock. (components/academy/MatchGame.tsx:224)
- [x] Wrong pair: error haptic, both tiles flash red and shake, selection clears. (components/academy/MatchGame.tsx:230)
- [x] Taps are ignored for about half a second (520 ms) while a wrong pair is shaking. (components/academy/MatchGame.tsx:233)
- [x] Each correct pair awards a flat 5 points, whatever the user's level. (components/academy/MatchGame.tsx:227)
- [x] A "+5" number floats up in the header on each correct pair. (components/academy/MatchGame.tsx:228)
- [x] Progress line under the board: "N / 5 matched". (components/academy/MatchGame.tsx:287)
- [x] Round complete card: "Round complete!", "Nice pairing. Deal a fresh board?" and a "Next round →" button. (components/academy/MatchGame.tsx:264) [2.0: a state card with a trophy icon; the button reads "Next round"]
- [x] "Next round" deals 5 new random pairs; rounds are endless and there is no final summary. (components/academy/MatchGame.tsx:237)
- [x] Finishing a round marks a "happy moment" for the rating prompt; a wrong pair cancels it. (components/academy/MatchGame.tsx:207)
- [x] NO EXPLANATION: the full definition of a term is never shown in this game, before or after a match; only the short meaning label appears. (components/academy/MatchGame.tsx:71)
- [x] Header shows only the rank and points line; there is no in-game streak counter, no milestone banner and no "RANK UP!" panel in this game. (components/academy/MatchGame.tsx:247)
- [x] Match Up does not count toward the daily streak and does not arm the reminder. (components/academy/MatchGame.tsx:152)
- [x] No timer, no hints, no skip; a wrong pair costs nothing. (components/academy/MatchGame.tsx:229)
- [x] Empty state "Not enough terms yet for this sport." exists but cannot be reached today (every glossary has more than 5 labelled terms). (components/academy/MatchGame.tsx:260)
- [x] Terms come from the glossary of every league key in the category, with duplicates removed. (components/academy/MatchGame.tsx:157)
- [x] If a term had no short label, the first four words of its definition would be used instead. (components/academy/MatchGame.tsx:49)
- [x] The same content is used at every level: the glossary has no tiers. (lib/glossary/types.ts:11)
- [x] Offered in 10 categories; not offered for College Football. (lib/academyGames.ts:65)
- [x] WNBA uses the NBA term list. (lib/glossary/index.ts:29)
- [x] Tiles are at least 64 points tall and show up to 3 lines of text. (components/academy/MatchGame.tsx:308)

#### Read the Score

- [x] A question about a scoreboard is shown above a drawn scoreboard, with 2 to 4 answer buttons below. (components/academy/ReadTheScoreGame.tsx:267)
- [x] The scoreboard is a drawing, always dark navy with amber numbers in both themes, sized to the screen width. (lib/readTheScoreArt.tsx:23)
- [x] Baseball board: both teams and runs, inning with top or bottom arrow, a base diamond showing runners, and lamps for balls, strikes and outs. (lib/readTheScoreArt.tsx:116)
- [x] Football board: teams and scores, possession arrow, timeout lamps, and a strip with quarter, clock, down and distance, and ball position. (lib/readTheScoreArt.tsx:146)
- [x] Basketball board: teams and scores, team fouls with a bonus marker, and a strip with period, game clock and shot clock. (lib/readTheScoreArt.tsx:163)
- [x] Hockey board: teams and scores, shots on goal, an orange situation badge (such as a power play), period and clock. (lib/readTheScoreArt.tsx:177)
- [x] Soccer board: home and away names, one big centred score, a minute chip and an optional note line. (lib/readTheScoreArt.tsx:196)
- [x] Rugby board: teams and scores, optional tally of tries, conversions, penalties and drop goals with a legend, clock or note. (lib/readTheScoreArt.tsx:222)
- [x] Tennis board: two players, games per set, current game points, a green dot for the server and a "SERVING" legend. (lib/readTheScoreArt.tsx:254)
- [x] Golf has three boards: a leaderboard (position, player, to par, thru), a single hole card (hole, par, strokes) and a match play card. (lib/readTheScoreArt.tsx:282)
- [x] Golf leaderboard colours: under par red, even white, over par blue. (lib/readTheScoreArt.tsx:276)
- [x] Cricket board: batting side, big runs/wickets figure, overs (with limit), optional target and note. (lib/readTheScoreArt.tsx:341)
- [x] Team and player names on the boards are made up; no real results are used. (lib/readTheScore.ts:8)
- [x] Tapping an answer locks the buttons; the right answer turns green and a wrong pick turns red. (components/academy/ReadTheScoreGame.tsx:284)
- [x] Haptic on answering: success buzz for right, error buzz for wrong. (components/academy/ReadTheScoreGame.tsx:193)
- [x] EXPLANATION: the shared explanation card appears after every answer, tagged "CORRECT" or "NOT QUITE", with the tier, a title and the four depth tabs. (components/academy/ReadTheScoreGame.tsx:302)
- [x] Every scoreboard question carries its own four explanations (Rookie, Beginner, Intermediate, Expert wording). (lib/readTheScore.ts:84)
- [x] "Next board →" button appears after answering; no timer, no skip, no auto-advance. (components/academy/ReadTheScoreGame.tsx:313)
- [x] Questions are drawn from the user's level in a shuffled deck with no repeats; when the deck runs out it is reshuffled. (components/academy/ReadTheScoreGame.tsx:216)
- [x] If a level ever had no questions the whole bank would be served instead of a blank game. (lib/readTheScore.ts:134)
- [x] Points follow the tier of the question that was answered (5, 10, 20 or 40) plus the streak bonus. (components/academy/ReadTheScoreGame.tsx:198)
- [x] Idle streak prompt reads "Read the board, make the call!". (components/academy/ReadTheScoreGame.tsx:227)
- [x] Empty state "No scoreboards for this sport yet" exists but cannot be reached today. (components/academy/ReadTheScoreGame.tsx:263)
- [x] No endless rounds counter and no end screen: play continues until the user leaves. (components/academy/ReadTheScoreGame.tsx:212)
- [x] Offered in 10 categories; not offered for College Football. (lib/academyGames.ts:79)
- [x] All soccer league keys share one soccer bank and both rugby keys share one rugby bank. (lib/readTheScore.ts:107)
- [x] WNBA has its own scoreboard bank (10 minute quarters and so on), not the NBA one. (lib/readTheScoreBank/wnba.ts:6)
- [x] All content is stored in the app: the game works fully offline. (lib/readTheScore.ts:2)

#### Crest Rush

- [x] Loading state: a spinner with "Calling up the teams…". (components/academy/TeamPickGame.tsx:362)
- [x] Team names, crests and colours are fetched live from ESPN (no account needed), with an 8 second timeout. (lib/espnTeams.ts:144)
- [x] A failed fetch is retried once automatically after 0.4 seconds. (lib/espnTeams.ts:177)
- [x] A successful fetch is kept in memory for the session and saved on the phone under espnTeams:v1:(sport). (lib/espnTeams.ts:241)
- [x] When the network fails, the last saved team list is used silently, however old it is. (lib/espnTeams.ts:246)
- [x] Offline with nothing saved: a card with a satellite dish emoji says the league could not be reached, to check the connection and try again, and that points and streak are safe. (components/academy/TeamPickGame.tsx:370) [CHANGED: a drawn offline-cloud icon]
- [x] The offline card has a "Try again" button that reloads. (components/academy/TeamPickGame.tsx:373)
- [x] The same offline card also appears if fewer than 4 usable teams come back. (components/academy/TeamPickGame.tsx:80)
- [x] Question type 1: one big crest on a light panel with "Whose crest is this?" and 4 team name buttons. (lib/espnTeams.ts:514)
- [x] Question type 2 (about 45% of rounds above Rookie): a team name in a panel with "Which crest belongs to the (team)?" and a 2 by 2 grid of 4 crest tiles. (components/academy/TeamPickGame.tsx:125)
- [x] Rookie level only ever gets type 1 (crest to name). (lib/espnTeams.ts:420)
- [x] Rookie level draws from a short list of famous teams per sport and uses very different-looking wrong answers. (lib/espnTeams.ts:434)
- [x] Beginner uses random wrong answers; Intermediate uses similar teams (same city, same initial, close colours). (lib/espnTeams.ts:389)
- [x] Expert uses the three closest lookalikes and shows only a zoomed-in corner of the crest with "Zoomed way in, whose crest is this?". (lib/espnTeams.ts:427)
- [x] The zoomed crest is enlarged 2.6 times and pushed toward a corner that is always the same for a given team. (lib/crestKitArt.tsx:51)
- [x] Countdown bar under the question shrinks from full to empty: 20 seconds Rookie, 15 Beginner, 12 Intermediate, 9 Expert. (components/academy/TeamPickGame.tsx:40)
- [x] The countdown stops the moment the user answers. (components/academy/TeamPickGame.tsx:277)
- [x] Timer expiry: error haptic, streak resets, the right answer is highlighted, the card is tagged "TIME'S UP", and it still counts as daily activity. (components/academy/TeamPickGame.tsx:174)
- [x] Answer feedback: right name button turns green, wrong pick turns red; in the crest grid the right tile gets a green border and a wrong pick a red border. (components/academy/TeamPickGame.tsx:415)
- [x] Haptic on answering: success buzz for right, error buzz for wrong. (components/academy/TeamPickGame.tsx:281)
- [x] EXPLANATION: the shared explanation card appears after every answer with the team's full name as the title. (components/academy/TeamPickGame.tsx:465)
- [x] The explanation is written from the live team data at four depths: colours and nickname (Rookie), league and city (Beginner), scoreboard abbreviation (Intermediate), full identity summary (Expert). (lib/espnTeams.ts:485)
- [x] "Next team →" button appears after answering or timing out; no skip button, no auto-advance. (components/academy/TeamPickGame.tsx:471)
- [x] Teams do not repeat until the whole deck has been played, then it reshuffles. (components/academy/TeamPickGame.tsx:304)
- [x] If the question crest image fails to load, that team is silently skipped for the session and the next team is dealt. (components/academy/TeamPickGame.tsx:315)
- [x] A crest that cannot load shows a shield emoji placeholder instead of a blank. (lib/crestKitArt.tsx:46)
- [x] Crest panels are always light grey, in both themes, so dark crests stay visible. (lib/crestKitArt.tsx:22)
- [x] Points follow the user's level (5, 10, 20 or 40) plus the streak bonus. (components/academy/TeamPickGame.tsx:285)
- [x] Idle streak prompt reads "Know the crest, name the team!". (components/academy/TeamPickGame.tsx:324)
- [x] Endless play, no end screen. (components/academy/TeamPickGame.tsx:299)
- [x] Offered for MLB, NFL, NBA, WNBA, NHL, Soccer, Rugby and Cricket; not for Tennis, Golf or College Football. (lib/academyGames.ts:92)
- [x] Soccer teams are the Premier League plus La Liga only. (lib/espnTeams.ts:56)
- [x] Rugby teams are the 20 Rugby World Cup nations. (lib/espnTeams.ts:60)
- [x] Cricket uses a fixed list of 12 Test nations stored in the app (flags as crests), so the team list itself never needs the network. (lib/espnTeams.ts:90)
- [x] College Football is deliberately left out so pro crests never appear under a college heading. (lib/espnTeams.ts:69)

#### Kit Clash

- [x] Same engine, loading card, offline card, countdown, scoring, explanation card and "Next team" button as Crest Rush. (components/academy/KitClashGame.tsx:8)
- [x] The question is two colour swatches side by side on a light panel, with no text or crest, and "Which team wears these colors?". (lib/crestKitArt.tsx:88)
- [x] Answers are always 4 team name buttons (never a crest grid). (lib/espnTeams.ts:419)
- [x] Only teams with two different known colours are used. (lib/espnTeams.ts:272)
- [x] Teams whose colours are nearly identical to the answer are never offered as wrong answers, so a round is always answerable. (lib/espnTeams.ts:351)
- [x] Difficulty by level comes from how close the wrong answers' colours are (far apart for Rookie, nearest for Expert). (lib/espnTeams.ts:379)
- [x] Rugby second colours and the cricket colours are stored in the app because ESPN does not supply them. (lib/espnTeams.ts:108)
- [x] Idle streak prompt reads "Two colors, one team!". (components/academy/TeamPickGame.tsx:323)
- [x] EXPLANATION: same four-depth team explanation as Crest Rush. (components/academy/TeamPickGame.tsx:468)
- [x] Offered for the same 8 categories as Crest Rush. (lib/academyGames.ts:104)

#### Higher or Lower

- [x] Loading state: a spinner with "Pulling up the standings…". (components/academy/HigherOrLowerGame.tsx:324)
- [x] League tables are fetched live from ESPN with an 8 second timeout and one automatic retry. (lib/standings.ts:644)
- [x] A successful fetch is kept for the session and saved on the phone under standings:v1:(sport); the saved copy is used silently when the network fails. (lib/standings.ts:768)
- [x] Offline with nothing saved: a card with a satellite dish emoji says the standings could not be reached, to check the connection and try again, and that points and streak are safe, with a "Try again" button. (components/academy/HigherOrLowerGame.tsx:332) [CHANGED: a drawn offline-cloud icon]
- [x] Season not started: a card with a calendar emoji says every team is level and to check back once the games begin, with a "Check again" button. (components/academy/HigherOrLowerGame.tsx:346) [CHANGED: a drawn calendar icon]
- [x] If the current table is all zeros, last season's final table is fetched and used instead. (lib/standings.ts:732)
- [x] The question names its league and season inside the sentence: "So far in the (season) (league) season, which team..." while in progress. (lib/standings.ts:886)
- [x] For a finished or prior season the wording becomes "In the (season) (league) season (final table), ...". (lib/standings.ts:885)
- [x] Two team cards side by side with a round "VS" badge between them; each card shows crest, team name and abbreviation. (components/academy/HigherOrLowerGame.tsx:383)
- [x] The user taps one of the two cards to answer; both lock after the tap. (components/academy/HigherOrLowerGame.tsx:372)
- [x] After answering, each card reveals its real number in a chip (green chip on the correct card, dark chip on the other). (lib/higherLowerArt.tsx:68)
- [x] The correct card gets a green border and a wrong pick gets a red border. (lib/higherLowerArt.tsx:45)
- [x] Space for the number chip is reserved so the cards do not jump when it appears. (lib/higherLowerArt.tsx:106)
- [x] Countdown bar: 20 seconds Rookie, 15 Beginner, 12 Intermediate, 9 Expert. (components/academy/HigherOrLowerGame.tsx:40)
- [x] Timer expiry: error haptic, streak resets, numbers are revealed, the card is tagged "TIME'S UP", and it still counts as daily activity. (components/academy/HigherOrLowerGame.tsx:151)
- [x] Haptic on answering: success buzz for right, error buzz for wrong. (components/academy/HigherOrLowerGame.tsx:258)
- [x] EXPLANATION: the shared explanation card appears after every answer, titled with the stat and both teams' numbers. (components/academy/HigherOrLowerGame.tsx:413)
- [x] The explanation teaches what the stat means at four depths, filled in with the two teams' live numbers. (lib/standings.ts:934)
- [x] "Next matchup →" button appears after answering or timing out; no skip, no auto-advance, endless play, no end screen. (components/academy/HigherOrLowerGame.tsx:419)
- [x] Level changes which stat is asked (Rookie: wins, up to Expert: differential or net run rate). (lib/standings.ts:958)
- [x] Level also changes how far apart the two teams are (Rookie: far apart, Expert: nearly level). (lib/standings.ts:858)
- [x] Some questions ask for the lower number (fewer losses, fewer points allowed) and the wording says so in capitals. (lib/standings.ts:199)
- [x] Two teams tied on the stat, or showing the same number, are never paired. (lib/standings.ts:849)
- [x] The last 12 pairings are avoided so matchups do not repeat straight away. (components/academy/HigherOrLowerGame.tsx:48)
- [x] Both teams always come from the same league table. (lib/standings.ts:105)
- [x] Soccer uses the Premier League and La Liga tables. (lib/standings.ts:114)
- [x] Rugby uses the Rugby World Cup pools, Super Rugby Pacific and the United Rugby Championship. (lib/standings.ts:118)
- [x] Cricket uses the World Test Championship and the IPL. (lib/standings.ts:123)
- [x] Stats asked per sport: MLB 6, NFL 6, NBA 6, WNBA 5, NHL 5, Soccer 4, Rugby 6, Cricket 4. (lib/standings.ts:185)
- [x] A missing crest shows a shield emoji and the round stays playable. (lib/higherLowerArt.tsx:52)
- [x] Team names shrink to fit on two lines. (lib/higherLowerArt.tsx:62)
- [x] Team cards are always light grey, in both themes. (lib/higherLowerArt.tsx:21)
- [x] Points follow the user's level (5, 10, 20 or 40) plus the streak bonus. (components/academy/HigherOrLowerGame.tsx:262)
- [x] Idle streak prompt reads "Read the table, pick the leader!". (components/academy/HigherOrLowerGame.tsx:287)
- [x] Offered for MLB, NFL, NBA, WNBA, NHL, Soccer, Rugby and Cricket; not for Tennis, Golf or College Football. (lib/academyGames.ts:117)

#### Zone Tap

- [x] A "tap where..." question is shown above a drawn playing surface for the sport. (components/academy/ZoneTapGame.tsx:497)
- [x] 2 to 5 amber highlighted zones (circles, or dashed rectangles for areas) sit on the surface; exactly one is right. (lib/zoneTapRegions.ts:48)
- [x] The user answers by tapping a zone on the drawing, not by picking from a list. (components/academy/ZoneTapGame.tsx:367)
- [x] Each zone has an invisible larger tap area behind it (about 44 points on screen) so small zones are easy to hit. (components/academy/ZoneTapGame.tsx:372)
- [x] Hint line under the drawing reads "Tap one of the highlighted zones." before answering. (components/academy/ZoneTapGame.tsx:504)
- [x] After answering, the hint changes to say the green zone is the right spot (two wordings, for right and wrong). (components/academy/ZoneTapGame.tsx:503)
- [x] After answering, the right zone turns teal green (also after a miss), a wrong tap turns red and the other zones fade. (components/academy/ZoneTapGame.tsx:364)
- [x] A ring bursts outward from the tapped zone for 0.6 seconds, teal for right and red for wrong. (components/academy/ZoneTapGame.tsx:312)
- [x] Haptic on answering: success buzz for right, error buzz for wrong. (components/academy/ZoneTapGame.tsx:314)
- [x] Context drawn under the zones to set the scene: a sport-styled ball or puck, orange attacking and blue defending player dots with small labels, flags and dashed guide lines with arrows. (components/academy/ZoneTapGame.tsx:74)
- [x] Surfaces by sport: baseball diamond, football field, basketball court, hockey rink, soccer pitch, rugby pitch, tennis court, golf hole, cricket ground. (lib/zoneTap.ts:47)
- [x] The football field shows the line of scrimmage marker under the zones. (components/academy/ZoneTapGame.tsx:426)
- [x] On the golf hole, a question that places its own flag hides the default pin so only one flag shows. (components/academy/ZoneTapGame.tsx:448)
- [x] EXPLANATION: the shared explanation card appears after every tap, tagged "CORRECT" or "NOT QUITE", with tier, title and four depth tabs. (components/academy/ZoneTapGame.tsx:509)
- [x] Every zone question carries its own four explanations. (lib/zoneTapRegions.ts:55)
- [x] "Next spot →" button appears after answering; no timer, no skip, no auto-advance, endless play. (components/academy/ZoneTapGame.tsx:520)
- [x] Questions come from the user's level in a shuffled deck with no repeats, reshuffled when it runs out. (components/academy/ZoneTapGame.tsx:339)
- [x] Points follow the tier of the question answered (5, 10, 20 or 40) plus the streak bonus. (components/academy/ZoneTapGame.tsx:319)
- [x] Idle streak prompt reads "Tap the spot on the field!". (components/academy/ZoneTapGame.tsx:457)
- [x] Empty state "No field scenarios for this sport yet" exists but cannot be reached today. (components/academy/ZoneTapGame.tsx:493)
- [x] Offered in 10 categories; not offered for College Football. (lib/academyGames.ts:151)
- [x] WNBA reuses the NBA court questions unchanged. (lib/zoneTapBank/wnba.ts:10)
- [x] All content is stored in the app: the game works fully offline. (lib/zoneTap.ts:2)

#### Sportswise Jeopardy

- [x] Loading state: a spinner with "Setting up the board…" while the live columns are fetched. (components/academy/JeopardyGame.tsx:484)
- [x] The board is a grid of columns, each with an icon and a short title on top and 5 value tiles below: 100, 200, 300, 400, 500. (components/academy/jeopardyTiles.tsx:84) [2.0: drawn column icons]
- [x] Rows are a difficulty ladder: 100 Rookie, 200 Beginner, 300 Intermediate, 400 Expert, 500 a second Expert clue. (lib/jeopardy.ts:61)
- [x] The board difficulty does not follow the user's level; every board has all tiers. (lib/jeopardy.ts:163)
- [x] Possible columns, in fixed order: Crests, Scores, Signals, Zones, Standings, Terms. (lib/jeopardy.ts:69)
- [x] MLB, NFL, NBA, WNBA, NHL, Soccer, Rugby and Cricket get all 6 columns (30 tiles, 9000 maximum). (lib/jeopardy.ts:424)
- [x] Tennis and Golf get a narrower 3-column board: Scores, Zones, Terms (15 tiles, 4500 maximum). (lib/jeopardy.ts:16)
- [x] Columns stretch to share the width, so a 3-column board has broad tiles and a 6-column board narrow ones. (components/academy/jeopardyTiles.tsx:363)
- [x] Offline with nothing saved, the Crests and Standings columns are dropped and a note says they are unavailable offline and how many columns are being played. (components/academy/JeopardyGame.tsx:518)
- [x] Hint under a fresh board: pick any tile, higher rows are harder and worth more. (components/academy/JeopardyGame.tsx:524)
- [x] After the first answer the hint becomes "N tiles to go." (components/academy/JeopardyGame.tsx:525)
- [x] Tiles can be opened in any order. (components/academy/JeopardyGame.tsx:257)
- [x] An opened clue shows a chip with the column icon, column name and value, plus a tier chip. (components/academy/jeopardyTiles.tsx:104) [2.0: drawn column icon]
- [x] Before answering, a "‹ Board" link returns to the board and leaves that tile unanswered. (components/academy/JeopardyGame.tsx:415) [2.0: a small back pill]
- [x] Scores clue: a Read the Score scoreboard with its answer buttons. (components/academy/JeopardyGame.tsx:291)
- [x] Signals clue: an animated referee figure with answer buttons; the animation freezes once answered. (components/academy/JeopardyGame.tsx:310)
- [x] Crests clue: always crest to name with 4 name buttons; the two Expert rows use the zoomed crest. (lib/jeopardy.ts:242)
- [x] If the crest image fails inside a clue, a "Crest unavailable, answer from the options" panel replaces it and the tile stays answerable. (components/academy/jeopardyTiles.tsx:355)
- [x] Zones clue: the Zone Tap field with tappable zones and the same hint lines, without the burst ring. (components/academy/JeopardyGame.tsx:356)
- [x] Standings clue: the Higher or Lower two-card comparison with numbers revealed after the tap. (components/academy/JeopardyGame.tsx:379)
- [x] Terms clue: the term shown large with "What does (term) mean?" and 4 short meaning buttons. (lib/jeopardy.ts:349)
- [x] There is no countdown anywhere in Jeopardy, including Crests and Standings clues. (components/academy/JeopardyGame.tsx:226)
- [x] Haptic on answering: success buzz for right, error buzz for wrong. (components/academy/JeopardyGame.tsx:231)
- [x] EXPLANATION: the shared explanation card appears after every clue, tagged "+(value) BANKED" when right or "NOT QUITE" when wrong, with the four depth tabs. (components/academy/JeopardyGame.tsx:427)
- [x] Scores, Signals, Zones, Crests and Standings clues reuse each game's own four-depth explanation. (components/academy/JeopardyGame.tsx:432)
- [x] Terms clues show the glossary definition; it is the same text on all four depth tabs. (lib/jeopardy.ts:344)
- [x] After answering, the only way back is the "Back to board →" button (or leaving the game). (components/academy/JeopardyGame.tsx:435)
- [x] An answered tile shows a green tick or red cross, fades to about half strength and cannot be reopened. (components/academy/jeopardyTiles.tsx:80) [2.0: the tile edge is also green or red (fault 7.2)]
- [x] The header shows a bank emoji and the session's banked board points next to the rank line. (components/academy/JeopardyGame.tsx:456) [CHANGED: a drawn cash icon]
- [x] Board points (100 to 500) are a session score only; they are not added to the rank. (components/academy/JeopardyGame.tsx:243)
- [x] Rank points per correct clue use the normal scale by the clue's tier (5, 10, 20 or 40) plus the streak bonus. (components/academy/JeopardyGame.tsx:236)
- [x] Idle streak prompt reads "Clear the board!". (components/academy/JeopardyGame.tsx:445)
- [x] When every tile is answered a summary card replaces the board. (components/academy/JeopardyGame.tsx:500)
- [x] Summary headline: "CLEAN SWEEP!" for all right, "BOARD CLEARED!" with party emoji for 70% or more, plain "BOARD CLEARED" otherwise. (components/academy/jeopardyTiles.tsx:300) [CHANGED: no emoji; a drawn trophy or sparkle icon sits above the headline]
- [x] Summary shows the banked total in large type with "points banked of (maximum)". (components/academy/jeopardyTiles.tsx:308)
- [x] Summary shows three boxes: tiles won out of total, best streak, and XP earned this board. (components/academy/jeopardyTiles.tsx:312)
- [x] Summary shows current rank and points, and either points to the next rank or "Top rank, legend status". (components/academy/jeopardyTiles.tsx:328)
- [x] "New board →" button on the summary builds a fresh board and resets the session tallies and streak. (components/academy/jeopardyTiles.tsx:335)
- [x] Clearing the board gives a success haptic, records daily activity again and re-arms the reminder. (components/academy/JeopardyGame.tsx:175)
- [x] Clues on one board do not repeat within a column. (lib/jeopardy.ts:144)
- [x] Error state "Couldn't build a board right now" with a "Try again" button exists but is effectively unreachable. (components/academy/JeopardyGame.tsx:491)
- [x] Offered in 10 categories; not offered for College Football. (lib/academyGames.ts:165)
- [x] The Terms column needs at least 8 labelled glossary terms, which every sport has. (lib/jeopardy.ts:284)

#### Signal Decoder (exists in code but hidden)

- [x] The standalone Signal Decoder game (animated referee signals, four answers, explanation card, "Next signal") is fully built but commented out of the game list, so users cannot open it. (lib/academyGames.ts:126)
- [x] Its referee animations and questions are still seen by users through the Signals column of Jeopardy (7 sports, plus WNBA using the NBA signals). (lib/jeopardy.ts:410)

#### Did You Know card

- [x] Card with an orange left edge, a label with a light bulb emoji reading "DID YOU KNOW?", and one fact. (components/DidYouKnow.tsx:63) [CHANGED: a drawn bulb icon]
- [x] "Next fact →" link bottom right fades the fact out, swaps in a different random fact and fades it in (150 ms each way). (components/DidYouKnow.tsx:56)
- [x] The next fact is never the same as the one just shown. (components/DidYouKnow.tsx:49)
- [x] The "Next fact" link is hidden when the category has only one fact. (components/DidYouKnow.tsx:65)
- [x] The whole card is hidden when the category has no facts. (components/DidYouKnow.tsx:46)
- [x] Changing category shows a fresh fact for the new category. (components/DidYouKnow.tsx:36)
- [x] Facts are pooled across every league key of the category. (lib/facts.ts:219)
- [x] Date dependent: seasonal facts appear only inside their date window and the card opens on one when a window is active. (components/DidYouKnow.tsx:31)
- [x] After the opening fact, "Next fact" picks at random from seasonal and normal facts alike. (components/DidYouKnow.tsx:49)
- [x] The window is checked against the phone's own local date, first day shown to first day not shown. (lib/seasonal.ts:16)
- [x] Seasonal window 1: NBA Cup facts (4) in the NBA category from 30 Oct 2026 up to 12 Dec 2026. (lib/facts.ts:190)
- [x] Seasonal window 2: College Football Playoff facts (5) in the College Football category from 6 Dec 2026 up to 26 Jan 2027. (lib/facts.ts:191)
- [x] Seasonal window 3: holiday game facts for NBA (3) and NFL (3) from 23 Dec to 27 Dec 2026. (lib/facts.ts:193)
- [x] Seasonal facts drop out by themselves when the window closes, with no app update. (lib/seasonal.ts:4)
- [x] Normal facts are the same at every level and are English only. (lib/facts.ts:31)
- [x] All 11 categories have facts: about 7 per league key (Rugby 14, Soccer 42 entries including repeats). (lib/facts.ts:68)
- [x] The card is not tappable apart from the "Next fact" link; nothing is remembered between app opens. (components/DidYouKnow.tsx:66)

#### Rank card, points and daily streak

- [x] Rank card shows the rank badge emoji, a small label ("YOUR ACADEMY RANK" on the Academy home), the rank name and total points. (components/RankCard.tsx:27) [CHANGED: the drawn rank badge in an orange disc]
- [x] The small label is a setting of the card, default "YOUR RANK", so Coach's Corner can show the same card with other wording. (components/RankCard.tsx:10)
- [x] Progress bar toward the next rank, with text "points / next threshold → next rank name and badge". (components/RankCard.tsx:40)
- [x] The progress bar animates to its new width over 0.6 seconds whenever points change. (components/RankCard.tsx:20)
- [x] At the top rank the bar is replaced by "Legend, maxed" with a crown emoji. (components/RankCard.tsx:44) [CHANGED: a drawn crown]
- [x] Five ranks: Rookie 0, Starter 100, All-Star 300, Champion 700, Legend 1500 points. (lib/appState.tsx:31)
- [x] Rank badges: Rookie beginner mark, Starter star, All-Star glowing star, Champion trophy, Legend crown. (lib/appState.tsx:53) [changed: the five badges are drawn icons now: a sprout for Rookie, an outlined star, a shooting star, a trophy and a crown]
- [x] There is one lifetime points total shared by every Academy game and Coach's Corner; it only ever goes up. (lib/appState.tsx:261)
- [x] Points are remembered between app opens (saved on the phone as progression_points). (lib/appState.tsx:75)
- [x] Crossing into a new rank marks a "happy moment" for the rating prompt, from any game. (lib/appState.tsx:265)
- [x] Daily streak: the first activity of a local calendar day adds 1 if the last activity was yesterday, restarts at 1 after a gap, and does nothing more that day. (lib/appState.tsx:252)
- [x] The day boundary uses the phone's local date, not UTC. (lib/appState.tsx:11)
- [x] The daily streak is remembered between app opens (saved as quiz_daily_streak with the count and last date). (lib/appState.tsx:74)
- [x] The level chosen in the Quick Quiz pills is remembered between app opens (saved as user_level; default Beginner). (lib/appState.tsx:72)
- [x] Games that feed the daily streak: Quick Quiz, Read the Score, Crest Rush, Kit Clash, Higher or Lower, Zone Tap, Jeopardy; Match Up does not. (components/academy/ZoneTapGame.tsx:255)

#### Quiz reminder notification and rating prompt

- [x] One local reminder is scheduled for the next 7:00 pm local time (today if still before 7 pm, otherwise tomorrow). (lib/notifications.ts:91)
- [x] Each new schedule replaces the old one, so reminders never stack. (lib/notifications.ts:85)
- [x] With a daily streak of 2 or more the reminder says "Keep your streak alive!" and names the streak length. (lib/notifications.ts:97)
- [x] Otherwise the reminder says "Ready for today's quiz?". (lib/notifications.ts:102)
- [x] The reminder is only scheduled when notification permission is granted; it does nothing in Expo Go or on a simulator. (lib/notifications.ts:82)
- [x] Games only arm it when the Game Alerts setting is on, once per game session. (components/academy/TeamPickGame.tsx:224)
- [x] Happy moments set by games: 5 in a row, a finished Match Up round, and a rank-up. (lib/reviewPrompt.ts:40)
- [x] On backing out of a game to the Academy home with a happy moment pending, the app waits 1.5 seconds and then may show the system store rating sheet. (lib/reviewPrompt.ts:48) [changed: on Android the phone's own back button, new in 2.0, also returns to the Academy home but does not run the rating check; the on-screen back button still does]
- [x] The rating sheet is skipped if the user has already left the Academy home or the app is in the background. (lib/reviewPrompt.ts:54)
- [x] Rating rules: never in the first session after install, never if the paywall opened this session, once per app version, and at least 120 days apart. (lib/reviewDecision.ts:39)
- [x] The date and version of the last rating ask are remembered on the phone (saved as review_prompt). (lib/reviewPrompt.ts:11)

#### Which category gets which game, and content banks

- [x] MLB, NFL, NBA, WNBA, NHL, Soccer, Rugby and Cricket show all 8 games. (lib/academyGames.ts:179)
- [x] Tennis and Golf show 5 games: Quick Quiz, Match Up, Read the Score, Zone Tap, Jeopardy. (lib/academyGames.ts:90)
- [x] College Football shows 1 game only: Quick Quiz. (lib/academyCategories.ts:22)
- [x] College Football quiz bank: 5 questions in total, 3 Beginner and 2 Intermediate, none at Rookie or Expert. (lib/facts.ts:614)
- [x] Quiz bank sizes for MLB, NFL, NBA, NHL, Tennis: about 54 to 56 questions each across all four levels. (lib/facts.ts:298)
- [x] Quiz bank sizes for WNBA, Golf, Cricket: about 49 to 51 questions each across all four levels. (lib/facts.ts:529)
- [x] Soccer quiz pool: a general soccer set (29, with 18 Rookie) plus Premier League (26), La Liga (22) and World Cup (25) sets that have no Rookie questions. (lib/facts.ts:580)
- [x] Rugby quiz pool: a general rugby set (28, with 17 Rookie) plus a Major League Rugby set (22, no Rookie questions). (lib/facts.ts:610)
- [x] Read the Score banks: 10 sports (MLB, NFL, NBA, WNBA, NHL, Soccer, Rugby, Tennis, Golf, Cricket), 24 scoreboards each, 6 per level. (lib/readTheScore.ts:88)
- [x] Zone Tap banks: the same 10 sports, 24 questions each, 6 per level (WNBA is a copy of NBA). (lib/zoneTap.ts:61)
- [x] Signal banks: 7 sports (MLB, NFL, NBA, NHL, Soccer, Rugby, Cricket), 24 each, 6 per level; none for Tennis or Golf. (lib/signalDecoder.ts:91)
- [x] Glossary term counts (no levels): baseball 71, football 97, rugby 38, basketball 31, hockey 32, soccer 33, tennis 33, golf 33, cricket 34. (lib/glossary/index.ts:23)
- [x] There is no daily question or question of the day anywhere in the Academy games. (lib/academyGames.ts:46)

## 5. Settings tab

### 5.1 Settings page

- [x] Large "Settings" title; the whole page scrolls. (components/SettingsScreen.tsx:75) [CHANGED: the shared page header, "Sportswise Settings"]
- [x] "Update available (version X)" row at the very top whenever the installed version is behind the store, with no daily or close limits; it opens the store page. (components/SettingsScreen.tsx:81)
- [x] The update row has a screen reader label saying it opens the App Store or Google Play. (components/SettingsScreen.tsx:86)
- [x] Section "SportsWise Pro", shown only on a store where purchases are set up. (components/SettingsScreen.tsx:97)
- [x] Free users: a row "Go Pro, unlimited explanations & questions" that opens the paywall. (components/SettingsScreen.tsx:105) [CHANGED: the row reads "Go Pro" with "Unlimited explanations and questions" under it]
- [x] Pro users: a plain row "Pro active", or "Pro, free trial active" during a trial. (components/SettingsScreen.tsx:102)
- [x] "Restore Purchases" row, always present in that section. (components/SettingsScreen.tsx:110)
- [x] Section "My Sports" with a row "Customize My Sports" that opens the My Sports page. (components/SettingsScreen.tsx:118)
- [x] Section "EXPERTISE LEVEL": four rows (Rookie, Beginner, Intermediate, Expert), each with an emoji and a one-line description; the current one is highlighted with a tick; tapping changes the level at once. (components/SettingsScreen.tsx:124) [CHANGED: the shared level pills plus the same description list as onboarding; no emoji]
- [x] Section "APPEARANCE": a three-part switch System, Dark, Light. (components/SettingsScreen.tsx:138)
- [x] Section "LANGUAGE": two pills, English and Español; tapping changes the app language at once. (components/SettingsScreen.tsx:150)
- [x] Section "PREFERENCES": switch "Auto-Refresh, Update every 60 seconds". (components/SettingsScreen.tsx:163)
- [x] Section "PREFERENCES": switch "Game Alerts, Notify me when favorite teams play". (components/SettingsScreen.tsx:177) [CHANGED: relabelled "Quiz Reminder, Daily quiz reminder at 7 pm" in all 10 languages; same switch, same stored key]
- [x] Turning "Game Alerts" on books the daily 7 pm quiz reminder; turning it off cancels that reminder. (components/SettingsScreen.tsx:189)
- [x] Section "APP": row "Rate SportsWise" with a star, which shows the phone's own rating sheet, or opens the store review page if the sheet is not available. (components/SettingsScreen.tsx:62)
- [x] Row "Share SportsWise" with an arrow, which opens the phone's share sheet with a ready-written message and a download link. (components/SettingsScreen.tsx:201)
- [x] Row "Send Feedback" with an envelope, which opens a new email to the app's feedback address. (components/SettingsScreen.tsx:205)
- [x] Row "Privacy Policy" with a padlock, which opens the policy web page. (components/SettingsScreen.tsx:209)
- [x] Footer: "SportsWise v" plus the real installed version number, and "Powered by Groq + ESPN". (components/SettingsScreen.tsx:217) [footer wording "Powered by Groq + ESPN" kept, waiting on Anthony]
- [x] Section labels and rows follow the app language, except the Pro section, which is English only. (components/SettingsScreen.tsx:99)

### 5.2 My Sports page

- [x] Top bar with a back arrow and the title "My Sports". (components/MySportsScreen.tsx:88)
- [x] Hint line "Hold and drag to reorder". (components/MySportsScreen.tsx:95)
- [x] One row per sport tile (12): icon, name, a six-dot grip mark and an on/off switch. (components/MySportsScreen.tsx:167)
- [x] Hold a row for about a third of a second and drag it up or down to reorder; the row grows slightly with an accent border; medium haptic on pick-up, light on drop. (components/MySportsScreen.tsx:109)
- [x] The list scrolls by itself while dragging near an edge, and a short swipe still scrolls normally. (components/MySportsScreen.tsx:108)
- [x] Switching a sport off hides it from the Live strip; its name is dimmed here. (components/MySportsScreen.tsx:168)
- [x] The last visible sport cannot be switched off; a box says "Keep at least one sport visible". (components/MySportsScreen.tsx:52)
- [x] "Reset to Default" button restores the original order and shows every sport. (components/MySportsScreen.tsx:124)
- [x] Screen reader users, who cannot drag, get "Move up" and "Move down" actions on each row. (components/MySportsScreen.tsx:162)
- [x] Changes apply at once and are saved; there is no Save button. (lib/appState.tsx:238)
- [x] Sport names on this page are the short tile labels in English. (components/MySportsScreen.tsx:168)
- [x] My Sports affects the Live tab only; Coach's Corner and the Academy have their own fixed lists. (lib/academyCategories.ts:3)

## 6. Things that cut across tabs

### 6.1 Levels

- [x] Four levels everywhere: Rookie, Beginner, Intermediate, Expert, with the descriptions "Simple analogies, zero jargon", "New fan friendly", "Regular viewer", "Coaching-level analysis". (lib/strings.ts:68)
- [x] The level is chosen in onboarding, changed in Settings, and can also be changed from the level pills inside Quick Quiz, Make the Call and Read the Play. (components/SettingsScreen.tsx:128) [also from the level pills in the Today hero of a live game]
- [x] A new install starts on Beginner until onboarding sets it. (lib/appState.tsx:132)
- [x] The level changes the wording of: play explanations, follow-up and typed answers, Common Questions answers, the Coach's Read, recaps, camera answers, the tennis read and golf column explanations. (screens/LiveScreen.tsx:562)
- [x] Changing the level reloads the current explanation and clears the answers on screen. (screens/LiveScreen.tsx:983)

### 6.2 Language

- [x] Two languages can be chosen: English and Spanish. (components/SettingsScreen.tsx:37)
- [x] First launch follows the phone language when it is English or Spanish, otherwise English. (lib/appState.tsx:214)
- [x] Ten translations of the fixed wording exist in the code (English, Spanish, French, Portuguese, German, Italian, Japanese, Chinese, Korean, Arabic); eight are hidden for now. (lib/strings.ts:3)
- [x] A saved language outside the two visible ones falls back to English. (lib/appState.tsx:210)
- [x] Translated: the Live tab's fixed labels, Settings, My Sports hint, onboarding, empty states, limit cards, recap, camera sheet, update banner. (lib/strings.ts:81) [the new Today and Game labels are in all ten languages]
- [x] Written in the user's language by the server: play explanations, answers, recaps, Coach's Read, camera answers, tennis read. (lib/api.ts:213)
- [x] Play-by-play and scoring play lines are machine translated when the list opens in Spanish. (lib/api.ts:344)
- [x] English only today: tab names, the scrum intro, tappable word definitions, filter and finder sheets, golf leaderboard, suggestion card reasons, Pro rows in Settings, all Coach's Corner and Academy game content. (components/GlossaryText.tsx:26)
- [x] There is no right-to-left handling anywhere, although an Arabic translation exists in the code. (lib/strings.ts:297)

### 6.3 Pro, the paywall and free limits

- [x] One "Pro" status drives everything; a free trial counts as Pro. (lib/entitlement.tsx:42)
- [x] The paywall is the store's ready-made sheet (design, prices, trial, restore and legal text are set outside the app). (lib/entitlement.tsx:129)
- [x] The paywall opens from: Settings "Go Pro", the daily limit card, the question limit card, the Coach's Read unlock button, the recap unlock button, and the camera sheet's unlock button. (lib/entitlement.tsx:121) [the daily limit card now also appears in the Today hero]
- [x] Pro gives: unlimited play explanations, unlimited follow-up questions, the full recap sections, the Coach's Read, and "Analyze the screen". (components/SettingsScreen.tsx:106)
- [x] Free forever: all of Coach's Corner, all of the Academy, Common Questions, learn-mode questions, scoring plays, play-by-play, timeline, tennis and golf views, finder and alerts. (lib/caps.ts:3)
- [x] Pro status updates live after a purchase, a restore, or a trial ending. (lib/entitlement.tsx:81)
- [x] On a build where the store is not set up, the Pro section is hidden and paywall buttons do nothing. (lib/entitlement.tsx:123)
- [x] Opening the paywall blocks the rating prompt for the rest of that session. (lib/entitlement.tsx:122)

### 6.4 Notifications and alerts

- [x] Game start alert for a starred game: "(Away) at (Home) is starting" with the line "Kickoff now, open SportsWise and we'll explain it as it happens." (lib/gameAlerts.ts:106)
- [x] Followed team alert: "(Team) are playing" with the matchup in the text. (lib/teamAlerts.ts:165)
- [x] Daily quiz reminder at 7 pm local time, only if no quiz was taken; with a streak of 2 or more it reads "Keep your streak alive!" and names the streak, otherwise "Ready for today's quiz?". (lib/notifications.ts:94)
- [x] The quiz reminder is controlled by the "Game Alerts" switch in Settings; game and team alerts work whatever that switch says. (App.tsx:124)
- [x] Notifications show as a banner with sound even while the app is open; no badge number. (lib/notifications.ts:60)
- [x] Alerts are set on the phone itself (no server), so they need notification permission and a real installed build. (lib/gameAlerts.ts:41)
- [x] Starred games drop off the list by themselves once the game has started. (lib/gameAlerts.ts:52)
- [x] If a starred game is moved, its alert moves to the new time the next time the app opens. (lib/gameAlerts.ts:147)
- [x] Unfollowing a team cancels all its pending alerts. (lib/teamAlerts.ts:146)

### 6.5 Things that only appear on certain dates or conditions

- [x] NBA Cup questions (5) pinned on top of the NBA Common Questions from 30 October to 11 December 2026, NBA only, not WNBA. (lib/faqs.ts:918)
- [x] College Football Playoff questions (6) pinned on the College Football list from 6 December 2026 to 25 January 2027. (lib/faqs.ts:919)
- [x] Holiday newcomer questions for NFL (5) and NBA (4) pinned from 23 to 27 December 2026. (lib/faqs.ts:921)
- [x] Seasonal entries disappear by themselves after their end date, using the phone's own date, with no app update. (lib/seasonal.ts:15)
- [x] The store rating sheet can appear after leaving an Academy or Coach's Corner game on a high (5 right in a row, a rank-up, or a finished Match Up round), about 1.5 seconds after returning to the home page. (lib/reviewPrompt.ts:48)
- [x] The rating sheet is never shown in the first session after install, never after the paywall was opened in that session, only once per app version, and not within 120 days of the last time. (lib/reviewDecision.ts:39)
- [x] The "Update available" banner and Settings row (rules in 2.2). (lib/updateDecision.ts:89)
- [x] The scrum intro and onboarding (first run only), and the long launch animation (first launch only). (App.tsx:167)
- [x] The day streak chip in the Academy (only from a 1-day streak). (screens/AcademyScreen.tsx:196)
- [x] The date strip, filter bar and "Only my teams" control each appear only when they have something to offer (rules in 2.4 and 2.5). (screens/LiveScreen.tsx:1204)
- [x] The Pro section in Settings only where the store is set up. (components/SettingsScreen.tsx:97)

### 6.6 What is remembered between app opens

- [x] Favourite teams (saved as "favorite_teams"). (lib/appState.tsx:67)
- [x] The Game Alerts switch ("notifications_enabled"), default on. (lib/appState.tsx:68)
- [x] App language ("user_language"). (lib/appState.tsx:69)
- [x] Order of sports ("sport_tab_order") and which are shown ("sport_visibility"). (lib/appState.tsx:70)
- [x] Level ("user_level"). (lib/appState.tsx:72)
- [x] The Auto-Refresh switch ("auto_refresh"), default on. (lib/appState.tsx:73)
- [x] Day streak count and last active day ("quiz_daily_streak"). (lib/appState.tsx:74)
- [x] Lifetime points, from which the rank is worked out ("progression_points"). (lib/appState.tsx:75)
- [x] Today's free explanation count and which plays were counted ("cap_explain_daily"). (lib/appState.tsx:78)
- [x] The current game's free question count ("cap_qa_game"). (lib/appState.tsx:79)
- [x] Appearance choice ("theme_mode"), default System. (lib/theme.tsx:156)
- [x] Onboarding done, scrum intro seen, launch animation seen ("onboarding_complete", "scrum_intro_seen", "seen_cinematic"). (App.tsx:91)
- [x] Starred games ("starred_games") and followed teams ("followed_teams"). (lib/gameAlerts.ts:24)
- [x] Update banner history: version, last day shown, number of closes, hidden-until date ("update_nudge"). (lib/appUpdate.ts:27)
- [x] Rating prompt history: first seen, last asked, version asked ("review_prompt"). (lib/reviewPrompt.ts:11)
- [x] Saved copies of team lists and league tables for the Academy games, so they work again without a connection. (lib/espnTeams.ts:143)
- [x] Pro status is held by the store account, not by the app's own storage. (lib/entitlement.tsx:83)
- [x] Not remembered: the sport, game and day being viewed, filters, "Only my teams", open sections, questions and answers, the golf tournament pick, the Academy category, the Coach's Corner sport, anything inside a game in progress. (screens/LiveScreen.tsx:84) [the Today / Game view is not remembered either]

### 6.7 Accessibility and text size

- [x] No text in the app sets a size limit, so everything scales with the phone's text size setting. (App.tsx:232)
- [x] A few places shrink text to fit one line instead of wrapping (the two links on the daily limit card among them). (screens/LiveScreen.tsx:1526)
- [x] Scoring play rows let the score drop to its own line at large text sizes. (components/ScoringPlays.tsx:162)
- [x] Places that have screen reader labels or roles today: camera button, update banner, Settings update row, sport chips on Live, filter bar, My Sports rows, scoring plays, the lightbulb row, golf column headers and leaderboard toggle. (components/ScoringPlays.tsx:121) [the new score rows, hero, back button and Story / Numbers / Players control also have labels]
- [x] Decorative logos in scoring play rows are hidden from the screen reader. (components/ScoringPlays.tsx:149)
- [x] Game cards, their stars, the date strip, play-by-play rows, question rows and most buttons have no screen reader label beyond their visible text. (components/GameCard.tsx:98) [CHANGED: score rows now have screen reader labels; their stars still do not]
- [x] Small targets with enlarged tap areas: camera button, definition box X, Coach's Read fold arrow, sheet "Done" links, filter sheet stars, camera sheet X. (components/FilterSheet.tsx:169) [the Game view back button also has an enlarged tap area]
- [x] Light and dark colour sets are both tuned for contrast; the selected game card and the share picture always use the navy brand look. (lib/theme.tsx:71) [CHANGED: there is no navy selected game card any more (the selected row is tinted orange); the share picture is unchanged]
- [x] Haptic feedback is used throughout as confirmation (listed in the last section). (screens/LiveScreen.tsx:604)

## 7. Notes for the redesign team (not checklist lines)

These are things that looked broken, half-finished or surprising while reading the code. They were read from the code, not seen on a phone, unless stated. They are here so the redesign does not copy a fault by accident and does not "fix" something on purpose without a decision.

### 7.1 Live tab, Settings and app frame

- The "Game Alerts, Notify me when favorite teams play" switch in Settings does not control team or game alerts. It only controls the daily 7 pm quiz reminder (and whether the app asks for notification permission at start). Starring a favourite team on a game card never sets any alert; alerts come only from the "Next games" finder. (components/SettingsScreen.tsx:189, App.tsx:124)
- Onboarding says "We'll open here by default" under the sport picker, and saves the choice, but nothing ever reads it back. After the first session the Live tab always opens on MLB (or the first visible sport if MLB is hidden). (components/Onboarding.tsx:50, App.tsx:75)
- Tapping a game start notification only opens the app. A comment says the jump to the game "lives in the Live tab now", but the Live tab has no such handling. (App.tsx:140)
- While a board is loading (app start, sport switch, date tap) the screen briefly shows the "No (sport) games today" empty state, because there is no loading state for the game list itself. (screens/LiveScreen.tsx:1424)
- If the games cannot be fetched (no connection), the same empty state stays, with no error or offline message. (screens/LiveScreen.tsx:544)
- If a live game's explanation fails to load, the screen shows "Select a game above for an explanation" even though a game is selected. (screens/LiveScreen.tsx:1700)
- Tappable sports words do not work on the Rugby tile's live plays or on NCAAF and NCAAB, because the word lists are looked up by the tile's own key, which has no list. In recaps and the Coach's Read they work for MLS, Premier League, La Liga, URC and MLR games but not Serie A, Bundesliga or the other rugby leagues. (lib/glossary/index.ts:23, screens/LiveScreen.tsx:1543)
- Cricket play-by-play fetches up to 300 balls ("keep the whole match tappable") but the list can only ever show 50. (lib/api.ts:264, components/PastPlays.tsx:22)
- College rankings are read from the feed for every NCAAF and NCAAB game but are never shown anywhere. (lib/scoreboard.ts:310)
- The conference filter choice is not reset when switching between NCAAF and NCAAB, and the two sports use different numbering, so a choice made in one can silently select a different conference in the other. The league choice on Soccer is also not reset on sport switch (Rugby's is). (screens/LiveScreen.tsx:607, lib/collegeConferences.ts:14)
- The share picture has no sport emoji for Rugby, NCAAF, NCAAB or Cricket (its emoji table is older than the tile list), and it is in English whatever the app language. (components/ShareCard.tsx:12)
- The suggestion card shows a raw internal key (for example "epl" or "laliga") and a stadium emoji as the sport name when it recommends a game from a league that has no tile of its own; and has no written hook for Serie A, Bundesliga, college or the newer rugby leagues. (components/WatchNextCard.tsx:37)
- In the filter sheet on the Live tab, tapping a team row in the search results does nothing; only its star reacts. In the "Next games" finder the same row jumps to that team. (components/FilterSheet.tsx:154)
- The tennis situation read may describe a different match from the one selected when several matches are live; the code itself flags this as a known gap. (screens/LiveScreen.tsx:921)
- The Coach's Read title, "NEXT", and the fourth locked heading on the limit card are fixed English. (screens/LiveScreen.tsx:1516)
- The level emoji for Expert differs between onboarding (clipboard) and Settings (studio microphone). (components/Onboarding.tsx:29, components/SettingsScreen.tsx:30)
- Step 1 of onboarding has no way back to the welcome screen. (components/Onboarding.tsx:125)
- The Settings footer says "Powered by Groq + ESPN"; the redesign should confirm that wording is still wanted. (lib/strings.ts:67)
- Several translated strings exist but are not used on any screen (for example "This game hasn't started yet", "Watch Next", "(sport) is in the off-season"). (lib/strings.ts:55)
- Custom sport artwork is built in but switched off; every icon in the app is currently an emoji. (lib/iconAssets.ts:28)
- The server currently reports 1.10.0 as the newest version for both stores, so no 1.12.0 install will see the update banner until that number is raised. (server file src/app/api/app-version/latest.ts:11)
- Tapping a suggestion card for a league that has no tile of its own (Premier League, La Liga, Serie A, Bundesliga, URC, MLR and the other rugby leagues) appears to switch the Live tab to that single league, leaving no chip selected on the sport strip. This follows from the code and needs a check on a phone. (screens/LiveScreen.tsx:629)
- Explanations opened by tapping a row in Play-by-Play or Scoring plays are not counted against the 5 a day free limit, so before the limit card appears a free user can open as many of those as they like; once the limit card is showing, both lists are hidden with the rest of the play area. Worth an owner decision on whether the redesign keeps it that way. (components/PastPlays.tsx:78, screens/LiveScreen.tsx:1503)
- The Academy category list has College Football but no College Basketball, and Coach's Corner has neither, while the Live tab has both NCAAF and NCAAB tiles. (lib/academyCategories.ts:22)
- Coach's Corner strategy tips exist only for Soccer, NFL and MLB; the tip card is simply absent for NBA, Rugby, Tennis, Golf and Cricket. (lib/strategyTips.ts:19)

### 7.2 Academy

- College Football is thin: only Quick Quiz, with 5 questions (3 Beginner, 2 Intermediate). A College Football user on Rookie or Expert sees only the "no questions at this level yet" message. (lib/facts.ts:614)
- The score, zone and signal key maps already point College Football at the NFL banks "deliberately", but the game list does not include it for those games, so that mapping is never used. Read the Score and Zone Tap could be switched on for College Football with a one-line change. (lib/readTheScore.ts:112, lib/academyGames.ts:79)
- Comments in the game list still say "all 10 categories"; there are 11 now. (lib/academyGames.ts:63)
- Signal Decoder is withheld because the referee art "doesn't meet the bar yet", yet the same art is shown to users in the Jeopardy Signals column. Worth an owner decision either way. (lib/academyGames.ts:122, lib/jeopardy.ts:410)
- Match Up never shows a definition or any "why" text, unlike every other game. If "people can see the explanations just like before" is the bar, note that this game has none to preserve. (components/academy/MatchGame.tsx:262)
- Match Up does not feed the daily streak, the reminder, or the rank-up panel; the other seven games do. A rank-up earned in Match Up is silent. (components/academy/MatchGame.tsx:152)
- Soccer duplicates: the general soccer quiz and fact sets are listed under three keys (soccer, seriea, bundesliga) that are all in the Soccer category, so each general question and fact is in the pool three times and can come round three times per cycle. (lib/facts.ts:580, lib/facts.ts:68)
- Kit Clash Rookie explanation starts "That's the crest of the (team)!" although the question showed colours, not a crest. For national sides it also reads "the England", "the India". (lib/espnTeams.ts:495)
- Crest Rush and Kit Clash may flash the "couldn't reach the league" card for one frame right after a successful load, because the deck is filled one step after the team list arrives. Reasoned from the code, not seen on a device. (components/academy/TeamPickGame.tsx:364)
- Sticky crest placeholder: the big crest panel remembers that an image failed and is not reset when the next team is dealt, so after one failed crest the following crest rounds can show only the shield placeholder (an unanswerable picture) until a name-to-crest round or leaving the game. Worst at Rookie level, which never gets name-to-crest rounds. Reasoned from the code, not seen on a device. (lib/crestKitArt.tsx:38, components/academy/TeamPickGame.tsx:389)
- The same sticky behaviour applies to the two team cards in Higher or Lower: once a crest fails on one side, that side shows the shield for later rounds too. The round stays playable because the names are shown. (lib/higherLowerArt.tsx:43)
- Cricket in Crest Rush "can never fail" for the team list, but the flag images are still downloaded, so fully offline it runs into the placeholder problem above straight away. (lib/espnTeams.ts:89)
- Quick Quiz and Match Up wait for the haptic to finish before locking the answer, so a very fast double tap on two options could register twice. The other games lock first. (components/QuizCard.tsx:207, components/academy/MatchGame.tsx:224)
- Jeopardy Terms clues show four depth tabs that all contain the same sentence. (lib/jeopardy.ts:343)
- Jeopardy tiles answered wrong and answered right use the same faded style; only the tick or cross differs. (components/academy/jeopardyTiles.tsx:375)
- Jeopardy difficulty ignores the user's level, and its clues have no countdown, while the standalone Crest Rush and Higher or Lower do. Inconsistent but probably intended. (lib/jeopardy.ts:61)
- Points source differs between games: Quick Quiz pays by the app level, Read the Score, Zone Tap and Jeopardy pay by the tier of the question served. Same numbers in normal play. (components/academy/QuizGame.tsx:205, components/academy/ReadTheScoreGame.tsx:198)
- The touch diagnostic always labels the OS version "iOS", also on Android, and a code comment refers to a switch name that no longer exists. (components/academy/GameHost.tsx:96, components/academy/GameHost.tsx:136)
- The game list supports Serie A and Bundesliga keys, but the crest, standings, score, zone and glossary maps do not list them; it works only because the Soccer category's first key is "soccer". (lib/espnTeams.ts:67)
- Everything in this slice is English only; a Spanish user gets Spanish chrome on the Academy home but English games, facts and explanations. (lib/facts.ts:5)
- The daily streak number is not recalculated when the app opens, so the home chip can still show an old streak after a missed day until the next answer resets it to 1. (lib/appState.tsx:174)
- Counts in the content bank lines were taken by searching the files for level tags, not by running the app; treat them as close, not exact.

### 7.3 Coach's Corner: shared pieces, Soccer, MLB, NFL

- No sport is ever greyed out today. Every one of the eight sports now has pieces at all four levels, so the greyed sport style and the hint "available at Beginner & Intermediate" can no longer appear. The comments in lib/coachesCorner.ts (lines 114 to 116) still describe MLB and NFL greying out. (lib/coachesCorner.ts:119, screens/CoachesCornerScreen.tsx:287)
- Make the Call looks half filled: only 2 scenarios per sport per level, and none at Rookie or Expert. With 2 in the pool, "Next question" simply alternates between the same two, and each right answer still pays points, so the rank can be raised by repeating them. (lib/makeTheCall.ts:30, components/academy/MakeTheCallCard.tsx:141)
- Inside Make the Call, tapping Rookie or Expert changes the app level, shows "No scenarios here yet", and on going back the Make the Call tile and the Today's Call card have vanished from the landing. (components/academy/MakeTheCallCard.tsx:225)
- "Today's Call" and "TODAY'S STRATEGY TIP" are both random, not daily. The same person can see a different one each time on the same day. (components/academy/MakeTheCallCard.tsx:144, components/StrategyTipCard.tsx:28)
- Formations and Read the Play show a legend reading "Own goal left · attacking right", but the pitch is drawn attacking UP and is labelled "attacking ↑". The legend text looks left over from an older sideways drawing. (components/FormationBrowser.tsx:43, components/academy/FormationQuizCard.tsx:237, components/FormationDiagram.tsx:128)
- Only the two quizzes award points. The 14 field pieces and 3 explorers in this slice never move the rank shown on the landing card, which may surprise users. (components/academy/MakeTheCallGame.tsx:157)
- Level behaviour is inconsistent: Make the Call and Read the Play change the level for the whole app, every other piece keeps its level tabs local. (components/academy/FormationQuizCard.tsx:215, components/academy/InfieldInOrBackGame.tsx:55)
- Own the Count's four target rings have no labels on screen. Their names ("Paint the low-away corner" and so on) exist in the data but are never shown. (lib/countLeverage.ts:44)
- Search promises do not fully hold: in Coach Speak "cover zero" finds nothing (only "cover 0" does), and in Stat Geek "wrc plus" finds nothing (only "wrc" does), although the code comments say both spellings work. (lib/coachSpeak.ts:337, lib/statGeek.ts:461)
- The three explorer pieces (Formations, Coach Speak, Stat Geek) are opened without the error card wrapper, so a crash there is not caught the same way. (screens/CoachesCornerScreen.tsx:255)
- The pinch zoom level is not reset when the scenario changes or on Reset, so a zoomed field stays zoomed into the next scenario. (components/ZoomableField.tsx:47)
- Counter or Keep has no Reset before the verdict, and its 5 to 6 second window starts while the phone is still rotating to landscape. (components/academy/CounterOrKeepGame.tsx:106)
- Five NFL pieces draw their own "Line of scrimmage" label offset to the right of the line, while the shared engine's note says the label must sit centred on the line and pieces should reuse the shared marker. Box Count uses the shared one, so the label position differs between pieces. (components/academy/FindTheOpenMan.tsx:186, components/FieldEngine.tsx:130)
- In Make the Call and Read the Play the answer is only registered after the haptic call finishes, so a failing haptic would leave the tap looking dead. (components/academy/MakeTheCallCard.tsx:176)
- Play-Action Freeze has a single scenario and uses "Try another level →" where every other piece has Next. (components/academy/PlayActionFreezeGame.tsx:427)
- Press or Drop's after-verdict prompt (drag the slider back to the green band) is hidden in landscape, which is the layout people actually see. (components/academy/PressTriggerGame.tsx:390)
- The same goes for the closing "lesson" lines and "Reset, or..." hints written for after the verdict in most field pieces: in landscape the verdict replaces the prompt, so they are only visible in the brief portrait fallback. In Read the Coverage and Where's the Play the after-verdict prompt text is not shown in either layout. (components/academy/InfieldInOrBackGame.tsx:184, components/academy/ReadTheCoverageGame.tsx:237, components/academy/WheresThePlayGame.tsx:198)
- Because the host locks landscape, each field piece's full portrait layout (with its own button labels) is close to unreachable. A redesign should decide whether to keep it. (components/academy/InfieldInOrBackGame.tsx:191)
- The hidden diagnostic prints "iOS" before the OS version on Android as well, and a code comment refers to a switch that no longer exists. (components/academy/GameHost.tsx:96)
- lib/formationSvg.ts is not used anywhere in the app. It is an older way of drawing a formation with its own Coach's Read box. (lib/formationSvg.ts:130)
- The short blurbs written for each piece in the screen file (for example "Judgment quiz") are never shown anywhere. (screens/CoachesCornerScreen.tsx:78)
- Piece icon and title are typed twice, in two separate tables in the screen file, so they could drift apart. (screens/CoachesCornerScreen.tsx:145)
- The error card uses fixed dark colours and does not follow the app theme. (components/academy/GameErrorBoundary.tsx:57)
- No text scaling limits are set anywhere in this slice, so very large phone text sizes are untested in the tight landscape column. Only three places shrink text to fit. (components/FieldEngine.tsx:529)
- A stat count note mentioned in a Stat Geek comment does not exist in the file. (lib/statGeek.ts:215)

### 7.4 Coach's Corner: Rugby, NBA, Tennis, Golf, Cricket

- Shared and rugby: In the bespoke rugby pieces the closing prompt line after the verdict (for example "Every penalty is a trade, points now, or a platform for more.") is only shown in portrait; in landscape the prompt is replaced by the verdict card, so users of the locked landscape view never see it. (components/academy/PostsCornerOrScrumGame.tsx:394 and :456; NumbersOutWideGame.tsx:349 and :412; DrawAndPassGame.tsx:284 and :345; HowManyInGame.tsx:248 and :309)
- Shared and rugby: The after verdict hint lines ("Reset, or take another penalty." and its siblings) are likewise portrait only. (components/academy/PostsCornerOrScrumGame.tsx:397 and :456; NumbersOutWideGame.tsx:352; HowManyInGame.tsx:251; WheresTheLineGame.tsx:134 and :190)
- Shared and rugby: In landscape the bespoke pieces show Reset only after the verdict, so a film cannot be restarted mid way, and a Draw and Pass run cannot be abandoned, except by tapping a scenario pill. Portrait always shows Reset. (components/academy/PostsCornerOrScrumGame.tsx:440; DrawAndPassGame.tsx:327)
- Shared and rugby: Read engine: the YOU dot is always painted blue, the defender colour. In One More Phase? the user is the attacking 10 with orange team mates, so YOU matches the opposition's colour. (components/academy/RugbyReadEngine.tsx:46; lib/oneMorePhase.ts:26)
- Shared and rugby: Read engine: Exit Strategy paints the user's own team blue and the opposition orange, the reverse of every other rugby piece, and the five engine pieces have no legend to explain colours. (lib/exitStrategy.ts:28 to :34)
- Shared and rugby: Read engine: purple means "your covering team mate" in Jam or Drift? and Hold the Short Side? but "their arriving cleaner" in Commit or Fan?. (lib/jamOrDrift.ts:31; lib/commitOrFan.ts:29)
- Shared and rugby: Read engine: the strip under the field reserves 34 points for the situation line; the longer lines (Exit Strategy scenario 3) may wrap to two or three lines and overflow. Not checked on a device. (components/academy/RugbyReadEngine.tsx:43; lib/exitStrategy.ts:133)
- Shared and rugby: Read engine: the landscape verdict headline is held to one line and shrunk; long headlines such as "Jam, the pass is covered, so the carrier is yours" may end up small or cut. Not checked on a device. (components/FieldEngine.tsx:529; lib/jamOrDrift.ts:99)
- Shared and rugby: The five engine pieces have no "COACH'S READ" label and give two way tags, while the comment in the pitch file says rugby verdicts are three way. Tag wording differs across the ten rugby pieces: "Good read / Rethink it", "Captain's call / Defensible / Wrong call", "Right call / Wrong call", "Perfect timing / Not this time", "Right spend / Kept it, at a price / Turnover", "Correct / Not quite". (components/academy/RugbyReadEngine.tsx:138; components/academy/fields/RugbyPitch.tsx:35)
- Shared and rugby: The engine pieces colour each option button differently, while the bespoke pieces insist on one colour so the answer is not leaked. Not a leak in practice (red options are sometimes right), but inconsistent. (lib/jamOrDrift.ts:12; components/academy/PostsCornerOrScrumGame.tsx:498)
- Shared and rugby: In the engine pieces the explanation changes with the option; in the bespoke pieces the Coach's Read does not. Same label of "level tabs", two different behaviours. (components/academy/RugbyReadEngine.tsx:143; components/academy/PostsCornerOrScrumGame.tsx:431)
- Shared and rugby: Numbers Out Wide: the third tab is named "Blitz, kick it", which gives away the right answer before the user reads the pitch. (lib/numbersOutWide.ts:132)
- Shared and rugby: Draw and Pass: the note says "green = the fix moment" but the band is teal and the note itself is printed in amber. (components/academy/DrawAndPassGame.tsx:275 and :380; lib/drawAndPass.ts:66)
- Shared and rugby: Where's the Line?: the scenario 1 prompt ends "Drag the line." and the pitch shows a handle, but the line only moves with the slider; touching the handle does nothing. The hint was reworded for this, the prompt was not. (lib/wheresTheLine.ts:101; components/academy/WheresTheLineGame.tsx:106 and :134)
- Shared and rugby: Where's the Line?: on the "Tackle only" tab nothing is revealed on the pitch after a call; only the text under the slider and the verdict explain it. Probably intended. (components/academy/WheresTheLineGame.tsx:94)
- Shared and rugby: Unused data: an "alt" flag on the Quick tap button (components/academy/PostsCornerOrScrumGame.tsx:410); "noLine" and "trueX" in Where's the Line? (lib/wheresTheLine.ts:17 and :21); "DP_COLORS" and "lerpXY" in Draw and Pass (lib/drawAndPass.ts:33 and :84).
- Shared and rugby: lib/reviewDecision.ts is NOT part of the cricket piece Review or Save?. It is the rule for when the app may ask for an App Store rating (120 day gap and so on), used by lib/reviewPrompt.ts. (lib/reviewDecision.ts:6)
- Shared and rugby: No piece in this slice sets accessibility labels except Attack the Closeout (NBA) and the eye buttons in Bowl or Change? (cricket), and none limits text scaling. (components/FieldEngine.tsx:474)
- NBA: A closing teaching line is written for every NBA piece (for example "Help defense is a trade, price both shots before you move.") and is set at the verdict, but the prompt box is hidden the moment the verdict shows in both layouts, so users never see it. Decide whether the redesign should show it. (lib/helpOrStay.ts:64, components/academy/HelpOrStayGame.tsx:266 and :388 and :402; same in PickYourPoisonGame.tsx:307, TwoForOneGame.tsx:423, FoulUpThreeGame.tsx:375, AttackTheCloseoutGame.tsx:282)
- NBA: The after verdict hint ("Reset, or pick another possession." and its siblings) only shows in the portrait layout; in landscape the footer shows the Next button instead. Since these pieces are locked to landscape, it is effectively never seen. (components/academy/HelpOrStayGame.tsx:374 to :376)
- NBA: The colour legend (what orange, blue, purple, the teal wedge, the red runway, the dashed lanes and the dashed ring mean) is drawn only in the portrait layout, so in normal landscape use there is no legend at all. (components/academy/HelpOrStayGame.tsx:401; PickYourPoisonGame.tsx:433; TwoForOneGame.tsx:542; FoulUpThreeGame.tsx:508; AttackTheCloseoutGame.tsx:421)
- NBA: The longer Next labels ("Next possession →", "Next coverage →", "Next clock →", "Next lead →") are portrait only, so they are effectively unreachable too. (components/academy/HelpOrStayGame.tsx:406)
- NBA: Leftover code: the portrait hint line still applies a landscape style that can never be true there. (components/academy/HelpOrStayGame.tsx:407; PickYourPoisonGame.tsx:439; TwoForOneGame.tsx:548; FoulUpThreeGame.tsx:514)
- NBA: Unused data: an "alt" flag on one button per piece is never read (components/academy/HelpOrStayGame.tsx:65); "shotFrom" in Pick Your Poison is never read (lib/pickYourPoison.ts:25); "make" in Foul Up Three is never read (lib/foulUpThree.ts:45).
- NBA: Pick Your Poison scenario 4: the chip says "Corner SG 38%" but the on-court label, the note and the verdict say 39%. (lib/pickYourPoison.ts:211 and :212)
- NBA: Two-for-One scenario 3: the verdict paragraph says "You held to 0:04" while the map band and the narration say the shot goes at 0:02. (lib/twoForOne.ts:224 versus :201; components/academy/TwoForOneGame.tsx:340)
- NBA: Foul Up Three scenario 2: the court tag and scout say the heave is about 3 percent, the wrong call paragraph says about 5 percent. (lib/foulUpThree.ts:145 versus :175)
- NBA: Foul Up Three scenario 4: one paragraph says "barely 1.2 expected points", the other says 1.16. (lib/foulUpThree.ts:254 versus :258)
- NBA: Foul Up Three scenario 1: choosing Defend earns the amber "Defensible" tag while the scoreboard flashes a red "OVERTIME". Probably intended, but the two signals disagree. (lib/foulUpThree.ts:118 and :121)
- NBA: Foul Up Three: the shooter quality tag stays at the ball handler's starting spot after he moves away, so it floats over empty floor. The code comment says this is on purpose. (components/academy/FoulUpThreeGame.tsx:401)
- NBA: Foul Up Three scenario 3's foul sequence runs about 11 to 12 seconds with no skip other than Reset, and its scoreboard texts are written in the component instead of the data file. (components/academy/FoulUpThreeGame.tsx:301 to :316)
- NBA: Attack the Closeout has one scenario, yet still shows a one tab row; "Try again" and "Replay" do the same thing. It also grades right or wrong only, unlike the three way grading of the other four. (components/academy/AttackTheCloseoutGame.tsx:352 and :398)
- NBA: Attack the Closeout: three players (left wing, left corner and his defender) have no label at any level. (lib/attackTheCloseout.ts:49)
- NBA: Attack the Closeout: the spoken label on each call button is only the main label, so a screen reader user does not hear the second line. (components/academy/AttackTheCloseoutGame.tsx:363)
- NBA: The other four NBA pieces have no screen reader labels or roles at all, and no piece limits text scaling; on-court and scoreboard text is drawn inside the picture and does not grow with the phone's text size. (components/academy/HelpOrStayGame.tsx:336; components/academy/TwoForOneGame.tsx:70)
- NBA: In Attack the Closeout the level based helpers before the pick follow the level tab, but the tabs only appear after a verdict, so on first play they can only follow the app level. (components/academy/AttackTheCloseoutGame.tsx:111 and :385)
- Tennis: The statistics footnote in Serve +1 and Pass or Lob? begins with the words "Coach's Corner tennis spike", which is prototype wording shown to users (lib/servePlusOne.ts:63, lib/passOrLob.ts:65).
- Tennis: Serve +1 stores a caption "the better +1 was here" for its teal ring but never draws it; only the ring appears. Pass or Lob? and Approach or Stay? do draw their ring captions (components/academy/ServePlusOneGame.tsx:219 versus 318).
- Tennis: Serve Target's scoreboard has a "SETS" cell in code, but every scenario leaves sets blank, so the cell never shows; Approach or Stay? does show SETS (components/academy/ServeTargetGame.tsx:399, lib/serveTarget.ts:48).
- Tennis: In Serve Target's last scenario the right answer (kick serve) has no "+1 zone", so a right call shows no teal at all and a wrong call shows only an uncaptioned teal ring (lib/serveTarget.ts:176, components/academy/ServeTargetGame.tsx:182).
- Tennis: In Approach or Stay? a "Defensible" approach (crosscourt on "Break point", either approach on "Camped deep (clay)") gets no teal reveal, while a defensible "Stay back" or "Drop shot" does. May be intended, but it is inconsistent (components/academy/ApproachOrStayGame.tsx:259 versus 307 and 335).
- Tennis: The after-verdict summary prompt is hidden in landscape in three pieces (Approach or Stay? line 437, Serve +1 line 407, Pass or Lob? line 368) but kept in Serve Target (line 325). Because the host locks these pieces to landscape, those three summary lines are effectively never seen.
- Tennis: Each piece has a full portrait layout with a different order and different always-visible items (for example the footnote), but the host forces landscape about 0.4 seconds after opening, so portrait is only a brief flash or a fallback if the rotation is refused (components/academy/ServePlusOneGame.tsx:412).
- Tennis: The Coach's Read paragraph is per scenario, not per option, so it reads the same after a right and a wrong call; only the two lines above it change with the option. Not a bug, but a redesign should keep both parts (components/academy/ServePlusOneGame.tsx:386 and 389).
- Tennis: Reset cannot be reached before or during the animation; only a scenario tab restarts it then (components/academy/ApproachOrStayGame.tsx:426).
- Tennis: Animation details are tied to scenario position numbers in code, not to the data (Approach or Stay? lines 239, 279, 287; Serve +1 lines 240, 250, 268 and lib/servePlusOne.ts:66 and 70). Reordering or adding scenarios in the data would silently break those animations.
- Tennis: Unused leftovers: an "alt" flag on some buttons that no longer changes their look (components/academy/ApproachOrStayGame.tsx:398, components/academy/ServeTargetGame.tsx:44, lib/servePlusOne.ts:49, lib/passOrLob.ts:50), and an unused argument on the verdict helper (components/academy/ApproachOrStayGame.tsx:162).
- Tennis: Serve Target borrows its tag wording and colours from the Approach or Stay? data file, so the two are linked (lib/serveTarget.ts:12).
- Tennis: Serve Target's faint legend line has no smaller landscape size, unlike the other legend lines (components/academy/ServeTargetGame.tsx:299); same for the coloured legend lines in Serve +1 and Pass or Lob? (components/academy/PassOrLobGame.tsx:335).
- Tennis: No accessibility labels or roles on any tennis button, and all on-court words are picture text, so a screen reader gets button titles only and none of the court clues (components/academy/PassOrLobGame.tsx:322).
- Tennis: The teaching texts quote many statistics (for example 69 percent, 82 percent, 21 percent) as fixed wording in the data files; if claims need sign-off they live in lib/approachOrStay.ts, lib/serveTarget.ts, lib/servePlusOne.ts and lib/passOrLob.ts (lib/passOrLob.ts:64).
- Golf: Sucker Pin: the "faded balls = other days, same swing" label and the short-tail label are drawn at exactly the same spot, so they overlap on the "Front pin, deep bunker" tab after AIM CENTER or TAKE MORE CLUB (components/academy/SuckerPinGame.tsx:178 and components/academy/SuckerPinGame.tsx:218).
- Golf: Sucker Pin: a ball that finishes off the green still gets the dashed line and an "N ft putt" label as well as "off the green, chipping", for example TAKE MORE CLUB on "Green light" shows a 53 ft "putt" from the rough (components/academy/SuckerPinGame.tsx:208, lib/suckerPin.ts:104).
- Golf: Escape or Hero?: the footnote shown to users starts "Coach's Corner golf spike", an internal prototype word (lib/escapeOrHero.ts:78).
- Golf: Escape or Hero?: the footnote is always visible in portrait but only after the verdict in landscape, and the intro paragraph sits below Reset and Next in portrait (components/academy/EscapeOrHeroGame.tsx:327, components/academy/EscapeOrHeroGame.tsx:348).
- Golf: All four: the last option in each list carries an "alt" flag that nothing reads; the buttons are deliberately identical (lib/goOrLay.ts:52, lib/suckerPin.ts:62, lib/thePinch.ts:60, lib/escapeOrHero.ts:63).
- Golf: All four: Reset exists only after the verdict; there is no way to skip or restart during the animation except tapping a scenario tab (components/academy/GoOrLayGame.tsx:349).
- Golf: All four: on-screen copy is full of long dashes, and The Pinch builds one into its bunker band label in code (lib/goOrLay.ts:75, components/academy/ThePinchGame.tsx:199).
- Golf: All four: no accessibility labels or roles, while other Coach's Corner pieces (Attack the Closeout, Bowl or Change?) have some (components/academy/GoOrLayGame.tsx:287).
- Golf: Go or Lay?: the portrait and landscape picture styles are identical duplicates, and the GoLayScenario type is imported but unused (components/academy/GoOrLayGame.tsx:363, components/academy/GoOrLayGame.tsx:14).
- Golf: Go or Lay?: the 3-wood carry arc is hard-coded to 232 in the component, not read from the scenario; it matches all four tabs today (components/academy/GoOrLayGame.tsx:198).
- Golf: Go or Lay?: two ovals have an empty caption while the rest have one; probably deliberate to avoid clutter, but not stated (lib/goOrLay.ts:163, lib/goOrLay.ts:203).
- Golf: Go or Lay? and The Pinch: the legend lists Sand and Water on every tab, including tabs that have neither (components/academy/GoOrLayGame.tsx:298, components/academy/ThePinchGame.tsx:340).
- Golf: The Pinch: the legend says "Ghost = the safer club", but on "Crosswind + water" the ghost is the same driver on a different line (components/academy/ThePinchGame.tsx:342, lib/thePinch.ts:300).
- Golf: The Pinch: the faint oval before the call is always driver sized, whatever the tab (components/academy/ThePinchGame.tsx:229).
- Golf: Escape or Hero?: the legend's tree swatch is a darker green than the drawn trees, and the word "amber" in the legend is coloured brown, not the bracket's amber (components/academy/EscapeOrHeroGame.tsx:294, components/academy/EscapeOrHeroGame.tsx:389).
- Golf: Escape or Hero?: the opponent label does not fade after the call, while Sucker Pin's and Go or Lay?'s do (components/academy/EscapeOrHeroGame.tsx:178, components/academy/SuckerPinGame.tsx:150).
- Golf: Small style drift between the four copies: button title size is 13 in Sucker Pin and Escape or Hero? but 13.5 in Go or Lay? and The Pinch; Escape or Hero? buttons are the only ones with centred subtitles (components/academy/SuckerPinGame.tsx:355, components/academy/GoOrLayGame.tsx:381, components/academy/EscapeOrHeroGame.tsx:379).
- Golf: Unclear whether the level tabs being hidden until after a call is intended: a user cannot preview the Coach's Read at another level without answering first (components/academy/GoOrLayGame.tsx:308).
- Cricket: lib/reviewDecision.ts is NOT part of Review or Save?. It is the rule for when the app may show the App Store or Play rating prompt (needs a marked win, not the first session, no paywall this session, not already asked on this version, 120 day gap); it is used by lib/reviewPrompt.ts (lib/reviewDecision.ts:1, lib/reviewDecision.ts:37).
- Cricket: Review or Save? tells the user "15 seconds on the DRS clock" but there is no timer or countdown anywhere; the user can take as long as they like (components/academy/ReviewOrSaveGame.tsx:165).
- Cricket: The small-print line in Pace the Chase and Bowl or Change? starts with the words "Coach's Corner cricket spike", which is internal prototype wording shown to users (lib/paceTheChase.ts:72, lib/bowlOrChange.ts:104).
- Cricket: Pace the Chase, Test tab, TAKE THE SINGLE: the prompt is never updated for this outcome, so "The bowler runs in" stays in the box behind the verdict (components/academy/PaceTheChaseGame.tsx:227, lib/paceTheChase.ts:60).
- Cricket: Bowl or Change?, any "TWO" outcome: the reaction text is empty, so the prompt stays on "Field set. In he comes" (lib/bowlOrChange.ts:99, components/academy/BowlOrChangeGame.tsx:261).
- Cricket: Reset is inconsistent. Review or Save? in portrait shows Reset at all times (components/academy/ReviewOrSaveGame.tsx:398) but in landscape only after the verdict (components/academy/ReviewOrSaveGame.tsx:368). The other three show Reset only after the verdict. In landscape, the real layout, there is no way to restart mid-play in any cricket piece except tapping a scenario tab.
- Cricket: The rules line is inconsistent in landscape: always visible in Review or Save? and Set the Trap (components/academy/ReviewOrSaveGame.tsx:381, components/academy/SetTheTrapGame.tsx:277), only after the verdict in Pace the Chase and Bowl or Change? (components/academy/PaceTheChaseGame.tsx:365, components/academy/BowlOrChangeGame.tsx:451).
- Cricket: Choice button colour is inconsistent: theme accent in Review or Save? and Set the Trap (components/academy/ReviewOrSaveGame.tsx:525, components/academy/SetTheTrapGame.tsx:326), fixed orange in Pace the Chase and Bowl or Change? (components/academy/PaceTheChaseGame.tsx:466, components/academy/BowlOrChangeGame.tsx:515). Bold prompt words differ the same way (accent text versus fixed amber).
- Cricket: Set the Trap keeps its buttons on screen, dimmed, during the play; Pace the Chase and Bowl or Change? remove them; Review or Save? removes them too (components/academy/SetTheTrapGame.tsx:231, components/academy/PaceTheChaseGame.tsx:322).
- Cricket: Bowl or Change? legend says "hatched strip" but the strip is drawn as a plain dark shade with no hatching (components/academy/BowlOrChangeGame.tsx:297, components/academy/BowlOrChangeGame.tsx:423).
- Cricket: The LED boards ask for the "Courier New" typeface by name; I could not confirm it exists on Android, where it may fall back to the default face (components/academy/ReviewOrSaveGame.tsx:27, components/academy/PaceTheChaseGame.tsx:27).
- Cricket: "all eleven up!" in Review or Save? is tied to "the second tab" by position, not to the scenario itself; reordering tabs would move it to the wrong appeal (components/academy/ReviewOrSaveGame.tsx:110).
- Cricket: Unused data, harmless but confusing: an "alt" flag on one button in three pieces (components/academy/SetTheTrapGame.tsx:35, lib/paceTheChase.ts:56, lib/bowlOrChange.ts:85); every scenario's "answer" field (the grade on each option is what drives the verdict) (lib/reviewOrSave.ts:34, lib/setTheTrap.ts:43, lib/paceTheChase.ts:44, lib/bowlOrChange.ts:74); "you" and "batEdge" in Review or Save? (lib/reviewOrSave.ts:29, lib/reviewOrSave.ts:25); "catcher", "nearOk" and the rope "m" value in Bowl or Change? (lib/bowlOrChange.ts:54, lib/bowlOrChange.ts:38); gradeColor is imported but never used in Bowl or Change? (components/academy/BowlOrChangeGame.tsx:14).
- Cricket: Accessibility is thin: apart from the eye buttons in Bowl or Change?, no cricket control has a spoken label or role, the slider has none, and the ground picture is not described to screen readers (components/academy/ReviewOrSaveGame.tsx:323, components/academy/SetTheTrapGame.tsx:231).
- Cricket: No text-scaling caps anywhere: with a very large phone text size the right column in landscape will need a lot of scrolling, and the pinned Reset and Next row uses single-line labels (components/academy/PaceTheChaseGame.tsx:353).
- Cricket: Each piece has a full portrait layout, but the host locks these pieces to landscape after about 0.4 s, so portrait is only seen for a moment on entry or if the lock is refused (components/academy/SetTheTrapGame.tsx:284).
- Cricket: On-screen cricket copy uses many long dashes and both "metres" and "meters" (lib/setTheTrap.ts:311, lib/setTheTrap.ts:259). Quotes in this checklist replace the long dashes with commas.
- Cricket: Review or Save? board: the two token lights never change (every scenario starts with 1 of 2), because the board is replaced by the result message after the call (lib/reviewOrSave.ts:136, components/academy/ReviewOrSaveGame.tsx:231).
- Cricket: Set the Trap, Bowl or Change? and Pace the Chase show the verdict card while the last ring or spark animation is still playing (a fraction of a second early); Review or Save? waits for its animation to end (components/academy/SetTheTrapGame.tsx:71, components/academy/ReviewOrSaveGame.tsx:218).

## 8. Easy to forget

Small behaviours a redesign is most likely to drop by accident. Every line here is also a checklist line.

### 8.1 Live tab, Settings and app frame

- [x] Pull down to refresh on the Live page, with a medium haptic. (screens/LiveScreen.tsx:1139)
- [x] The 60 second automatic refresh, and its off switch in Settings. (screens/LiveScreen.tsx:1047)
- [x] The automatic refresh pauses while a past or future day is selected. (screens/LiveScreen.tsx:1046)
- [x] "Updated" time on THE PLAY card, which is the only sign that a refresh happened. (components/PlayCard.tsx:110) [THE PLAY card is on the Game view]
- [x] Hold and drag on the Live sport strip to reorder, with the lift effect and two haptics. (components/SportStrip.tsx:117)
- [x] Hold and drag in My Sports, plus the "Move up" and "Move down" actions for screen reader users. (components/MySportsScreen.tsx:162)
- [x] Tapping a card's star asks which team when neither is a favourite, and removes the favourite with no question when one already is. (screens/LiveScreen.tsx:1236) [the star on each score row]
- [x] Favourite teams move their games to the front of the row. (screens/LiveScreen.tsx:525) [to the top of the list]
- [x] A star in the filter sheet's team search does the same job as the card star. (screens/LiveScreen.tsx:1170)
- [x] "Only my teams" hides itself until there is at least one favourite, and offers "Show all games" when it empties the board. (screens/LiveScreen.tsx:1260)
- [x] The first live game is picked automatically when a board loads or a day is tapped. (screens/LiveScreen.tsx:830)
- [x] Tapping the "Why watch?" row on the suggestion card unfolds a reason without opening the game; tapping the matchup opens it. (components/WatchNextCard.tsx:70)
- [x] Tappable sports words inside explanations, answers, recaps, the Coach's Read and camera answers, and the single shared definition box with its X. (components/GlossaryText.tsx:43)
- [x] WHY IT MATTERS starts open and THE RULE starts folded. (components/PlayCard.tsx:38)
- [x] Chip answers land inside THE PLAY card; typed answers land under the ask box. (screens/LiveScreen.tsx:1546) [both on the Game view]
- [x] All four chips lock while any answer is loading. (screens/LiveScreen.tsx:1626)
- [x] The lightbulb "did this help" tap, once per play. (components/PlayCard.tsx:172)
- [x] The "(n) left today" pill lives on the Coach's Read card, not on THE PLAY card. (components/CoachCard.tsx:155)
- [x] The "(n) questions left" pill above the ask box. (screens/LiveScreen.tsx:1649)
- [x] The two free ways onward on the daily limit card (Academy and Coach's Corner links), which keep a capped free user learning. (screens/LiveScreen.tsx:1524) [also in the Today hero]
- [x] The Academy button on the Live tab opens the Academy on the matching sport, not on MLB. (screens/LiveScreen.tsx:1686)
- [x] Common Questions is folded when games are on and open when they are not. (screens/LiveScreen.tsx:991)
- [x] "Show more (N)" and "Show less" on question lists. (screens/LiveScreen.tsx:1733)
- [x] "Load more" on Play-by-Play (30 rows, then 50). (components/PastPlays.tsx:144)
- [x] Scoring plays reload each time the card is opened during a live game. (components/ScoringPlays.tsx:82)
- [x] The count in the Scoring plays title, visible while the card is folded. (components/ScoringPlays.tsx:113)
- [x] Gold dots mark scoring plays in Play-by-Play. (components/PastPlays.tsx:108)
- [x] The quiet channel line near the top of a live game and the prominent "Watch on" row on a scheduled game. (components/WatchOn.tsx:28) [the quiet line is now on the Game view under the poster]
- [x] The GAME INFO card at the very bottom of a live game's page. (screens/LiveScreen.tsx:1745)
- [x] "Read the full recap on ESPN" link on recaps. (components/RecapCard.tsx:61)
- [x] The honest note under the locked recap sections. (components/RecapCard.tsx:79)
- [x] Tappable golf column headers and leader cells, with level-based explanations. (components/GolfLeaderboard.tsx:100)
- [x] "Show full leaderboard (N)" on golf, and the Up Next card under a finished board. (components/GolfLeaderboard.tsx:139)
- [x] The golf tournament picker, including future tournaments with a preview card. (screens/LiveScreen.tsx:1182)
- [x] The serve dot, seeds and flags in the tennis list and card, and the Break point and Game point tags. (components/TennisLiveCard.tsx:117)
- [x] The second tennis chip row that appears only when two tournaments run at once. (screens/LiveScreen.tsx:1282)
- [x] Probable starters with photos and the weather line for baseball. (components/TuneInCard.tsx:89)
- [x] The stage line ("Round of 32") on tournament games. (components/TuneInCard.tsx:79)
- [x] Flags instead of logos on cricket cards. (components/GameCard.tsx:117)
- [x] The "Find the next game" button on empty states, the star for a kickoff alert and the bell for a followed team inside the finder. (components/NextGameFinder.tsx:301)
- [x] The explanatory boxes in the finder when notifications are off or a limit is reached. (components/NextGameFinder.tsx:128)
- [x] The camera sheet's permission-refused screen with its Settings button. (components/VisionModal.tsx:144)
- [x] Follow-up questions about the same picture in the camera sheet. (components/VisionModal.tsx:96)
- [x] The share picture is built off screen and always in the navy brand look. (screens/LiveScreen.tsx:1059)
- [x] The update banner's X (7 days, 3 closes) and the always-there update row in Settings. (lib/appUpdate.ts:137)
- [x] Sheets (filter, finder, camera) close by swipe down as well as by their Done or X. (components/FilterSheet.tsx:123)
- [x] Tapping the active Academy or Coach's Corner tab backs out of an open game. (screens/AcademyScreen.tsx:70) [and a tap on the active Live tab now backs out of the Game view]
- [x] The tab bar hides inside landscape pieces. (App.tsx:209)
- [x] Tap anywhere to skip the launch animation. (components/MorphCinematic.tsx:107)
- [x] "Skip" on the scrum intro. (components/ScrumIntro.tsx:123)
- [x] "Restore Purchases" in Settings (the stores require it). (components/SettingsScreen.tsx:110)
- [x] The trial wording "Pro, free trial active". (components/SettingsScreen.tsx:102)
- [x] The real version number in the Settings footer. (components/SettingsScreen.tsx:217)
- [x] The last visible sport cannot be hidden, and "Reset to Default". (components/MySportsScreen.tsx:51)
- [x] The three-way Appearance switch, and every screen in both light and dark. (components/SettingsScreen.tsx:138) [seen 2026-11-29 on the iPhone simulator and the Android emulator in light and dark: Today, the pre-game card and watch button, the TV service sheet, the Game page (poster, play, follow-up answer, Game flow, Numbers with a note open, Players), Settings, Coach's Corner and Academy home; the Coach's Corner and Academy inner screens were seen in both themes on Android on 2026-11-28]
- [x] The keyboard never covers an ask box, and send works from the keyboard. (screens/LiveScreen.tsx:658)
- [x] Haptics on the Live tab: sport and day changes, card taps, filter taps, favourites, section folds, questions, share, pull to refresh, limit warning. (screens/LiveScreen.tsx:749) [new: score row taps, the segment switch and "Open the game" also give haptics]
- [x] There are no deep links: no web link or notification opens a particular screen. (App.tsx:139)
- [x] There are no long-press actions on the Live tab other than the sport strip reorder. (components/SportStrip.tsx:76)

### 8.2 Academy

- [x] Quick Quiz level pills change the app-wide level; the look-alike depth tabs on explanation cards do not. (components/QuizCard.tsx:262)
- [x] There is no auto-advance in any game: the user always taps Next, so the explanation stays on screen as long as they like. (components/FieldEngine.tsx:548)
- [x] The explanation card and Next button sit below the answers inside a scrolling page; on small phones the user scrolls down to read them. (components/academy/ReadTheScoreGame.tsx:258)
- [x] Correct and wrong colours are fixed green and red in both themes. (components/QuizCard.tsx:19)
- [x] Zone Tap uses its own amber, teal and red for zones. (components/academy/ZoneTapGame.tsx:32)
- [x] Scoreboards stay dark and crest panels stay light whatever the theme. (lib/readTheScoreArt.tsx:14)
- [x] Text inside the scoreboard and field drawings uses the Space Grotesk bold font. (lib/readTheScoreArt.tsx:37)
- [x] Haptics exist on: opening a game, every answer, level pill taps, Match Up tile selection, timer expiry and clearing a Jeopardy board. (components/academy/JeopardyGame.tsx:177) [changed: a level pill gives its haptic only when the tap changes the level, not when the current level is tapped again]
- [x] There are no sounds in any Academy game. (components/academy/QuizGame.tsx:1)
- [x] The countdown in Crest Rush, Kit Clash and Higher or Lower restarts only when a new round is dealt and is frozen while the explanation is showing. (components/academy/TeamPickGame.tsx:168)
- [x] A timed-out round shows its own "TIME'S UP" tag, different from a wrong answer. (components/academy/HigherOrLowerGame.tsx:409) [changed: the tag reads TIME'S UP without the stopwatch emoji in front]
- [x] The offline cards promise that points and streak are safe. (components/academy/TeamPickGame.tsx:370)
- [x] The tier tag on the explanation card says ROOKIE for the lowest level; the word "kid" never appears on screen. (components/academy/ReadTheScoreGame.tsx:28)
- [x] The "+N" float, combo bounce and rank-up panel all anchor to the slim header, so the header must stay visible while answering. (components/academy/QuizGame.tsx:231)
- [x] The in-game streak keeps running when the user changes level inside Quick Quiz. (components/academy/QuizGame.tsx:213)
- [x] The Jeopardy "‹ Board" link disappears once a clue is answered. (components/academy/JeopardyGame.tsx:413)
- [x] Jeopardy tiles are 52 points tall; column titles shrink to fit. (components/academy/jeopardyTiles.tsx:372)
- [x] Zone tap targets are padded: circles to at least 36 drawing units, rectangles by 14 on each side. (components/academy/ZoneTapGame.tsx:38)
- [x] The long-press diagnostic on the game title must survive: it is the only way to read a tester's phone for the dead-touch bug. (components/academy/GameHost.tsx:67)
- [x] The crash card text must stay selectable and screenshot friendly. (components/academy/GameErrorBoundary.tsx:48)
- [x] The category emoji at the start of the in-game header is the only reminder of which sport is being played. (components/academy/GameHost.tsx:184) [changed: the emoji is now the sport's drawn icon on a small white tile at the start of the header]
- [x] No text in this slice sets font scaling limits (no allowFontScaling or maxFontSizeMultiplier); only a few labels use shrink-to-fit. (components/academy/jeopardyTiles.tsx:66)
- [x] No element in this slice has an accessibility label or role; screen readers get only the visible text. (components/academy/GameHost.tsx:168) [changed: answer rows, tiles, the back and Next buttons, the level tabs and the game title now have screen reader labels and roles]
- [x] Anonymous usage counting: a kept daily streak (2 days or more) is reported from Quick Quiz and Jeopardy only, not from the other games. (components/academy/QuizGame.tsx:97)
- [x] Anonymous usage counting: the first "Next fact" tap of a session is reported. (components/DidYouKnow.tsx:55)

### 8.3 Coach's Corner: shared pieces, Soccer, MLB, NFL

- [x] The second, level based explanation ("COACH'S READ" with its four tabs) sits BELOW the verdict body in the same card, so a redesign that keeps only the verdict headline loses most of the teaching text. (components/academy/InfieldInOrBackGame.tsx:166)
- [x] Level tabs inside a field piece are local to that piece and do not change the app level. (components/academy/InfieldInOrBackGame.tsx:55)
- [x] Level tabs inside Make the Call change the level for the whole app. (components/academy/MakeTheCallCard.tsx:225)
- [x] Level tabs inside Read the Play change the level for the whole app. (components/academy/FormationQuizCard.tsx:215)
- [x] Level tabs inside Formations are local to that screen. (components/FormationBrowser.tsx:33)
- [x] Find the Open Man changes what is drawn on the field by level, not only the words: an arrow and "open" mark at Intermediate and Expert. (components/academy/FindTheOpenMan.tsx:79)
- [x] Play-Action Freeze draws an extra field label at Rookie and Beginner. (components/academy/PlayActionFreezeGame.tsx:268)
- [x] Play-Action Freeze draws the closing window and safety arrow at Intermediate and Expert. (components/academy/PlayActionFreezeGame.tsx:274)
- [x] Read the Coverage changes the verdict title wording by level. (lib/readTheCoverage.ts:145)
- [x] Box Count's explanation depends on the user's own call as well as the level, so both versions must stay reachable. (components/academy/BoxCountGame.tsx:129)
- [x] Onside or Off has one explanation and no level tabs: do not add empty tabs by accident, and do not drop its single text. (components/academy/OnsideOrOffGame.tsx:173)
- [x] Where's the Play has one explanation per base and no level tabs: do not add empty tabs by accident, and do not drop its text. (components/academy/WheresThePlayGame.tsx:271)
- [x] The scrubber in Onside or Off is locked until the call is made, then unlocks for review, and that order is the point of the piece. (components/academy/OnsideOrOffGame.tsx:138)
- [x] The slider in Press or Drop is locked until the verdict, then unlocks for review. (components/academy/PressTriggerGame.tsx:320)
- [x] Press or Drop's bait scenario resolves as correct when the user does nothing and the clock runs out. (components/academy/PressTriggerGame.tsx:111)
- [x] Tag and Go's shallow fly resolves as correct when the user does nothing and the clock runs out. (components/academy/TagUpGame.tsx:96)
- [x] Counter or Keep starts its countdown the instant the piece opens. (components/academy/CounterOrKeepGame.tsx:106)
- [x] Counter or Keep gives countering late its own verdict. (components/academy/CounterOrKeepGame.tsx:151)
- [x] Give or Pull starts its play by itself on open. (components/academy/RpoGiveOrPullGame.tsx:137)
- [x] Give or Pull offers "watch the mesh again" as a button on the field. (components/academy/RpoGiveOrPullGame.tsx:310)
- [x] Man or Zone has a similar on-field replay button, "run the motion again". (components/academy/MotionManOrZoneGame.tsx:239)
- [x] Play-Action Freeze has a similar on-field replay button, "Replay snap". (components/academy/PlayActionFreezeGame.tsx:353)
- [x] Box Count's optional tap to count aid (defenders) is never graded and shows a neutral count pill, not a score. (components/academy/BoxCountGame.tsx:54)
- [x] Read the Coverage's optional tap to count aid (safeties) is never graded and shows a neutral count pill, not a score. (components/academy/ReadTheCoverageGame.tsx:75)
- [x] Peer choice buttons deliberately share one colour so colour cannot give the answer away. (components/academy/InfieldInOrBackGame.tsx:224)
- [x] Box Count is an exception: its two calls are coloured differently (teal and accent). (components/academy/BoxCountGame.tsx:190)
- [x] Onside or Off is an exception: its two calls are coloured differently (teal and orange). (components/academy/OnsideOrOffGame.tsx:284)
- [x] The "pinch to zoom" tag, two finger pan and snap back come free with the shared landscape layout. (components/FieldEngine.tsx:610)
- [x] Formations has the same pinch zoom on its pitch. (components/FormationBrowser.tsx:56)
- [x] Read the Play has the same pinch zoom on its pitch. (components/academy/FormationQuizCard.tsx:226)
- [x] Under-field strips keep the field the same size before and after the call: hints, legends, the scrubber, the window bar, the timeline. (components/FieldEngine.tsx:589)
- [x] Reset and Next are pinned in a footer in landscape so a long explanation never pushes Next off screen. (components/FieldEngine.tsx:619)
- [x] Next wraps from the last scenario to the first, and there is no finished screen anywhere. (components/academy/InfieldInOrBackGame.tsx:72)
- [x] The hidden press and hold diagnostic on the piece title is there on purpose for support, with no visual hint. (components/academy/GameHost.tsx:177)
- [x] The error card keeps the back button working and shows copyable error text. (components/academy/GameErrorBoundary.tsx:48)
- [x] Play-Action Freeze is the only piece with screen reader labels on its buttons. (components/academy/PlayActionFreezeGame.tsx:377) [changed: its buttons keep their screen reader labels; in 2.0 the shared buttons in the other pieces have labels too, so it is no longer the only one]
- [x] Play-Action Freeze is the only piece that reads its verdict out to screen readers. (components/academy/PlayActionFreezeGame.tsx:419)
- [x] Play-Action Freeze is the only piece with Reduce Motion support. (components/academy/PlayActionFreezeGame.tsx:212)
- [x] Haptics: a medium bump when a call is made in a field piece. (components/academy/InfieldInOrBackGame.tsx:78)
- [x] Haptics: a light tick on selection style taps, such as marking a defender. (components/academy/BoxCountGame.tsx:54)
- [x] Haptics: a success or error buzz on answering in the two quizzes. (components/academy/MakeTheCallCard.tsx:176)
- [x] In Make the Call the first answer of a visit feeds the daily streak, even when the answer is wrong. (components/academy/MakeTheCallGame.tsx:72)
- [x] In Make the Call the first answer of a visit also books the 7 pm reminder. (components/academy/MakeTheCallGame.tsx:76)
- [x] In Read the Play the first answer of a visit feeds the daily streak and books the reminder in the same way. (components/academy/FormationQuizGame.tsx:74)
- [x] Leaving a game with the back button is what triggers the store rating check. (screens/CoachesCornerScreen.tsx:268) [changed: the on-screen back button still triggers it; the Android system back button, new in 2.0, is a second way out of a game and runs the same rating check since commit 17d8e29 on redesign/2.0]
- [x] The explorer pieces' back button does not trigger the rating check. (screens/CoachesCornerScreen.tsx:249)
- [x] The tab tap shortcut back to the landing does not trigger the rating check. (screens/CoachesCornerScreen.tsx:216)
- [x] Stat Geek opens already filtered to the sport tile it was opened from. (components/coachesCorner/StatGeekBrowser.tsx:51)
- [x] Coach Speak's footnote about the personnel number code is always at the bottom, whatever category or search is showing. (components/CoachSpeakBrowser.tsx:82)
- [x] Own the Count keeps its situation chips on screen above the verdict. (components/academy/CountLeverageGame.tsx:222)
- [x] Steal or Stay keeps its situation chips on screen above the verdict. (components/academy/StealOrStayGame.tsx:161)
- [x] Infield In or Back keeps its situation chips on screen above the verdict. (components/academy/InfieldInOrBackGame.tsx:184)
- [x] Tag and Go keeps its situation chips on screen above the verdict. (components/academy/TagUpGame.tsx:260)
- [x] Fourth Down Call's scoreboard lives inside the field art, so it zooms with the field. (components/academy/FourthDownCallGame.tsx:260)
- [x] Give or Pull's scoreboard strip lives inside the field art, so it zooms with the field. (components/academy/RpoGiveOrPullGame.tsx:296)
- [x] Portrait only wording, seen for the short moment before the phone rotates: "Next count →" in Own the Count. (components/academy/CountLeverageGame.tsx:239)
- [x] Portrait only wording: "Next battery →" in Steal or Stay. (components/academy/StealOrStayGame.tsx:179)
- [x] Portrait only wording: "Next fly ball →" in Tag and Go. (components/academy/TagUpGame.tsx:247)
- [x] Portrait only wording: "Next fourth down →" in Fourth Down Call. (components/academy/FourthDownCallGame.tsx:368)
- [x] Portrait only wording: "Next play →" in Find the Open Man. (components/academy/FindTheOpenMan.tsx:298)
- [x] Portrait only wording: "Next shell →" in Read the Coverage. (components/academy/ReadTheCoverageGame.tsx:241)
- [x] Portrait only wording: "Next look →" in Give or Pull. (components/academy/RpoGiveOrPullGame.tsx:409)
- [x] Portrait only wording: "Next look →" in Man or Zone. (components/academy/MotionManOrZoneGame.tsx:341)

### 8.4 Coach's Corner: Rugby, NBA, Tennis, Golf, Cricket

- [x] Shared and rugby: The press and hold on the title that shows the touch read-out box; testers rely on it for bug reports (components/academy/GameHost.tsx:177)
- [x] Shared and rugby: The "⤢ pinch to zoom" chip and the two finger zoom and pan on every field (components/ZoomableField.tsx:104)
- [x] Shared and rugby: The crash card with the error text, instead of a blank screen (components/academy/GameErrorBoundary.tsx:41)
- [x] Shared and rugby: The level tab chosen inside a verdict stays chosen for the next scenarios of that visit (components/academy/RugbyReadEngine.tsx:65)
- [x] Shared and rugby: The level tabs open on the app level from Settings, so a Rookie user sees Rookie text first (components/academy/RugbyReadEngine.tsx:57)
- [x] Shared and rugby: Next wraps round after the last scenario; there is no end screen to design, but also no dead end (components/academy/RugbyReadEngine.tsx:68)
- [x] Shared and rugby: Read engine: the dashed cue line and its caption before the answer (components/academy/RugbyReadEngine.tsx:85)
- [x] Shared and rugby: Read engine: the emoji in front of the situation line under the field (components/academy/RugbyReadEngine.tsx:156) [changed: a drawn eye icon now leads the situation line instead of the per-piece emoji]
- [x] Shared and rugby: Read engine: explanations are per option as well as per level, so a redesign must keep one text slot per option, not one per scenario (components/academy/RugbyReadEngine.tsx:143)
- [x] Shared and rugby: Read engine: the verdict headline shrinks to stay on one line in landscape (components/FieldEngine.tsx:529)
- [x] Shared and rugby: Bespoke pieces: two separate explanations live in one verdict card, the per option paragraph and the per level Coach's Read; both must survive (components/academy/PostsCornerOrScrumGame.tsx:428)
- [x] Shared and rugby: Bespoke pieces: bold accent words inside prompts (components/academy/PostsCornerOrScrumGame.tsx:488)
- [x] Shared and rugby: Bespoke pieces: call buttons must stay one colour so the answer is not leaked (components/academy/NumbersOutWideGame.tsx:455)
- [x] Shared and rugby: Bespoke pieces: the prompt box narrates the film line by line (components/academy/PostsCornerOrScrumGame.tsx:395)
- [x] Shared and rugby: Bespoke pieces: the hint line that changes after the verdict (components/academy/HowManyInGame.tsx:251)
- [x] Shared and rugby: Posts, Corner, or Scrum?: the scoreboard flicker and the "SCORE NOW" line (components/academy/PostsCornerOrScrumGame.tsx:313)
- [x] Shared and rugby: Posts, Corner, or Scrum?: the green celebration burst on a made right call (components/academy/PostsCornerOrScrumGame.tsx:367)
- [x] Shared and rugby: Posts, Corner, or Scrum?: the "their line, back 10m" law line (components/academy/PostsCornerOrScrumGame.tsx:325)
- [x] Shared and rugby: Kicked balls tumble end over end and passed balls point along their flight (components/academy/NumbersOutWideGame.tsx:73)
- [x] Shared and rugby: Numbers Out Wide: the big counts that appear on the call and the blitz arrow heads before it (components/academy/NumbersOutWideGame.tsx:278)
- [x] Shared and rugby: Draw and Pass: the timing bands stay hidden until after the attempt; showing them early would spoil the piece (components/academy/DrawAndPassGame.tsx:268)
- [x] Shared and rugby: Draw and Pass: the timeline status text and the "green = the fix moment" note (components/academy/DrawAndPassGame.tsx:274)
- [x] Shared and rugby: How Many In?: the caption switching from "tackle" to "ruck" when the first man arrives (components/academy/HowManyInGame.tsx:236)
- [x] Shared and rugby: How Many In?: the amber ring that marks a jackal, on the pitch and in the legend (components/academy/HowManyInGame.tsx:346)
- [x] Shared and rugby: Where's the Line?: the yellow ring on the defender who sets the line and the text under the slider (components/academy/WheresTheLineGame.tsx:74)
- [x] Shared and rugby: Where's the Line?: the user's line stays visible next to the true line (components/academy/WheresTheLineGame.tsx:105)
- [x] Shared and rugby: Legends sit under the field in Numbers Out Wide and How Many In?, but in the right column in the other bespoke pieces (components/academy/HowManyInGame.tsx:263)
- [x] NBA: The "↺ watch the play again" button exists only at the freeze, sits ON the court (top right) and disappears once a call is made (components/academy/HelpOrStayGame.tsx:297) [changed: the button is now a light outlined pill reading "Watch the play again" with a drawn refresh icon; still on the court top right, only at the freeze]
- [x] NBA: All call buttons must stay one colour; a redesign that colours them differently leaks the answer (components/academy/PickYourPoisonGame.tsx:464)
- [x] NBA: The prompt box doubles as live narration during the outcome, with amber highlighted words (components/academy/HelpOrStayGame.tsx:180)
- [x] NBA: Orange highlighted numbers inside the stat chips (components/academy/HelpOrStayGame.tsx:316)
- [x] NBA: The expanding result ring in the grade colour at the end of every outcome (components/academy/HelpOrStayGame.tsx:258)
- [x] NBA: The dashed teal "where the right call was" ring and its label after a wrong or defensible call (components/academy/HelpOrStayGame.tsx:274)
- [x] NBA: The level chosen in a verdict carries over to the next scenario in the same visit (components/academy/HelpOrStayGame.tsx:78)
- [x] NBA: The hint line swaps to the Next button after the verdict in landscape, and is cut to two lines (components/academy/HelpOrStayGame.tsx:376)
- [x] NBA: Tapping a scenario tab or Reset mid animation cancels it at once and restarts (components/academy/HelpOrStayGame.tsx:156)
- [x] NBA: The scoreboard flicker (dim, swap, settle) each time the LED board changes message (components/academy/TwoForOneGame.tsx:267)
- [x] NBA: The final scoreboard message stays on screen behind the verdict (components/academy/FoulUpThreeGame.tsx:365)
- [x] NBA: The possession map's clock time ticks above the bands, hidden when two would overlap (components/academy/TwoForOneGame.tsx:137)
- [x] NBA: The pre-call fact label on the Two-for-One court that vanishes on the call (components/academy/TwoForOneGame.tsx:447)
- [x] NBA: The staggered jog into the free throw line-up (each player 70 thousandths of a second behind the last) (components/academy/FoulUpThreeGame.tsx:262)
- [x] NBA: Attack the Closeout's longer first hold so the swing pass is not missed while the screen rotates (components/academy/AttackTheCloseoutGame.tsx:196)
- [x] NBA: Attack the Closeout's level based court helpers (shaded lane, labels, arrows) and its spoken verdict (components/academy/AttackTheCloseoutGame.tsx:301)
- [x] NBA: Different LED font per platform (Courier New on iPhone, monospace on Android) (components/academy/FoulUpThreeGame.tsx:27)
- [x] NBA: In landscape the verdict card REPLACES the chips, scout strip and prompt; they return only on Reset or Next (components/academy/FoulUpThreeGame.tsx:496)
- [x] Tennis: Bold amber phrases inside prompt text come from hidden bold markers in the data; a redesign must keep turning them into bold, or the raw markers would show as text (components/academy/ApproachOrStayGame.tsx:567)
- [x] Tennis: The same bold markers are used inside the stat chips (highlighted values) and the teaching paragraph in Serve +1 and Pass or Lob? (components/academy/PassOrLobGame.tsx:309)
- [x] Tennis: All choice buttons share one colour on purpose so the right answer is not hinted by colour (components/academy/ApproachOrStayGame.tsx:589)
- [x] Tennis: The teal "better choice" reveal lands a beat (about 0.55 seconds) after the outcome, flagged in code as owner-driven (components/academy/PassOrLobGame.tsx:33)
- [x] Tennis: Clue captions and shapes fade, not vanish, when a choice is made (components/academy/ServePlusOneGame.tsx:32)
- [x] Tennis: The scoreboard flicker on the flip: dim, swap to the message, dip, back to full (components/academy/ApproachOrStayGame.tsx:210)
- [x] Tennis: The scoreboard screen colour and text colour change with the result: green, amber or red (components/academy/ApproachOrStayGame.tsx:528)
- [x] Tennis: The contact height chip (ball above or below the net cord) is the beginner clue in Approach or Stay? and is easy to lose in a restyle (components/academy/ApproachOrStayGame.tsx:480)
- [x] Tennis: The reach fan changes colour to amber and goes dashed when the returner is jammed or lunging (components/academy/ServeTargetGame.tsx:170)
- [x] Tennis: The extra "HEAVY KICK SERVE" button appears only where the scenario offers it (components/academy/ServeTargetGame.tsx:283)
- [x] Tennis: The double fault path in Serve Target has its own shorter timing and a red X, with no rally (components/academy/ServeTargetGame.tsx:111)
- [x] Tennis: The level tabs use a smaller compact style in landscape (components/academy/ServePlusOneGame.tsx:388) [changed: the level tabs now use the same small size in portrait and landscape; landscape only tightens the spacing around them]
- [x] Tennis: The level picked inside a piece carries across its scenarios but is not saved to the app (components/academy/PassOrLobGame.tsx:92)
- [x] Tennis: Reset and Next are pinned to the bottom of the right column in landscape, separated by a thin top border, so they stay reachable while the verdict scrolls (components/academy/ServePlusOneGame.tsx:534)
- [x] Tennis: The Next button label differs by piece and layout: "Next scenario →" or "Next →", "Next point →" or "Next →", "Next +1 →", "Next net rush →" or "Next rush →" (components/academy/PassOrLobGame.tsx:382)
- [x] Tennis: The legend moves place by piece: right column in Approach or Stay? and Serve Target, under the court in Serve +1 and Pass or Lob? (components/academy/ServePlusOneGame.tsx:84)
- [x] Tennis: The hint line under the prompt changes after the verdict in every piece (components/academy/ServeTargetGame.tsx:278)
- [x] Tennis: Tapping a scenario tab mid-animation safely cancels the running animation (Serve +1 and Pass or Lob? also guard against a late frame drawing over the new scene) (components/academy/ServePlusOneGame.tsx:119)
- [x] Tennis: The animation loop is stopped when the piece is closed (components/academy/ApproachOrStayGame.tsx:102)
- [x] Tennis: Trail dots behind a running player fade out over about 1.4 to 1.6 seconds (components/academy/ServePlusOneGame.tsx:324)
- [x] Tennis: Outcome labels on the court are coloured by result: pale green for right, pale amber for defensible, pale pink for wrong (components/academy/ServeTargetGame.tsx:258)
- [x] Tennis: The teaching paragraph in Serve +1 and Pass or Lob? disappears once the verdict shows; the statistics footnote does not (components/academy/ServePlusOneGame.tsx:392)
- [x] Golf: Two separate explanations live in one verdict card: the per-option paragraph and the per-level Coach's Read; both must survive (components/academy/GoOrLayGame.tsx:314)
- [x] Golf: The third, amber "Defensible" grade and its own tag colours (components/academy/GoOrLayGame.tsx:399)
- [x] Golf: Amber bold phrases inside the prompt text (components/academy/GoOrLayGame.tsx:66)
- [x] Golf: Warning chip values in red (components/academy/GoOrLayGame.tsx:369)
- [x] Golf: The chips vanish from the landscape right column once the verdict shows, to make room (components/academy/GoOrLayGame.tsx:334)
- [x] Golf: Reading labels dim after the call instead of disappearing (components/academy/GoOrLayGame.tsx:133)
- [x] Golf: The landscape legend strip keeps its height in every state so the hole never jumps (components/academy/GoOrLayGame.tsx:395)
- [x] Golf: Pinch zoom on the hole comes from the shared landscape shell and matters here because on-hole labels are tiny (components/academy/GoOrLayGame.tsx:328)
- [x] Golf: Same-colour choice buttons, so the design does not hint at the answer (components/academy/GoOrLayGame.tsx:379)
- [x] Golf: Next wraps from the last scenario to the first with no end screen (components/academy/GoOrLayGame.tsx:103)
- [x] Golf: Switching tabs mid-animation stops the old animation cleanly (components/academy/GoOrLayGame.tsx:98)
- [x] Golf: A working portrait layout exists as a fallback even though the host locks landscape (components/academy/GoOrLayGame.tsx:341)
- [x] Golf: Reset label keeps its "↺" symbol and stays on one line in landscape (components/academy/GoOrLayGame.tsx:320) [changed: the "↺" character is now a drawn refresh icon beside the word Reset; still one line]
- [x] Golf: Go or Lay?: the penalty drop ball and "hitting 4" after a splash (components/academy/GoOrLayGame.tsx:230)
- [x] Golf: Go or Lay?: the result banner is drawn inside the hole picture, so it zooms with it (components/academy/GoOrLayGame.tsx:243)
- [x] Golf: Sucker Pin and The Pinch: the marker moves before the oval; that order is the lesson (components/academy/SuckerPinGame.tsx:33)
- [x] Golf: Sucker Pin: putt length label is worked out from where the ball lands (components/academy/SuckerPinGame.tsx:206)
- [x] Golf: The Pinch: club button subtitles change per tab (components/academy/ThePinchGame.tsx:330)
- [x] Golf: The Pinch: the faded "possible finishes" arrive one at a time, not all at once (components/academy/ThePinchGame.tsx:245)
- [x] Golf: The Pinch: the yardage ruler under the fairway (components/academy/ThePinchGame.tsx:178)
- [x] Golf: Escape or Hero?: the closing mantra flips on the match play tab (lib/escapeOrHero.ts:225)
- [x] Golf: Escape or Hero?: the intro paragraph and reference footnote that the other three golf pieces do not have (components/academy/EscapeOrHeroGame.tsx:348)
- [x] Golf: Escape or Hero?: low shots stay flat while the full shot swells (components/academy/EscapeOrHeroGame.tsx:192)
- [x] Cricket: The verdict card carries TWO teaching texts: the paragraph for the option picked, then the level-based Coach's Read; both must survive (components/academy/SetTheTrapGame.tsx:256)
- [x] Cricket: The amber middle grade "Defensible" (a third tag colour beside green and red) (components/academy/SetTheTrapGame.tsx:346)
- [x] Cricket: Bowl or Change? says "Captain's call" where the other three say "Right call" (lib/bowlOrChange.ts:81)
- [x] Cricket: Bold accent-coloured key words inside prompts (components/academy/SetTheTrapGame.tsx:305)
- [x] Cricket: The level picked inside a piece is kept when moving to the next scenario, and starts again from the app level each time the piece is opened (components/academy/BowlOrChangeGame.tsx:119)
- [x] Cricket: Review or Save?: saving still shows the "ghost" tracking, so the lesson is taught on both choices (components/academy/ReviewOrSaveGame.tsx:193)
- [x] Cricket: Review or Save?: the live beat word beside the slider while dragging (components/academy/ReviewOrSaveGame.tsx:327)
- [x] Cricket: Review or Save?: the slider is visible but greyed when it cannot be used (components/academy/ReviewOrSaveGame.tsx:322)
- [x] Cricket: Review or Save?: the film replays on every Reset and tab change (components/academy/ReviewOrSaveGame.tsx:176)
- [x] Cricket: Review or Save?: the board's small token line after the call (review lost, retained or banked) (components/academy/ReviewOrSaveGame.tsx:236)
- [x] Cricket: Set the Trap: the evidence arcs never leave the ground, even behind the verdict (components/academy/SetTheTrapGame.tsx:127)
- [x] Cricket: Set the Trap: the teal "where the answer stood" ring only on wrong picks (components/academy/SetTheTrapGame.tsx:197)
- [x] Cricket: Set the Trap: fielders are renamed on arrival (components/academy/SetTheTrapGame.tsx:150)
- [x] Cricket: Pace the Chase: the board's dim and pulse when it re-does the sum (components/academy/PaceTheChaseGame.tsx:161)
- [x] Cricket: Pace the Chase: the SURVIVE counter and the dead-bat montage on the Test tab (components/academy/PaceTheChaseGame.tsx:251)
- [x] Cricket: Pace the Chase: "the single was FREE" ring after a caught slog (components/academy/PaceTheChaseGame.tsx:216)
- [x] Cricket: Bowl or Change?: no eye button beside a choice that moves nobody, plus the helper line that explains this (components/academy/BowlOrChangeGame.tsx:413) [changed: the eye is a drawn icon instead of an emoji and the helper line is reworded with the same meaning]
- [x] Cricket: Bowl or Change?: the outgoing bowler takes over the incoming man's fielding post and label, so eleven stay eleven (components/academy/BowlOrChangeGame.tsx:219)
- [x] Cricket: Bowl or Change?: "keeper (up)" to "keeper (back)" when pace comes on (lib/bowlOrChange.ts:141)
- [x] Cricket: Choice buttons are one colour so the answer is not leaked by colour (components/academy/BowlOrChangeGame.tsx:387)
- [x] Cricket: The intro line disappears at the verdict and the hint line changes to the "Reset, or ..." wording (components/academy/BowlOrChangeGame.tsx:193)
- [x] Cricket: The footnote under the pitch telling a newcomer which side is off and which is leg (components/academy/ReviewOrSaveGame.tsx:261)
- [x] Cricket: The keeper is always purple, a different colour from the other fielders (components/academy/fields/CricketOval.tsx:33)
- [x] Cricket: Changing tab mid-animation cancels cleanly with no leftover labels (stale frames are dropped) (components/academy/BowlOrChangeGame.tsx:152)
