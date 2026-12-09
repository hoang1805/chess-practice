# Opening variations, "Mindset đánh tiếp", London and 8 more openings — design (approved)

**Why:** real opponents leave the course's single line, and after the last book move Huy
does not know how to continue. He picked option C: practise a random variation *and*
choose one; after finishing a line, show how to think from there.

**Data:** a course keeps its main line (`moves`) and gains
- `plan: string[]` — 3–4 short "Mindset đánh tiếp" ideas for the main line;
- `variations?: { name, branchAt, moves, plan }[]` — a variation shares the main line's
  first `branchAt` plies, then continues with its own `moves`. It always branches on the
  **opponent's** move (so the player's system never contradicts itself) and its first
  move differs from the main line's move there. `branchAt` < main line length.

**Trainer:** chips "Ngẫu nhiên" (default) + one chip per line ("Chính", variation names).
Random: at each opponent turn, pick uniformly among lines consistent with the moves so
far. When the line ends: name of the line met, its "Mindset đánh tiếp" bullets,
buttons **Đánh tiếp với bot** (opens /play's practice dialog with the line preloaded as
the starting position and the course's side) and **Luyện lại**.

**Content:** new courses London System (W), Four Knights (W), Smith-Morra (W), Réti (W),
Philidor (B), Alekhine (B), Accelerated Dragon (B), Queen's Indian (B), Black vs London (B).
`plan` for all courses. Variations first for Italian, Ruy Lopez, QGD, Najdorf, French,
Caro-Kann, London.

**Checks (tests):** every line (main + variations) legal, ends on a named book position,
8–18 plies, principle-level wording; variations branch on the opponent's move with a
different move; plans present (3–4 items, no "thắng / được tốt / được quân"); Stockfish
(depth 12) finds no move of the player's side losing ≥ 10 % win chance.

## Plan
1. `src/lib/openingLines.ts`: `courseLines(course): Line[]` (full lines from move 1) and
   `candidates(lines, played: string[]): Line[]` (lines consistent with the played SANs
   that still have a next move or end exactly there). Unit tests.
2. Content tests over every line (rules above), incl. Stockfish check.
3. Trainer UI (chips, random, end panel) + `/play` hand-off via a `pendingStartAtom`
   that the settings dialog consumes (mode practice, side, PGN as starting position).
4. Content: plans for all, variations for the 7 courses, 9 new courses.
