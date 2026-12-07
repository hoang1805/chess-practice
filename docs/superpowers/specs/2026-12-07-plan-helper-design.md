# "What should I do?" helper and off-book notice — design

## Intent

Huy is a beginner. He learns the opening courses, but in real games the bot soon plays a
different move, and then he sits at the board without knowing what to aim for. The app
already says *which* move is best (Hint button) and grades the move he just played, but
never says *what to aim for* in the current position. This feature teaches the
questions a stronger player asks every move, applied to the position on the board.

## Goals

- **A. "Nên làm gì?" button** in practice mode. It reads the current position and answers,
  in priority order, in at most about 5 short Vietnamese lines:
  1. **Danger**: player is in check; own pieces hanging (same rule as `explainMove`'s
     `hangingPiece`); engine sees a forced mate against the player.
  2. **Opportunity**: an opponent piece hanging; engine sees a forced mate for the player.
  3. **General plan**, only when nothing above fired, chosen by game phase:
     - opening: minor pieces still on their start squares (name them), king not castled
       while castling is still legal, center pawns not yet placed;
     - middlegame: king not castled; rooks not connected or not on an open/half-open
       file when one exists; the player's worst piece (non-pawn, non-king piece with
       the fewest legal moves, mentioned only if it has 2 or fewer);
     - endgame: activate the king; push a passed pawn if the player has one.
  4. **Concrete plan from the engine**: the player's own next 2–3 moves from the engine's
     best line (PV plies 0, 2, 4), each with its purpose in a few words, using the same
     checkable facts as `describeMove` (develops a piece, castles, fights for the center,
     captures X, attacks X, checks). Example: `Kế hoạch: Nc3 (ra Mã) → O-O (nhập thành)`.
- **B. Opening status in the coach panel** (practice mode):
  - the current opening name: the last named position the game has passed through
    (`src/data/openings.ts`, matched on piece placement, so transpositions count);
  - an off-course notice: when the game followed an opening course (`OPENING_COURSES`)
    for at least 2 plies and then left it, say who left and what the course teaches:
    "Đối thủ đi Nf6 thay vì Bc5 như trong bài Khai cuộc Ý. Bấm «Nên làm gì?» để xem nên
    làm gì tiếp." / "Bạn đi … , bài dạy … ." The longest-matching course wins.

## Non-goals

- No help in rated games; elo must reflect unaided play.
- No learning path / "what to study next" screen (Huy picked in-game help).
- No deep strategic plans (pawn-structure plans, minority attack, …).
- No AI text generation; everything comes from chess.js facts and the engine.

## Anti-goals (a failure even if it works)

- A claim the position does not support (e.g. "your Bishop is hanging" when it is not).
  Every sentence must be checkable by chess.js or come straight from the engine line.
- A wall of text. If more than ~5 lines would show, keep the highest-priority ones.
- Waiting noticeably longer than the Hint button does.

## Constraints

- Offline PWA, Vietnamese UI, exact numbers (no "~", no "xấp xỉ").
- Reuse the coach's existing eval queue (`useCoach` → `createEvalQueue`, depth 18,
  MultiPV 2); the position is usually prefetched already, as for Hint.
- Content rules as in the lessons: no "thắng / được tốt / được quân".

## Approaches considered

- **A + B (picked)**: rule-based checklist plus the engine's line explained by purpose,
  plus opening status. Teaches the thinking process and still gives concrete moves.
- **C. Engine line only, each move explained**: exact, but it is still memorising moves;
  in the next game the position differs and Huy is stuck again. Rejected.
- Learning-path screen: answers "what to study", not "what to do in this game". Not
  what Huy asked for.

## Decided

- Practice mode only, inside `CoachPanel`; "Nên làm gì?" sits next to "Gợi ý".
- The answer is tied to the position it was asked for (like the hint) and disappears
  when the position changes.
- Logic lives in pure functions (FEN + engine eval in → lines out) so it is unit-tested
  without the UI.

## Left to the builder (my calls, marked)

- Phase test (my call): endgame = no queens on the board and each side has at most two
  pieces besides king and pawns; opening = fewer than 12 full moves played and the
  player still has a minor piece on its start square or has not castled; otherwise
  middlegame.
- Passed pawn (my call): no enemy pawn ahead on the same or adjacent files.
- File/function names, layout details within the coach panel.
