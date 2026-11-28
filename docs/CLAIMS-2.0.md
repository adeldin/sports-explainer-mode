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
(`sports-explainer-mobile-v2/lib/glossary/football.ts`, and for basketball, hockey and baseball
`basketball.ts`, `hockey.ts` and `baseball.ts` in the same folder), sometimes trimmed to its first
sentence.
Where it says **new**, the sentence is written for 2.0. Where it says **mixed**, part of it comes
from the glossary and part is new; the parts are marked.

Language: these definitions are English only for now, the one exception to "every visible string
in every language". They will be translated once the wording is approved. The stat names, buttons
and labels around them are already in all ten languages in `lib/strings.ts`.

Sports: football (NFL and college), since phase 2c basketball (NBA, WNBA and men's college), and
since phase 2d hockey (NHL) and baseball (MLB).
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
