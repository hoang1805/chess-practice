# "Nên làm gì?" helper Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** In practice mode, a "Nên làm gì?" button explains what to aim for in the current position, and the coach panel shows the opening name plus a notice when the game leaves a learned opening course.

**Architecture:** Two pure functions in `src/lib/explain/` (FEN/eval in → Vietnamese lines out), unit-tested with hand-made positions and fake engine evals. `useCoach` exposes `plan()` backed by its existing eval queue; `CoachPanel` renders both.

**Tech Stack:** chess.js 1.2, React/MUI 6, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-07-plan-helper-design.md`

## Global Constraints

- Practice mode only; nothing new appears in rated games.
- Vietnamese copy; exact numbers, no "~" / "xấp xỉ"; no "thắng / được tốt / được quân".
- Every sentence checkable by chess.js or taken directly from the engine line.
- At most 5 lines from `planAdvice`.
- Engine work reuses `useCoach`'s queue (depth 18, MultiPV 2); no new worker.

## Review Focus

- Positions where the player is in check: danger line first, no "develop your Knight" advice. (Task 1 test `in check`.)
- Engine eval missing or with an empty PV (engine failure): advice still returns the chess.js lines, no crash. (Task 1 test `no engine line`.)
- A piece that is attacked but adequately defended must not be called hanging. (Task 1 test `defended piece`.)
- Game that transposes into a named opening by another move order: name still shown. (Task 2 test `transposition`.)
- Player starts as Black: off-course notice names the right side. (Task 2 test `black player`.)

---

### Task 1: `planAdvice`

**Files:**
- Modify: `src/lib/explain/explainMove.ts` — export the existing `hangingPiece` and `VALUE`.
- Create: `src/lib/explain/planAdvice.ts`
- Test: `src/lib/explain/planAdvice.test.ts`

**Interfaces:**
- Consumes: `hangingPiece(g: Chess, color: Color)`, `PIECE_VI`, `PositionEval`.
- Produces: `planAdvice(fen: string, evalPos?: PositionEval): string[]` — advice for the side to move, max 5 lines, in order: danger, opportunity, general plan (only if no danger/opportunity line), engine plan.

Copy (exact strings the tests assert):
- check: `"Bạn đang bị chiếu: phải xử lý ngay."`
- own hanging: `` `${PIECE_VI[t]} ở ${sq} đang bị treo, hãy bảo vệ hoặc di chuyển nó.` ``
- mate against: `` `Cẩn thận: đối thủ có thể chiếu hết sau ${n} nước.` `` (best line mate < 0 for mover)
- mate for: `` `Bạn có đường chiếu hết sau ${n} nước, hãy tìm nó!` ``
- enemy hanging: `` `${PIECE_VI[t]} của đối thủ ở ${sq} đang bị treo.` ``
- undeveloped (opening): `` `Ra quân: ${list} vẫn chưa phát triển.` `` with list like `"Mã b1, Tượng c1"`
- castle: `"Nhập thành sớm để Vua an toàn."` (only when castling rights remain and king on start square)
- center (opening): `"Đưa Tốt vào trung tâm (e4/d4)."` / `(e5/d5)` for Black, only when the player has no pawn on d/e 4-5 (White) or d/e 4-5 (Black)
- rook file (middlegame): `` `Đưa Xe lên cột mở ${file}.` `` when a file with no pawns exists and no own rook is on an open file
- worst piece (middlegame): `` `${PIECE_VI[t]} ở ${sq} đang bị kẹt (chỉ còn ${k} nước đi), tìm chỗ tốt hơn cho nó.` `` for k ≤ 2
- endgame: `"Tàn cuộc: đưa Vua lên giữa bàn để tham chiến."` and `` `Đẩy Tốt thông ở ${sq}.` ``
- engine plan: `` `Kế hoạch: ${parts.join(" → ")}` `` with part `` `${san} (${purpose})` `` or `san` alone; purposes: `nhập thành`, `ra ${PIECE_VI}`, `ăn ${PIECE_VI}`, `chiếu`, `tranh trung tâm`, `tấn công ${PIECE_VI} ở ${sq}`; player moves are PV plies 0, 2, 4, played on a board so SANs are legal; stop at the first illegal move.

Phases (spec): endgame = no queens and each side ≤ 2 pieces besides king/pawns; opening = fullmove < 12 and (player has a minor on its start square or hasn't castled); else middlegame.

- [ ] **Step 1: Write failing tests** in `planAdvice.test.ts`:
  - `start position`: `planAdvice(START)` contains the undeveloped line listing `Mã b1, Mã g1, Tượng c1, Tượng f1` and the center line, and no danger line.
  - `in check`: position after `e4 d5 exd5 Qxd5 Nc3 Qe5+` (built with chess.js) → first line is the check line; no `Ra quân` line.
  - `own hanging`: `rnbqkbnr/1ppp1ppp/p7/1B2p3/4P3/8/PPPP1PPP/RNBQK1NR w KQkq - 0 3` (1.e4 e5 2.Bb5 a6) → contains `Tượng ở b5 đang bị treo, hãy bảo vệ hoặc di chuyển nó.`
  - `defended piece`: Italian `r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3` → no `đang bị treo` line.
  - `no engine line`: `planAdvice(START, { lines: [] })` returns the same as `planAdvice(START)`.
  - `engine plan`: Italian after 3.Bc4 with fake eval `{ bestMove: "g8f6", lines: [{ pv: ["g8f6","d2d3","f8c5","c2c3","e8g8"], cp: 20, depth: 18, multiPv: 1 }] }` → last line `Kế hoạch: Nf6 (ra Mã) → Bc5 (ra Tượng) → O-O (nhập thành)`.
  - `mate for`: START with fake eval `mate: 2` (eval scores are White-relative, as in explainMove) → contains `chiếu hết sau 2 nước, hãy tìm nó!`.
  - `endgame`: `8/5k2/8/3P4/8/8/5K2/8 w - - 0 50` → contains the king line and `Đẩy Tốt thông ở d5.`
  - `max 5 lines` for every test above, and no line matches `/thắng|được tốt|được quân|~|xấp xỉ/i`.
- [ ] **Step 2: Run** `npx vitest run src/lib/explain/planAdvice.test.ts` — Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `planAdvice` (export `hangingPiece`, `VALUE` from explainMove.ts).
- [ ] **Step 4: Run** the same — Expected: PASS; then `npx vitest run src/lib/explain` PASS.
- [ ] **Step 5: Commit** `feat(coach): planAdvice — nên làm gì trong thế cờ hiện tại`.

### Task 2: `openingStatus`

**Files:**
- Create: `src/lib/explain/openingStatus.ts`
- Test: `src/lib/explain/openingStatus.test.ts`

**Interfaces:**
- Consumes: `openings` (`src/data/openings.ts`, matched on FEN piece placement), `OPENING_COURSES`.
- Produces: `openingStatus(sans: string[], playerColor: "w" | "b"): { name?: string; offCourse?: string }`.
  - `name`: name of the last position in the game (by ply) whose placement is in `openings`.
  - `offCourse`: none if some course still contains the whole game as a prefix (the game is on course). Otherwise the course with the longest prefix match k ≥ 2 where `sans.length > k` and `sans[k] !== course.moves[k].san` and `k < course.moves.length`. Text: opponent deviated → `` `Đối thủ đi ${sans[k]} thay vì ${expected} như trong bài ${course.name}. Bấm «Nên làm gì?» để xem nên làm gì tiếp.` ``; player deviated → `` `Bạn đi ${sans[k]}, còn bài ${course.name} dạy ${expected}.` `` Who moved ply k: White if k even.

- [ ] **Step 1: Write failing tests**:
  - `italian name`: `["e4","e5","Nf3","Nc6","Bc4"]` → `name` contains `"Italian Game"`, no `offCourse`.
  - `opponent deviates`: `["e4","e5","Nf3","Nc6","Bc4","Be7"]`, `"w"` → `offCourse` is `"Đối thủ đi Be7 thay vì Bc5 như trong bài Khai cuộc Ý (Giuoco Piano). Bấm «Nên làm gì?» để xem nên làm gì tiếp."`
  - `still on a course`: `["e4","e5","Nf3","Nc6","Bc4","Nf6"]` (Two Knights course) → no `offCourse`.
  - `player deviates`: `["e4","e5","Nf3","Nc6","Bc4","Bc5","d3"]`, `"w"` → `"Bạn đi d3, còn bài Khai cuộc Ý (Giuoco Piano) dạy c3."`
  - `black player`: `["e4","c5","Nf3","Nc6"]`, `"b"` → `"Bạn đi Nc6, còn bài Phòng thủ Sicilian (biến Najdorf) dạy d6."`
  - `transposition`: `["Nf3","Nc6","e4","e5"]` → `name` is the same as for `["e4","e5","Nf3","Nc6"]`.
  - `too short`: `["d4","e5"]` → no `offCourse`.
- [ ] **Step 2: Run** `npx vitest run src/lib/explain/openingStatus.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implement.** Ties on k: prefer a course with `side === playerColor`, then `OPENING_COURSES` order.
- [ ] **Step 4: Run** — Expected: PASS.
- [ ] **Step 5: Commit** `feat(coach): openingStatus — tên khai cuộc và báo ra khỏi bài`.

### Task 3: Wire into the coach panel

**Files:**
- Modify: `src/hooks/useCoach.ts` — add `plan(): Promise<string[]>`: same queue request as `hint` for the current fen, then `planAdvice(fen, eval)`; on queue failure return `planAdvice(fen)`.
- Modify: `src/sections/play/coachPanel.tsx` — opening line above the feedback bubble (`📖`-free: plain `Typography variant="caption"` with `Khai cuộc: ${name}`), `offCourse` as an `Alert severity="info"`; buttons row: "Gợi ý" and "Nên làm gì?" (outlined) side by side; plan lines shown in a `Paper` under the buttons, tied to the fen they were asked for (hidden once the fen changes), spinner while waiting; "Nên làm gì?" disabled when it is not the player's turn.

- [ ] **Step 1:** Implement both edits.
- [ ] **Step 2:** `npm run lint && npm test` — Expected: clean, all pass.
- [ ] **Step 3:** `npm run build`, serve `out/` under `/chess-practice`, Playwright (414×896): start a practice game as White vs the lowest bot, play `e4`, wait for reply, click "Nên làm gì?" → panel shows a `Kế hoạch:` line within 20 s; opening caption shows a name. Screenshot and look at it.
- [ ] **Step 4: Commit** `feat(play): nút Nên làm gì? và trạng thái khai cuộc trong chế độ luyện tập`; push branch, open PR to `main` via `gh api`.
