# Tricky (!?) move classification

chess.com added it on 15 Dec 2026: a Good move or an Inaccuracy that puts the opponent in a hard spot.
Published conditions: a sacrifice or tactical threat (fork, mate threat) most players at that rating
wouldn't play; the best move is not the same kind of threat; no retreats or simple recaptures.

`markTricky` runs after the normal grading, on Good/Inaccuracy moves only:
- threats come from chess.js facts (`threatKinds`);
- "most players wouldn't play it" = Maia, asked at the mover's rating, gives the move under 50 %;
- without Maia the normal grade stays.

Our additions, not from chess.com: never when the mover is nearly lost (win chance < 10 %); a sacrifice
counts only if the opponent's second-best reply costs them ≥ 10 % (else it is just lost material).

Measured on 102 Maia games: 18 Tricky moves.
