# SportsWise 2.0: fixed wording to review

Every sentence below is fixed copy that fans will see in 2.0. Nothing here ships until Anthony has
read it and said it is right. The source of truth is
`sports-explainer-mobile-v2/lib/statNotes.ts`; if the two ever differ, the code file is what the
app shows, so fix both together.

Rules the wording follows: plain words, one or two sentences, true in every game (no numbers from
one game, no league averages, no outside facts), no em dashes or long dashes. "Why it mattered
here" is never written by hand: under each note there is a button, "Ask why it mattered here",
that sends a ready-made question through the app's normal ask flow (same service, level, language
and free limit as a typed question).

Where it says **glossary**, the wording was taken from the app's existing tappable glossary
(`sports-explainer-mobile-v2/lib/glossary/football.ts`, and for basketball, hockey, baseball and
soccer `basketball.ts`, `hockey.ts`, `baseball.ts` and `soccer.ts` in the same folder), sometimes
trimmed to its first sentence.
Where it says **new**, the sentence is written for 2.0. Where it says **mixed**, part of it comes
from the glossary and part is new; the parts are marked.

Language: these definitions are English only for now, the one exception to "every visible string
in every language". They will be translated once the wording is approved. The stat names, buttons
and labels around them are already in all ten languages in `lib/strings.ts`.

Sports: football (NFL and college), since phase 2c basketball (NBA, WNBA and men's college), since
phase 2d hockey (NHL) and baseball (MLB), and since phase 2e soccer (MLS, Premier League, LaLiga,
Serie A, Bundesliga and the World Cup).
College football games have no "Yards per play", "Times sacked", "TGTS" or "RTG" from ESPN, so
those notes only appear for NFL games. Men's college basketball has no "+/-" column, so that note
only appears for NBA and WNBA games.

## Team stats (the Numbers panel)

| Stat | Wording | Source |
|---|---|---|
| Total yards | How far a team moved the ball in total. Yards show who moved the ball. Points show who finished the job. | new |
| Yards per play | Total yards divided by the number of plays. It takes away the edge of simply having the ball more often. | new |
| Third downs | The offense usually gets four downs to gain 10 yards and earn a fresh set of tries, and third down is often the make-or-break one. The two numbers are how many third downs a team converted and how many it faced. | mixed: "The offense usually gets four downs to gain 10 yards and earn a fresh set of tries" is the glossary entry "down"; "often the make-or-break" is from the glossary entry "third down"; the sentence about the two numbers is new |
| Rushing yards | Yards gained by running with the ball. | new (the glossary defines "rush", a running play, but not rushing yards) |
| Passing yards | Yards gained through the air, minus yards lost on sacks. | new |
| Penalties | A rule violation that costs a team yards (and sometimes a down). The first number is how many flags, the second is the yards they cost. | mixed: first sentence is the glossary entry "penalty"; second sentence is new |
| Times sacked | A sack is tackling the quarterback behind the line of scrimmage before he can throw. The first number is how often it happened to each team, the second is the yards it cost. | mixed: first sentence adapted from the glossary entry "sack"; second sentence is new |
| Turnovers | When the offense loses the ball to the defense, usually by interception or fumble. This counts interceptions thrown and fumbles lost. | mixed: first sentence is the glossary entry "turnover"; second sentence is new |
| Time of possession | How long each offense had the ball. Holding it longer does not decide a game by itself. | new (the glossary entry "possession" means which team has the ball, not the time) |

## Player stat labels (the Players panel)

| Label | Wording | Source |
|---|---|---|
| C/ATT | Passes completed out of passes thrown. | new (the glossary entry "completion" defines one caught pass, not the count) |
| YDS | Yards gained. | new |
| TD | Touchdowns: getting the ball into the opponent's end zone, worth 6 points. | glossary entry "touchdown", first half of its first sentence |
| INT | Interceptions: when a defender catches a pass meant for the offense. | glossary entry "interception", without its second half (it contained a long dash) |
| CAR | Carries: each one is a running attempt by a ball-carrier. | glossary entry "carry", reworded into the plural |
| AVG | Average yards each time. | new |
| REC | Catches. | new |
| TGTS (and TGT) | Targets: times the ball was thrown his way. | new |
| LONG | His longest single gain. | new |
| SACKS | Times sacked, and yards lost. A sack is tackling the quarterback behind the line of scrimmage before he can throw. | mixed: first sentence new; second adapted from the glossary entry "sack" |
| RTG | Passer rating: one number that blends completions, yards, touchdowns and interceptions. The top of the scale is 158.3. | new. 158.3 is the top of the NFL passer rating formula. |

## Basketball (NBA, WNBA, men's college)

Added in phase 2c (2026-11-28). The wording is written to fit the men's and the women's game, so
it never says "he" or "his". Checked on a real game: NBA Bulls at Hornets, event 401909318.

### Team stats (the Numbers panel), in the order they appear

| Stat | Wording | Source |
|---|---|---|
| Field goal % | A field goal is any made shot during normal play, worth 2 or 3 points, not counting free throws. This is the share of those shots that went in. | mixed: first sentence is the glossary entry "field goal" (its "Does not include free throws." folded in); second sentence is new |
| 3-point % | A three-pointer is a shot made from behind the long arc, worth 3 points instead of 2. This is the share of those shots that went in. | mixed: first sentence is the glossary entry "three-pointer"; second sentence is new |
| Free throw % | A free throw is an unguarded shot from the line after certain fouls, worth 1 point each. This is the share of free throws that went in. | mixed: first sentence is the glossary entry "free throw"; second sentence is new |
| Rebounds | Grabbing the ball after a missed shot, giving a fresh chance or ending the other team's. This counts rebounds at both ends of the court. | mixed: first sentence is the glossary entry "rebound"; second sentence is new |
| Assists | A pass that directly leads to a teammate scoring. | glossary entry "assist" |
| Turnovers | Losing the ball before getting a shot, for example a bad pass, a steal or a rule mistake. | glossary entry "turnover", with its long dash replaced by "for example" |
| Points in the paint | Points scored in the paint, the rectangular area near the basket where many close shots and battles happen. | mixed: "the rectangular area near the basket where many close shots and battles happen" is the glossary entry "paint"; the rest is new |
| Fast break points | Points scored on the fast break: a quick attack after a steal, rebound, or turnover, before the defense is set. | mixed: the part after the colon is the glossary entry "fast break"; the rest is new |
| Largest lead | The most points the team was ahead by at any moment of the game. | new |

The turnovers number is ESPN's "turnovers" (the players' turnovers added up). ESPN also sends a
"total turnovers" that adds team turnovers such as a shot clock violation; it is not shown.

### Player stat labels (the Players panel)

Each team shows its points, rebounds and assists leader. Points leader: PTS, FG, 3PT, FT, MIN.
Rebounds leader: REB, OREB, DREB, BLK, +/-. Assists leader: AST, TO, STL, PTS, +/-.

| Label | Wording | Source |
|---|---|---|
| PTS | Points scored, from field goals and free throws. | new |
| MIN | Minutes played. | new |
| FG | Field goals made out of shots taken. A field goal is any made shot during normal play, worth 2 or 3 points, not counting free throws. | mixed: first sentence new; second is the glossary entry "field goal" |
| 3PT | Three-pointers made out of those taken. A three-pointer is a shot made from behind the long arc, worth 3 points instead of 2. | mixed: first sentence new; second is the glossary entry "three-pointer" |
| FT | Free throws made out of those taken. A free throw is an unguarded shot from the line after certain fouls, worth 1 point each. | mixed: first sentence new; second is the glossary entry "free throw" |
| REB | Rebounds: grabbing the ball after a missed shot, giving a fresh chance or ending the other team's. | glossary entry "rebound" |
| OREB | Offensive rebounds: grabbing a missed shot by the player's own team, which gives a fresh chance. | new (built on the glossary entry "rebound") |
| DREB | Defensive rebounds: grabbing the other team's missed shot, which ends their chance. | new (built on the glossary entry "rebound") |
| AST | Assists: passes that directly lead to a teammate scoring. | glossary entry "assist", in the plural |
| TO | Turnovers: losing the ball before getting a shot, for example a bad pass, a steal or a rule mistake. | glossary entry "turnover", long dash replaced |
| STL | Steals: times a defender legally takes the ball away from the other team. | glossary entry "steal", reworded into a count |
| BLK | Blocks: times a defender legally stops a shot before it reaches the basket. | glossary entry "block", reworded into a count |
| PF | Personal fouls: fouls charged to an individual player for illegal contact. Too many means disqualification. | glossary entry "personal foul". Not on screen today (no leader line uses PF); kept so the label is covered if one does. |
| +/- | Plus-minus: the team's points minus the other team's points while this player was on the court. | new |

## Hockey (NHL)

Added in phase 2d (2026-11-28). No "he" or "his". Checked on real games: NHL 401892806 Rangers at
Blackhawks, 401892755 Blackhawks at Flames (overtime) and 401892797 Utah at Predators (shootout).
ESPN sends no win-chance series for hockey, so there is no Game flow card and no WIN CHANCE tag.

### Team stats (the Numbers panel), in the order they appear

| Stat | Wording | Source |
|---|---|---|
| Shots on goal | Shots that reached the net: each one was either stopped by the goalie or went in. Misses wide and shots blocked by a skater do not count. | mixed: built on the glossary entry "shot on goal" (its "Misses wide don't count"); the rest is new. The glossary's "if the goalie or frame didn't stop it" was not used: a shot off the post is not a shot on goal (see points to decide) |
| Power play | A power play is when one team has more skaters because the other has a player in the box. The two numbers are goals scored on the power play and the power plays a team had. | mixed: first sentence is the glossary entry "power play"; second sentence is new |
| Faceoff win % | A faceoff is the restart where an official drops the puck between two players who battle for it. This is the share of faceoffs a team won. | mixed: first sentence is the glossary entry "faceoff"; second sentence is new |
| Hits | A hit is a legal body check: using the body to separate an opponent from the puck. This counts the hits each team made. | mixed: "using the body to separate an opponent from the puck" is the glossary entry "checking"; the rest is new |
| Blocked shots | Shots by the other team that a skater, not the goalie, got in front of before they reached the net. | new |
| Penalty minutes | The total minutes of penalties called on a team. A minor penalty is two minutes and a major penalty is five. | mixed: the second sentence is built on the glossary entries "minor penalty" (two minutes) and "major penalty" (five minutes); the first is new |
| Giveaways | Times a team lost the puck to the other team through its own mistake, such as a bad pass. | new |
| Takeaways | Times a team won the puck back from the other team by its own effort, such as stealing it off a stick or cutting off a pass. | new |

The power play is shown as goals out of chances ("1/3"), built from ESPN's power-play goals and
power-play opportunities. Fewer is better for penalty minutes and giveaways.

### Player stat labels (the Players panel)

Each team shows its points leader, its goals leader when that is a different player, and the
goalie who played the most. Skaters: G, A, PTS, S, +/-, TOI. Goalie: SV, SA, SV%. ESPN's box score
has no points column, so PTS is worked out as G + A.

| Label | Wording | Source |
|---|---|---|
| G | Goals scored. A goal is made when the puck fully crosses the line into the net. | mixed: second sentence is the glossary entry "goal" without its "Worth one point" (in hockey stats "points" means goals plus assists, so it would confuse); first sentence new |
| A | Assists: credit for helping set up a goal with a pass. Up to two players get one on each goal. | glossary entry "assist", second sentence reworded |
| PTS | Points: goals plus assists. | new |
| S | Shots on goal: shots that reached the net, either stopped by the goalie or scored. | new (built on the glossary entry "shot on goal") |
| +/- | Plus-minus: the team's goals minus the other team's goals while this player was on the ice. Power-play goals are not counted. | new |
| TOI | Time on ice: how long this player was on the ice, in minutes and seconds. | new |
| SV | Saves: times the goalie stopped a shot from going in. | glossary entry "save", reworded into a count |
| SA | Shots against: the shots on goal this goalie faced. | new |
| SV% | Save percentage: saves divided by shots against. .900 means 9 of every 10 shots were stopped. | new (".900" is arithmetic, not a league figure) |

## Baseball (MLB)

Added in phase 2d (2026-11-28). No "he" or "his" (the baseball glossary uses them; those words
were taken out here). Checked on the 2026 World Series: MLB 401908046 Game 5 (Brewers 4 at Rays 1),
401908045 Game 4 (Rays 4 Brewers 3 in 12 innings) and 401908042 Game 1 (a save).

### Team stats (the Numbers panel), in the order they appear

| Stat | Wording | Source |
|---|---|---|
| Hits | A hit is when a batter puts the ball in play and reaches base safely without the help of an error or a fielder's choice. | glossary entry "hit", first sentence |
| Errors | An error is a defensive mistake that lets a batter or runner advance when a normal play would have gotten the out. This counts the errors a team made in the field. | mixed: first sentence is the glossary entry "error"; second sentence is new |
| Left on base | Runners still on base when their team's half-inning ended with the third out. They got on base but did not score. | new (built on the glossary entry "inning": "Each half ends when the batting team makes three outs") |
| Strikeouts | A strikeout is when the batter gets three strikes and is out. This counts how often a team's hitters struck out. | mixed: first sentence is the glossary entry "strikeout"; second sentence is new |
| Walks | A walk is when a batter takes four balls and gets to go to first base for free, no hit required. This counts the walks a team's hitters drew. | mixed: first sentence is the glossary entry "walk"; second sentence is new |
| Home runs | A home run is a hit, usually over the outfield wall, that lets the batter circle all the bases and score, plus anyone already on. | glossary entry "home run", first sentence |
| Hitting with RISP | A runner on second or third is in scoring position, close enough to score on a single. The two numbers are hits and at-bats with a runner there. | mixed: first sentence is the glossary entry "RISP" with its long dash taken out; second sentence is new |

Left on base is ESPN's team figure ("Team LOB", runners stranded when each half-inning ended), not
the players' own left-on-base numbers added up, which ESPN also sends and which is bigger. The
RISP numbers are ESPN's "Team RISP" ("3-8"); ESPN labels that line "Team Runners Left In Scoring
Position", but its numbers are hits and at-bats, and the player breakdown it carries ("Turang
1-1") confirms it. Fewer is better for errors and strikeouts.

### Player stat labels (the Players panel)

Each team shows its top hitter (most hits, then runs batted in, home runs, runs) with H-AB, R,
RBI, HR, BB, K; its starting pitcher with IP, H, R, ER, BB, K and DEC (the decision, only when
ESPN gives one); and a relief pitcher only when that pitcher got the win or the save. The same
letters mean different things for a hitter and a pitcher, so each has its own note.

Hitters:

| Label | Wording | Source |
|---|---|---|
| H-AB | Hits out of at-bats. An at-bat is a batter's official turn, usually ending in a hit or an out; a walk does not count as one. | mixed: second sentence is the glossary entry "at-bat" with "his batting average" and the long dash taken out; first sentence new |
| R | Runs scored: times this player crossed home plate. | new |
| RBI | Runs batted in: credit a batter gets for each runner the batter's play brings home to score. | glossary entry "RBI", first sentence, "his" taken out |
| HR | Home runs: hits, usually over the outfield wall, that let the batter circle all the bases and score, plus anyone already on. | glossary entry "home run", in the plural |
| BB | Walks: times the batter took four balls and went to first base for free. | glossary entry "walk", reworded into a count |
| K | Strikeouts: times the batter got three strikes and was out. | glossary entry "strikeout", reworded into a count |

Pitchers:

| Label | Wording | Source |
|---|---|---|
| IP | Innings pitched. Each out is a third of an inning, so 5.2 means five innings and two outs. | new |
| H | Hits allowed. | new |
| R | Runs allowed, for any reason. | new |
| ER | Earned runs: runs allowed, leaving out runs caused by errors. | mixed: "leaving out runs caused by errors" is from the glossary entry "ERA"; the rest is new |
| BB | Walks allowed: batters sent to first base on four balls. | new (built on the glossary entry "walk") |
| K | Strikeouts: batters this pitcher struck out. | new |
| DEC | Decision: W means credited with the win, L with the loss, and S with the save, which a relief pitcher gets for finishing a win under pressure, usually protecting a small lead late. | mixed: the part after "the save, which" is the glossary entry "save"; the rest is new |

## Soccer

Added in phase 2e (2026-11-28). One set of wording for every soccer league key: MLS, Premier
League, LaLiga, Serie A, Bundesliga and the World Cup (parked until 2030, its key still works).
No "he" or "his". Checked on real matches: Premier League 401879226 (Man Utd 0 Brentford 4),
LaLiga 401882804 (Barcelona 3 Villarreal 2, with an own goal), Serie A 401875008, Bundesliga
401884732, the 2026 World Cup final 760517 (Spain 1 Argentina 0 after extra time), World Cup
760489 (Germany 1 Paraguay 1, Paraguay on penalties after extra time), MLS 760067 (straight to
penalties, no extra time) and MLS 401933723 while it was being played. ESPN sends no win-chance
series for soccer, so there is no Game flow card and no WIN CHANCE tag.

### Team stats (the Numbers panel), in the order they appear

| Stat | Wording | Source |
|---|---|---|
| Possession | Possession is when a team controls the ball and builds an attack. This is each team's share of the time on the ball, so the two numbers add up to about 100. | mixed: first sentence is the glossary entry "possession"; second sentence is new |
| Shots | A shot is an attempt to score by kicking or heading toward goal. This counts every shot, including ones that went wide, went over or were blocked. | mixed: first sentence is the glossary entry "shot"; second sentence is new |
| Shots on target | A shot that would score if a defender or keeper didn't stop it. Wide or over doesn't count, and goals count as shots on target too. | mixed: the glossary entry "shot on target"; "and goals count as shots on target too" is new |
| Corners | A corner kick is a restart from the corner after the defense last touched a ball over their own goal line. This counts the corners each team won. | mixed: first sentence is the glossary entry "corner kick" (with "own" added); second sentence is new |
| Fouls | A foul is illegal contact like tripping, pushing, or holding, giving the other team a restart. This counts the fouls each team committed. | mixed: first sentence is the glossary entry "foul"; second sentence is new |
| Offsides | Offside is a rule stopping attackers from waiting too far ahead before the ball is played to them. This counts how often each team was caught offside. | mixed: first sentence is the glossary entry "offside"; second sentence is new |
| Yellow cards | A yellow card is a formal warning; two in a match means a red. This counts the yellow cards shown to each team's players. | mixed: first sentence is the glossary entry "yellow card"; second sentence is new |
| Red cards | A red card is a sending-off: the player leaves and isn't replaced. This counts the red cards shown to each team's players. | mixed: first sentence is the glossary entry "red card" with its long dash replaced by a colon; second sentence is new |
| Saves | A save is when the goalkeeper stops a shot from becoming a goal. This counts the saves each team's goalkeeper made. | mixed: first sentence is the glossary entry "save"; second sentence is new |

Possession is shown as ESPN gives it ("59.2"), with no percent sign, like the basketball
shooting percentages. Fewer is better for fouls, offsides and cards (the smaller number is the
bold one). The values are ESPN's; in one match checked (Man Utd 0 Brentford 4) ESPN's saves
figure for Brentford (5) is lower than Man Utd's shots on target (8), so the two do not always
match.

### Player stat labels (the Players panel)

ESPN's soccer summary has no player box score, so the Players panel is built from the match
events and the line-ups: each goal scorer with G (goals), MIN (the minute of each goal, as
ESPN writes it: "19', 32'", "90'+1'") and A when the scorer also set one up; each player who
scored an own goal, shown with their own team, with OG and MIN; each player who only set up goals,
with A; then each goalkeeper who played, with SV and GA. Penalty shootout kicks are not goals here.
New role names in all ten languages: "Own goal" and "Goalkeeper" ("Goals" and "Assists" are the
existing ones).

| Label | Wording | Source |
|---|---|---|
| G | Goals: times this player scored. A goal is when the whole ball crosses the line between the posts, under the bar. | mixed: second sentence is the glossary entry "goal" without its "Worth one point"; first sentence new |
| MIN | The minute of the match when each goal went in. 90'+1' means the first minute of stoppage time, the extra minutes added at a half's end for time lost to delays. | mixed: "the extra minutes added at a half's end for time lost to delays" is the glossary entry "stoppage time"; the rest is new |
| A | Assists: credit for the pass that set up a teammate's goal. | new |
| OG | Own goal: the ball went into this player's own team's net, so the goal counted for the other team. | new |
| SV | Saves: times this goalkeeper stopped a shot from becoming a goal. | glossary entry "save", reworded into a count |
| GA | Goals against: goals the other team scored while this goalkeeper was in goal. | new |

### Poster words (not definitions, listed so you see them)

The centre of the poster reads ESPN's running minute while a match is on ("67'", "45'+2'"),
then HT at half-time, FT, AET after extra time, or FT (pens) after a shootout. Any other stop
(for example the break before extra time) shows ESPN's own words, in English, as the other sports
do. FT, HT, AET and FT (pens) are in all ten languages, written the way each language's football
coverage writes them (for example Spanish "Final (penaltis)", German "Ende i.E.", Italian "Finale
(d.c.r.)"). The score table shows the first half, the second half, an ET column only when extra
time was played (its two halves added together, so the columns add up to the score), the total,
and a PEN column after the total when there was a shootout. Records under the team names are
ESPN's league record in wins, draws and losses ("5-5-2"); there are none in MLS playoffs or at the
World Cup.

## Points for Anthony to decide

1. "Yards show who moved the ball. Points show who finished the job." is a view, not a
   definition. Keep or cut.
2. "Holding it longer does not decide a game by itself." is also a view. Keep or cut.
3. Player notes say "his" and "he" (as the brief did). Fine for the NFL and college today; this
   would need changing if a women's football league is ever added.
4. The glossary sentences reused here keep their own tone (for example "usually by interception
   or fumble"). If you want a change, it is best made in the glossary too so the two stay the same.
5. The basketball glossary's "turnover" and "shot clock" entries contain a long dash. The Numbers
   notes use the turnover wording without it; the glossary itself was not changed (not part of
   this pass).
6. Basketball stat names and leader roles are in all ten languages; the definitions above are
   English only, like the football ones, until you approve them.
7. Hockey glossary "shot on goal" says "A shot that would score if the goalie or frame didn't stop
   it". A shot that hits the post or crossbar is not counted as a shot on goal, so the Numbers note
   leaves "frame" out. The glossary itself was not changed (not part of this pass); you may want it
   fixed there too.
8. Baseball glossary entries use "he" and "his" and several long dashes (at-bat, RISP, error and
   others). The notes above take them out; the glossary was not changed.
9. "ER" leaves out runs caused by errors; the official rule also leaves out runs caused by passed
   balls. Kept short on purpose; say if you want passed balls named.
10. Hockey and baseball labels (stat names, roles, R H E, "Top 7th") are in all ten languages. The
    Arabic and Korean R H E columns use the Latin letters R H E (common on Korean broadcasts; for
    Arabic it is a stand-in to check). The definitions are English only, like the others.
11. Soccer records read wins, draws, losses ("5-5-2", ESPN's order, checked against the league
    table). American fans may read three numbers as wins, losses, ties. Keep as ESPN gives it, or
    label it.
12. Soccer goal minutes are shown without marking penalties ("71'", not "71' pen"). ESPN does say
    which goals were penalties; say if you want them marked.
13. The soccer glossary's "red card" and "penalty shootout" entries contain a long dash. The red
    card note uses the wording without it; the glossary itself was not changed.
14. The new soccer labels (nine stat names, two roles, PEN column, FT, HT, AET, FT (pens)) are in
    all ten languages. The short shootout column heads are worth a native check: French TAB,
    German ELF, Italian RIG, Japanese and Korean PK, Chinese 点球, Arabic ترجيح.

## Watch buttons (added 2026-11-29, for Anthony's review)

On a game that has not started, "Watch on CBS" is now a button. A tap opens the app that
channel's games stream in; if the app is not on the phone, it opens the app's page in the App
Store or Google Play. The list lives in `sports-explainer-mobile-v2/lib/watchApps.ts`.

Which channel opens which app (this is the part to check; each line is a claim about where a
channel can be watched):

| Channel names as ESPN writes them | Opens |
| --- | --- |
| ESPN, ESPN2, ESPNU, ESPN+, ESPNEWS, ESPN Deportes, ABC, SEC Network, ACC Network | ESPN |
| CBS, Paramount+, CBS Sports Network | Paramount+ |
| NBC, Peacock, USA Net | Peacock |
| FOX, FS1, FS2, Big Ten Network, FOX Deportes | FOX Sports |
| Prime Video | Prime Video |
| Netflix | Netflix |
| Apple TV, MLS Season Pass | Apple TV |
| TNT, TBS, truTV, HBO Max | HBO Max |
| NFL Network | NFL |
| MLB Network | MLB |
| NBA TV | NBA |
| YouTube | YouTube |
| Disney+ | Disney+ |
| Hulu | Hulu |

Things to know:

1. Most of these apps need a paid plan or a TV provider sign-in to play the game. The button
   only opens the app; it promises nothing about access.
2. Every other channel (regional sports channels, Universo, Telemundo, The CW, NHL Network) has
   no button. It shows as a plain line in the same style as the date and the stadium.
3. The App Store and Google Play listings were each checked on 2026-11-29 (name and publisher).
4. Not checked: whether a tap opens an app that IS installed without passing through the store
   page. That depends on each app's own link name, taken from public write-ups, and could not be
   tried on a simulator. If a link name is wrong, the store page opens and its button reads
   "Open", so it costs one extra tap. Seen working on Android: Apple TV not installed opens its
   Google Play page.
5. A game on two apps ("FOX, NFL Network") shows two buttons.
6. TV services (added the same day, after Anthony said he watches everything on YouTube TV). A
   person can pick how they watch live TV once: each channel's own app (the default), YouTube TV,
   Hulu + Live TV, Fubo, Sling TV or DIRECTV. It is asked from the pre-game card ("Watch with
   YouTube TV or another TV service?") and can be changed in Settings, "TV service". Games on
   ordinary TV channels then open that service; games that exist only on a streaming app (Prime
   Video, Netflix, Apple TV, ESPN+, Peacock, Paramount+) still open their own app. The button
   names the app it will open ("Watch on CBS", then "YouTube TV").
7. The app does NOT claim that a service carries a given channel. Those line-ups change with
   contracts (YouTube TV has lost and regained channels before), so every ordinary TV channel is
   sent to the chosen service and the person finds out there.
8. Channels treated as ordinary TV: ESPN, ESPN2, ESPNU, ESPNEWS, ESPN Deportes, ABC, SEC Network,
   ACC Network, CBS, CBS Sports Network, NBC, USA Net, FOX, FS1, FS2, Big Ten Network, FOX
   Deportes, TNT, TBS, truTV, NFL Network, MLB Network, NBA TV, The CW, Telemundo, Universo, NHL
   Network, Golf Channel, Tennis Channel.
9. Opening the app directly on iPhone: for YouTube TV, Fubo, Paramount+, Peacock, FOX Sports,
   Prime Video, Netflix, HBO Max, YouTube and Disney+ the button uses a web address that each
   service's own site declares its iPhone app answers (read from the sites on 2026-11-29). With
   the app installed, the app opens. Without it, that service's web page opens in Safari, not the
   App Store. The other apps (ESPN, Apple TV, NFL, MLB, NBA, Hulu, Sling, DIRECTV) use the app's
   link name and fall back to the App Store page. Android always uses the link name, then Google
   Play.
10. Regional sports networks (added after Anthony named Marquee, and the Yankees' and Dodgers'
    own networks). Each opens its own app, never the chosen TV service, because which regional
    channels a service carries differs by service and by city. These apps only play the games
    inside the team's home area.

    | Channel as ESPN writes it | Team examples | Opens |
    | --- | --- | --- |
    | Marquee Sports Net | Cubs | Marquee Sports Network |
    | SportsNet LA, Spectrum Sports Net | Dodgers, Lakers | Spectrum SportsNet |
    | YES, MSG, MSGSN, MSG2, MSGB, "DAZN (YES)", "DAZN MIN" and other "DAZN ..." names | Yankees, Nets, Knicks, Rangers | DAZN |
    | MLB.TV and any team name ending in .TV (Padres.TV, DBACKS.TV, Tigers.TV ...) | many | MLB |
    | NESN | Red Sox, Bruins | NESN 360 |
    | MASN | Orioles | MASN |
    | CHSN | White Sox, Bulls, Blackhawks | CHSN |
    | MNMT, MNMT2 | Wizards, Capitals | Monumental+ |
    | Altitude Sports | Nuggets, Avalanche | Altitude+ |

    To check: (a) YES and MSG. Reports from July and November 2026 say their streaming moved from
    the Gotham Sports app to DAZN for the 2026-27 seasons, and ESPN's own data now writes
    "DAZN (YES)". Whether Yankees baseball in 2027 is on DAZN too was not confirmed. (b) The team
    .TV services are read as "inside the MLB app" from their names; true for the ones I know
    (Padres, Diamondbacks, Rockies, Guardians, Twins), assumed for the newer ones.
    Not given a button, shown as plain text: SNY (no app found), NBC Sports regional channels,
    Space City Home Network, BravesVision, Rangers Sports Network, team services such as Jazz+,
    ClipperVision, BlazerVision, MavsTV, and local stations.
11. Disney+ (ESPN) is a sixth choice under "How do you watch live TV?". With it, ESPN's channels
    (ESPN, ESPN2, ESPNU, ESPN+, ABC, SEC Network, ACC Network) open Disney+; everything else opens
    its own app. This assumes the person's Disney+ plan includes ESPN. Disney's live TV service is
    Hulu + Live TV, which was already on the list.

