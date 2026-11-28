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
(`sports-explainer-mobile-v2/lib/glossary/football.ts`, and for basketball
`sports-explainer-mobile-v2/lib/glossary/basketball.ts`), sometimes trimmed to its first sentence.
Where it says **new**, the sentence is written for 2.0. Where it says **mixed**, part of it comes
from the glossary and part is new; the parts are marked.

Language: these definitions are English only for now, the one exception to "every visible string
in every language". They will be translated once the wording is approved. The stat names, buttons
and labels around them are already in all ten languages in `lib/strings.ts`.

Sports: football (NFL and college) and, since phase 2c, basketball (NBA, WNBA and men's college).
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
