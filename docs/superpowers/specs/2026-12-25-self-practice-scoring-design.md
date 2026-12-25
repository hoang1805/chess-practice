# Self practice, Benko, and scoring like chess.com

**Self practice (`/practice`)**: the user moves both sides; every move is reviewed, the best next
move is always shown (arrow + text + evaluation bar, live while the engine deepens). Flip, take
back (also after mate), new game at any time. No bot, clock or rating. Reuses `Board`,
`useCoach(game, "both")` and `CoachStrip`.

**Elo**: Glicko-1 on the chess.com scale instead of Elo K=40/20 on the Lichess scale. chess.com
states it uses Glicko with a rating deviation, new players swing a lot, inactivity raises RD. RD
starts at 350; floor 52.7 so an equal opponent is worth ±8; RD² grows 0.04/min idle (forum, 2009).
Old profiles keep the ratings they showed; RD comes from replaying their games.

**Per-game rating**: no published formula. Fitted on 410 Maia self-play games at 200–2000 so a
typical game averages out at the real rating; follows forum measurements for how the players'
ratings weigh in (own : opponent about 1 : 3, half of the shift passes through).

| level | old estimate | new estimate |
|---|---|---|
| 200 | 405 | 232 |
| 400 | 620 | 478 |
| 1000 | 1228 | 1038 |
| 2000 | 1987 | 1969 |

**Accuracy**: CAPS2 is secret. Ours puts 95 % of those games between 50 and 95, the range
chess.com describes, so it is unchanged.
