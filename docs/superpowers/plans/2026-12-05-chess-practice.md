# Chess Practice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Vietnamese, offline-capable chess-training PWA, built on Chesskit. It adds human-like Maia3 bots at fixed chess.com-scale ratings, a clocked rated mode, a coached practice mode, Vietnamese move explanations, lessons, and a personal rating screen.

**Architecture:** Chesskit (Next.js 16 static export, React 19, MUI 6, jotai, chess.js, Stockfish WASM in web workers) is imported as the base and trimmed. New code lives in focused modules under `src/lib/` (pure logic, unit-tested) and `src/sections/`/`src/pages/` (UI), following Chesskit's layout. Maia3 (`maia3-js` + `onnxruntime-web`) runs in its own web worker. All assets are served from GitHub Pages under `/chess-practice` and precached by a service worker.

**Tech Stack:** Next.js 16 (`output: "export"`), TypeScript, MUI 6, jotai, chess.js 1.2, Stockfish 18 lite single-thread WASM, maia3-js 0.2 + onnxruntime-web, vitest (new), `stockfish` npm package (new, dev-only, for content tests in Node), GitHub Actions + Pages.

**Spec:** `docs/superpowers/specs/2026-12-05-chess-practice-design.md`

## Global Constraints

- Licence: keep Chesskit's `LICENCE` (AGPL-3.0) at the repo root. Credit Chesskit (commit `9622d502ab9fc84fc1486e22310a7df229a37e93`) in the README.
- No server, no external API at runtime. Remove Sentry, Firebase, AWS CDK, `docker/`, and the Lichess cloud-eval call in `UciEngine.evaluatePositionWithUpdate`. The chess.com/lichess game-import UI may stay; it is the only feature that uses the network.
- Engines: only `public/engines/stockfish-18/stockfish-18-lite-single.{js,wasm}`. No multi-threaded builds, because GitHub Pages cannot send COOP/COEP headers.
- Deployed at `https://hoang1805.github.io/chess-practice/`: `basePath: "/chess-practice"`.
- Target device: iPhone XS Max (A12, iOS ≤ 18, Safari). Feedback after each move in practice mode should take no more than about 2 s on that device.
- All user-facing text is Vietnamese. Every rating shown uses the chess.com scale with a "~" prefix. Internal ratings use the Lichess scale.
- Rating conversion uses the lucb3 polynomials (exact coefficients in Task 2). Below Lichess 800, show "dưới ~400".
- Bot ladder (label → engine, internal value): ~200 → Maia 550; ~400 → Maia 800; ~600 → 979; ~800 → 1165; ~1000 → 1352; ~1200 → 1518; ~1400 → 1659; ~1600 → 1793; ~1800 → 1938; ~2000 → 2100; ~2200 → Stockfish UCI_Elo 2200 ("elo xấp xỉ"); ~2500 → Stockfish UCI_Elo 2500 ("elo xấp xỉ").
- Personal rating starts at Lichess 800 (~400). Standard Elo update, K = 40 for the first 10 rated games, then K = 20.
- Rated games have a clock: default 10+0. Choices are 3/5/10/15/30 min, with increment 0/2/5/10 s. Losing on time is a loss. The bot's think time counts on its clock, plus a 0.5–2 s random delay. The clock pauses while the app is hidden. Practice games and lessons have no clock.
- An unfinished rated game is saved after every move and resumes when the app is reopened. It counts as a loss only on timeout or resign.
- Explanations state only what engine output or chess.js confirms. When unsure, show only the classification and the better move.

## Review Focus

1. Maia or Stockfish returns a promotion move (`e7e8q`) or no move in a finished position → the move is applied correctly and the game ends cleanly. Test is in Task 3.
2. The app is backgrounded mid-game (`visibilitychange` to hidden), or reloaded → the clock does not run while hidden, and the remaining time is restored exactly. Test is in Task 5.
3. The position eval has only one line (forced move), or mate scores on both sides (`mate` set, `cp` undefined) → the explanation does not crash and does not claim material. Test is in Task 6.
4. Rating at the edges (Lichess < 800, > 2800, or the result of many losses) → the display is clamped ("dưới ~400"), and the rating never becomes NaN. Test is in Task 2.
5. The app is opened offline before the first full precache finished, or the cache was evicted → it shows "Cần kết nối mạng để tải dữ liệu lần đầu" rather than a hung engine spinner. Test is in Task 11.

---

### Task 1: Import Chesskit, trim, deploy pipeline

**Files:**
- Create: everything from `/home/claude/upstream/chesskit` except `.git`, `cdk/`, `cdk.json`, `docker/`, `sentry.client.config.ts`, `public/engines/*` other than `stockfish-18/stockfish-18-lite-single.*`.
- Delete afterwards: `src/lib/sentry.ts`, `src/lib/firebase.ts`, `src/lib/engine/stockfish{11,16,16_1,17,17_1}.ts`.
- Modify: `next.config.ts` (drop `withSentryConfig`, add `basePath: "/chess-practice"`), `package.json` (name `chess-practice`; remove `@sentry/nextjs`, `firebase`, `aws-cdk`, `aws-cdk-lib`, `constructs`; scripts `deploy` removed; add `"test": "vitest run"`; devDeps `vitest`), `src/types/enums.ts` (EngineName = `Stockfish18Lite` only), `src/constants.ts` (ENGINE_LABELS for that one), `src/hooks/useEngine.ts`, `src/lib/engine/shared.ts`, `src/lib/engine/uciEngine.ts` (remove `getLichessEval` use), every caller of `logAnalyticsEvent` and the Sentry helpers.
- Create: `.github/workflows/deploy.yml`, `vitest.config.ts` (with the `@` → `src` alias), `README.md`.

**Interfaces:**
- Produces: `npm run build` → `out/` static site. `npm test` → vitest. `UciEngine` and `Stockfish18.create(true)` unchanged.

- [ ] **Step 1:** Copy the files listed above into the repo root (branch `feat/chess-app`) and delete the listed files.
- [ ] **Step 2:** Run `npm ci && npm run lint`. Expected: tsc and eslint report errors only at the removed imports. Fix each one by deleting the call (analytics and Sentry) or narrowing to `Stockfish18Lite`.
- [ ] **Step 3:** Run `npm run lint && npm run build`. Expected: exit 0, and `out/engines/stockfish-18/stockfish-18-lite-single.wasm` exists. `grep -rli "sentry\|firebase" out/ | wc -l` prints `0`.
- [ ] **Step 4:** Write `deploy.yml`. It triggers on push to `main` and `feat/chess-app`, plus `workflow_dispatch`. It runs Node 22, `npm ci`, `npm test`, `npm run build`, then `touch out/.nojekyll`, then `actions/upload-pages-artifact` (path `out`) and `actions/deploy-pages`. Permissions: `pages: write`, `id-token: write`.
- [ ] **Step 5:** Write the README in Vietnamese: what the app is; install on iPhone (Safari → Chia sẻ → Thêm vào MH chính) and Android (Chrome → Cài đặt ứng dụng); credit and AGPL notice.
- [ ] **Step 6:** Commit (`chore: import Chesskit base and trim`). Push the branch. Enable Pages with `gh api -X POST repos/hoang1805/chess-practice/pages -f build_type=workflow`, then confirm the workflow run succeeds. Opening `https://hoang1805.github.io/chess-practice/` should show the Chesskit analysis page.

### Task 2: Rating conversion, Elo update, bot ladder

**Files:**
- Create: `src/lib/rating.ts`, `src/data/bots.ts`, `src/lib/rating.test.ts`

**Interfaces:**
- Produces:
  - `lichessToChesscom(x: number): number`
  - `chesscomToLichess(x: number): number`
  - `formatRating(lichess: number): string`. Returns `"dưới ~400"` if `lichess < 800`, otherwise `"~" + round-to-nearest-10(lichessToChesscom(lichess))`. Input above 2800 is clamped to 2800 before conversion.
  - `updateRating(rating: number, opponent: number, score: 0 | 0.5 | 1, ratedGamesPlayed: number): number`. Uses K = 40 if `ratedGamesPlayed < 10`, else 20.
  - `type Bot = { id: string; name: string; label: string; engine: "maia" | "stockfish"; elo: number; approx: boolean }` (`elo` is the Maia selfElo or the Stockfish UCI_Elo; it is also the opponent rating for `updateRating`).
  - `BOTS: Bot[]` in ladder order.
  - `recommendBot(rating: number): Bot`, which returns the bot whose `elo` is closest to `rating`, preferring the higher one on ties.

- [ ] **Step 1:** Write the tests:
```ts
expect(lichessToChesscom(1000)).toBeCloseTo(618, -1);
expect(lichessToChesscom(1600)).toBeCloseTo(1323, -1);
expect(lichessToChesscom(2000)).toBeCloseTo(1875, -1);
expect(chesscomToLichess(1000)).toBeCloseTo(1352, -1);
expect(formatRating(700)).toBe("dưới ~400");
expect(formatRating(1600)).toBe("~1320");
expect(Number.isFinite(lichessToChesscom(5000))).toBe(true); // via formatRating clamp
expect(formatRating(9999)).toBe(formatRating(2800));
expect(updateRating(800, 800, 1, 0)).toBe(820);
expect(updateRating(800, 800, 1, 10)).toBe(810);
expect(BOTS.map(b => b.label)).toEqual(["~200","~400","~600","~800","~1000","~1200","~1400","~1600","~1800","~2000","~2200","~2500"]);
expect(BOTS.filter(b => b.approx).map(b => b.engine)).toEqual(["stockfish","stockfish"]);
expect(recommendBot(1170).label).toBe("~800");
// repeated losses never produce NaN or negative
let r = 800; for (let i = 0; i < 200; i++) r = updateRating(r, 550, 0, i); expect(r).toBeGreaterThan(0);
```
- [ ] **Step 2:** Run `npx vitest run src/lib/rating.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement. Coefficients, verbatim from the lucb3 post:
```ts
// Lichess → chess.com (rapid). Source: lichess.org/@/lucb3/blog/…/Ww3v70WB
[-1.5643446939104476e-19, 1.9181728962123964e-15, -9.604852714700698e-12, 2.5310705975897389e-8, -3.7767766830985903e-5, 3.2037977111173628e-2, -1.3370078341728121e1, 2.2500120508668001e3] // x^7 … x^0
// chess.com → Lichess
[2.188199697721715e-19, -2.1952738887873693e-15, 8.877826440835283e-12, -1.8514468258153255e-8, 2.12073811916615e-5, -1.3266256211169091e-2, 5.1118584788758685, -8.7762701063215870e1]
```
  Bot names are short Vietnamese nicknames of your choice. `updateRating` rounds to an integer and floors the result at 100.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit (`feat: rating conversion and bot ladder`).

### Task 3: Maia bot engine and unified bot-move API

**Files:**
- Create: `src/lib/maia/maia.worker.ts`, `src/lib/maia/maiaClient.ts`, `src/lib/bot.ts`, `src/lib/bot.test.ts`, `scripts/copy-assets.mjs`
- Modify: `package.json` (deps `maia3-js`, `onnxruntime-web`; script `"prebuild": "node scripts/copy-assets.mjs"`, and run the same before `dev`)

**Interfaces:**
- Consumes: `Bot` from Task 2. `UciEngine.getEngineNextMove(fen, elo)`.
- Produces:
  - `MaiaClient.create(): Promise<MaiaClient>`. Loads `${basePath}/models/maia3_5m.onnx`, with ORT wasm from `${basePath}/ort/`, and `numThreads = 1`.
  - `maiaClient.predict(fen: string, selfElo: number): Promise<{ uci: string; probability: number }[]>`. Returns the full legal-move policy, sorted descending.
  - `sampleMove(policy: {uci: string; probability: number}[], temperature: number, rand?: () => number): string`. With `temperature === 0` it returns argmax. Otherwise it samples from p^(1/T), renormalized. Default T = 1.
  - `getBotMove(bot: Bot, fen: string, deps: { maia: MaiaClient; stockfish: UciEngine }): Promise<string | undefined>`. Returns a UCI move, or `undefined` if the game is over.
  - `applyUciMove(game: Chess, uci: string): Move`. Handles the promotion suffix.

- [ ] **Step 1:** Write `scripts/copy-assets.mjs`. It copies `node_modules/maia3-js/models/maia3_5m.onnx` to `public/models/`, and `node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.{wasm,mjs}` to `public/ort/`. Gitignore both targets.
- [ ] **Step 2:** Write the tests. They run in Node, and load model bytes from `node_modules` via a test-only `MaiaClient.fromBytes(bytes, wasmPaths)`:
```ts
test("maia finds back-rank mate at ~1800", async () => {
  const policy = await maia.predict("6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1", 1938);
  expect(policy[0].uci).toBe("e1e8");
});
test("sampleMove T=0 is argmax", () => expect(sampleMove([{uci:"a",probability:.2},{uci:"b",probability:.8}],0)).toBe("b"));
test("sampleMove respects rand", () => expect(sampleMove([{uci:"a",probability:.5},{uci:"b",probability:.5}],1,()=>0.1)).toBe("a"));
test("applyUciMove handles promotion", () => {
  const g = new Chess("8/4P3/8/8/8/8/k7/7K w - - 0 1");
  expect(applyUciMove(g, "e7e8q").promotion).toBe("q");
});
test("getBotMove returns undefined on checkmate", async () => {
  expect(await getBotMove(BOTS[3], "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3", deps)).toBeUndefined();
});
```
  For the last test, stub `stockfish` with `{ getEngineNextMove: vi.fn() }`.
- [ ] **Step 3:** Run `npx vitest run src/lib/bot.test.ts`. Expected: FAIL.
- [ ] **Step 4:** Implement. The worker holds a single `Maia3` instance; the client talks to it with `postMessage` and request ids. `getBotMove` checks `new Chess(fen).isGameOver()` first, then:
  - for Maia: `sampleMove(await maia.predict(fen, bot.elo), 1)`;
  - for Stockfish: `stockfish.getEngineNextMove(fen, bot.elo, 12)`.
- [ ] **Step 5:** Run the tests. Expected: PASS.
- [ ] **Step 6:** Commit (`feat: maia bot engine`).

### Task 4: Phone benchmark page and checkpoint

**Files:**
- Create: `src/pages/bench.tsx`

**Interfaces:**
- Consumes: `MaiaClient`, `Stockfish18.create(true)`.

- [ ] **Step 1:** Build a page with one button. It runs: Maia model load time; 10× `predict` on the start position plus 2 middlegame FENs; Stockfish `evaluatePositionWithUpdate` at depth 10, 12 and 14 (multiPv 2) on the same FENs. It shows each median in ms as Vietnamese text.
- [ ] **Step 2:** Run `npm run build`. Expected: exit 0. Push and wait for the deploy.
- [ ] **Step 3:** **Stop and ask Huy** to open `https://hoang1805.github.io/chess-practice/bench` on the iPhone XS Max and send the numbers. Set `PRACTICE_DEPTH` (used in Task 7) to the largest depth whose median is under 1500 ms (minimum 8). Write the numbers and the chosen depth into the spec §5.9.
- [ ] **Step 4:** Commit (`chore: phone benchmark, set practice depth`).

### Task 5: Rated play — bot picker, clock, resume, rating update

**Files:**
- Create: `src/lib/clock.ts`, `src/lib/clock.test.ts`, `src/lib/storage.ts`, `src/lib/storage.test.ts`, `src/sections/play/botPicker.tsx`, `src/sections/play/clockDisplay.tsx`
- Modify: `src/sections/play/states.ts` (replace `enginePlayNameAtom`/`engineEloAtom` with `selectedBotAtom`, `modeAtom: "rated" | "practice"`, `timeControlAtom`), `src/sections/play/board.tsx` (bot moves via `getBotMove` + delay), `src/sections/play/gameSettings/gameSettingsDialog.tsx` (bot picker, mode, time control), `src/sections/play/gameInProgress.tsx` (resign button, clocks), `src/sections/play/gameRecap.tsx` (show rating change)

**Interfaces:**
- Consumes: Task 2 (`BOTS`, `updateRating`, `formatRating`), Task 3 (`getBotMove`, `applyUciMove`).
- Produces:
  - `type TimeControl = { minutes: number; increment: number }`
  - `type ClockState = { white: number; black: number; running: "w" | "b" | null; since: number | null }` (milliseconds)
  - `startClock(tc): ClockState`
  - `pressClock(s, now, tc): ClockState` (ends the side's turn, adds the increment, starts the other side)
  - `pauseClock(s, now)`, `resumeClock(s, now, side)`
  - `remaining(s, side, now): number`
  - `flagged(s, now): "w" | "b" | null`
  - Storage (localStorage, key prefix `cp:`):
    - `loadProfile(): Profile`, where `Profile = { rating: number; ratedGames: number; history: { date: string; rating: number; botId: string; result: 0 | 0.5 | 1; estimatedElo?: number }[] }` and the default is `{ rating: 800, ratedGames: 0, history: [] }`
    - `saveProfile(p)`
    - `recordRatedResult(p, bot, result, estimatedElo?): Profile`
    - `saveActiveGame(g: ActiveGame | null)` and `loadActiveGame(): ActiveGame | null`, where `ActiveGame = { botId: string; playerColor: "w" | "b"; pgn: string; clock: ClockState; tc: TimeControl; mode: "rated" | "practice" }`

- [ ] **Step 1:** Write the clock tests:
```ts
const tc = { minutes: 10, increment: 5 };
let s = resumeClock(startClock(tc), 0, "w");
expect(remaining(s, "w", 3000)).toBe(597000);
s = pressClock(s, 3000, tc);                   // white moved after 3 s
expect(s.white).toBe(602000);                  // +5 s increment
expect(remaining(s, "b", 4000)).toBe(599000);
s = pauseClock(s, 4000);                       // app hidden
expect(remaining(s, "b", 999999)).toBe(599000);
s = resumeClock(s, 999999, "b");
expect(flagged(s, 999999 + 599001)).toBe("b");
expect(startClock({ minutes: 10, increment: 0 }).white).toBe(600000);
```
  Write the storage tests (`vi.stubGlobal` localStorage):
  - round-trip of `ActiveGame` including `clock`;
  - `recordRatedResult` with a win against `BOTS[2]` from the default profile gives a rating of `updateRating(800, 979, 1, 0)` and `ratedGames` 1;
  - corrupt JSON in storage returns defaults instead of throwing.
- [ ] **Step 2:** Run `npx vitest run src/lib/clock.test.ts src/lib/storage.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `clock.ts` and `storage.ts`.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Wire the UI:
  - The settings dialog shows bots as `label · name` (with "elo xấp xỉ" when `approx`), the mode, the time control (rated only), and the color.
  - `board.tsx` calls `getBotMove`, then waits `max(0, delay − thinkTime)` with delay random in 0.5–2 s, then calls `applyUciMove` and `pressClock`.
  - A 250 ms interval checks `flagged`.
  - `visibilitychange` calls `pause`/`resume`.
  - `saveActiveGame` runs after every move.
  - On mount, `loadActiveGame()` resumes the game.
  - On game end in rated mode, call `recordRatedResult`, clear the active game, and show the old → new `formatRating` in the recap.
  - Remove undo and hints in rated mode.
- [ ] **Step 6:** Run `npm run lint && npm run build`. Expected: exit 0. Then in `npm run dev`, play a 3+0 game against ~200 and check that the clock counts down, that hiding the tab pauses it, and that a reload resumes the game.
- [ ] **Step 7:** Commit (`feat: rated play with clock, resume and rating`).

### Task 6: Vietnamese move-explanation generator

**Files:**
- Create: `src/lib/explain/explainMove.ts`, `src/lib/explain/explainMove.test.ts`, `src/lib/explain/labels.ts`

**Interfaces:**
- Consumes: `PositionEval`, `MoveClassification` (Chesskit types).
- Produces:
  - `CLASSIFICATION_VI: Record<MoveClassification, string>`: Splendid "Xuất sắc", Perfect "Nước duy nhất", Best "Tốt nhất", Excellent "Rất tốt", Okay "Ổn", Inaccuracy "Thiếu chính xác", Mistake "Sai lầm", Blunder "Sai lầm nghiêm trọng", Forced "Bắt buộc", Opening "Khai cuộc".
  - `explainMove(i: { fenBefore: string; uci: string; before: PositionEval; after: PositionEval; classification?: MoveClassification }): string[]`. Returns ordered Vietnamese sentences.

Rules, in order. Each emits at most one sentence. Piece names: Tốt, Mã, Tượng, Xe, Hậu, Vua. Square names as-is.
1. Classification sentence: `"<label>."`
2. `before.lines[0].mate > 0` for the mover and the move is not `before.bestMove` → `"Bạn bỏ lỡ chiếu hết sau N nước: <SAN của pv>."`
3. `after.lines[0].mate` favours the opponent → `"Nước này cho đối thủ chiếu hết sau N nước."`
4. Hanging piece. Do this check on the position after the move with chess.js. If any of the mover's pieces worth ≥ 3 is attacked by the opponent and has no defender, or is attacked by a lower-value piece, emit `"<Quân> ở <ô> đang bị treo."`. Report only the most valuable such piece.
5. Material swing along `after.lines[0].pv` (first 4 plies, played with chess.js). Compare against the material after `before.lines[0].pv` from `fenBefore`. If the difference is ≥ 3 points and rules 2 and 3 did not fire → `"Sau biến tốt nhất, bạn mất <quân/điểm>."`
6. If the move is not the best move and the classification is Inaccuracy, Mistake or Blunder → `"Nước tốt hơn: <SAN bestMove>, ví dụ <SAN of first 3 pv plies>."`
7. Classification is Best or Excellent and the move captures → `"Ăn <Quân> đúng lúc."`

If `before.lines.length === 0` or the PVs are empty, return only sentence 1.

- [ ] **Step 1:** Write the tests, using hand-built `PositionEval` fixtures:
```ts
// hanging queen left: 1.e4 e5 2.Nf3 Qh4?? — white plays 3.d3 instead of Nxh4
const r = explainMove({ fenBefore: "rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3", uci: "d2d3",
  before: ev([["f3h4"], 900]), after: ev([["h4f2"], 0]), classification: MoveClassification.Blunder });
expect(r[0]).toBe("Sai lầm nghiêm trọng.");
expect(r.join(" ")).toContain("Nước tốt hơn: Nxh4");
// missed mate
expect(explainMove({ fenBefore: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1", uci: "g2g3",
  before: evMate(["e1e8"], 1), after: ev([["a7a6"], 300]), classification: MoveClassification.Mistake }).join(" "))
  .toContain("bỏ lỡ chiếu hết sau 1 nước: Re8#");
// hanging piece after move: knight to a square attacked by a pawn
expect(explainMove({ fenBefore: "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2", uci: "g1f3",
  before: ev([["g1f3"], 30]), after: ev([["b8c6"], 30]), classification: MoveClassification.Best })).toEqual(["Tốt nhất."]);
// 1.e4 d5 2.Ba6?? — bishop attacked by the b7 pawn (lower value)
expect(explainMove({ fenBefore: "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2", uci: "f1a6",
  before: ev([["e4d5"], 40]), after: ev([["b7a6"], -280]), classification: MoveClassification.Blunder }).join(" "))
  .toContain("Tượng ở a6 đang bị treo");
// forced / empty lines
expect(explainMove({ fenBefore: START, uci: "e2e4", before: { lines: [] }, after: { lines: [] } })).toEqual([]);
// mate scores both sides, cp undefined → no material sentence, no throw
```
  (`ev(pvs, cp)` and `evMate(pv, mate)` are small helpers in the test file.)
- [ ] **Step 2:** Run `npx vitest run src/lib/explain`. Expected: FAIL.
- [ ] **Step 3:** Implement. Use chess.js `isAttacked(square, color)` and `attackers(square, color)` (chess.js ≥ 1.2) for rule 4.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit (`feat: vietnamese move explanations`).

### Task 7: Practice mode coach and review integration

**Files:**
- Create: `src/sections/play/coachPanel.tsx`, `src/hooks/useCoach.ts`
- Modify: `src/sections/play/board.tsx`, `src/sections/analysis/panelBody/analysisTab/moveInfo.tsx`, `src/constants.ts` (`PRACTICE_DEPTH` from Task 4)

**Interfaces:**
- Consumes: `explainMove`, `CLASSIFICATION_VI` (Task 6); `getMovesClassification` (Chesskit); `UciEngine.evaluatePositionWithUpdate`.
- Produces: `useCoach(game: Chess, playerColor): { lastFeedback?: { label: string; sentences: string[] }; hint(): Promise<string | undefined>; busy: boolean }`.

- [ ] **Step 1:** Implement `useCoach`. Before each player move, keep an eval of the position at `PRACTICE_DEPTH` with multiPv 2. After the player moves, evaluate the new position. Classify with `getMovesClassification([before, after], [uci], [fenBefore, fenAfter])[1]`, then call `explainMove`. `hint()` returns the SAN of `before.bestMove`.
- [ ] **Step 2:** `coachPanel.tsx` shows the label (colored with `CLASSIFICATION_COLORS`), the sentences, and the buttons "Gợi ý" and "Đi lại" (undo uses the existing `undoMoveButton`). Render it only when `mode === "practice"`.
- [ ] **Step 3:** In review, `moveInfo.tsx` renders the `explainMove` sentences under the existing best-move line, using `position.lastEval` / `position.eval`.
- [ ] **Step 4:** Run `npm run lint && npm run build`. Expected: exit 0. Then in dev: in practice mode, play 1.e4 e5 2.Nf3 Qh4, then 3.d3. The panel shows "Sai lầm nghiêm trọng." and "Nước tốt hơn: Nxh4".
- [ ] **Step 5:** Commit (`feat: practice coach and review explanations`).

### Task 8: Vietnamese shell and navigation

**Files:**
- Modify: `src/sections/layout/NavMenu.tsx`, `src/sections/layout/NavBar.tsx` (drop the Discord link; GitHub link → this repo), `src/pages/_document.tsx` (`lang="vi"`), page titles, visible strings in `src/sections/play/**`, `src/sections/analysis/**` (panel tabs, buttons, classification recap uses `CLASSIFICATION_VI`), `src/sections/loadGame/**`, `src/pages/database.tsx`
- Create: `src/pages/index.tsx` becomes the home page (links to Học, Chơi, Đánh giá); move analysis to `src/pages/analysis.tsx`. Fix internal links to `/`.

- [ ] **Step 1:** Navigation items, in this order: Trang chủ `/`, Học `/learn`, Khai cuộc `/openings`, Chơi `/play`, Đánh giá `/rating`, Phân tích `/analysis`, Ván đã lưu `/database`.
- [ ] **Step 2:** Translate every visible English string in the files listed above. Run `grep -rnE '>[A-Z][a-z]+ [a-z]+' src/sections src/pages`. Expected: no remaining English UI text (code identifiers are fine).
- [ ] **Step 3:** Run `npm run lint && npm run build`. Expected: exit 0.
- [ ] **Step 4:** Commit (`feat: vietnamese shell`).

### Task 9: Lesson framework, rules course, content verification

**Files:**
- Create: `src/types/lesson.ts`, `src/data/lessons/index.ts`, `src/data/lessons/rules.ts`, `src/pages/learn/index.tsx`, `src/pages/learn/[id].tsx`, `src/sections/learn/lessonView.tsx`, `src/sections/learn/exerciseBoard.tsx`, `src/data/lessons/content.test.ts`, `src/lib/progress.ts`
- Modify: `package.json` (devDep `stockfish`)

**Interfaces:**
- Produces:
  - `type Exercise = { fen: string; solution: string[]; goal?: "mate" | "winMaterial"; mateIn?: number; minGain?: number; prompt: string }` (`solution` is in UCI and alternates sides, starting with the player)
  - `type LessonSection = { text: string; fen?: string; arrows?: [string, string][]; exercise?: Exercise }`
  - `type Lesson = { id: string; course: "rules" | "tactics" | "mindset" | "endgame"; title: string; sections: LessonSection[] }`
  - `LESSONS: Lesson[]`
  - `getLesson(id)`
  - `markLessonDone(id)` and `isLessonDone(id)` in `progress.ts` (localStorage `cp:lessons`)

- [ ] **Step 1:** Write `content.test.ts`. It iterates `LESSONS`. For every `fen`: `new Chess(fen)` does not throw. For every exercise: each `solution` move applies legally in sequence. For `goal: "mate"`: the final position `isCheckmate()`, and Stockfish (npm `stockfish`, Node, depth 18) on `exercise.fen` reports `mate === mateIn` with bestmove `solution[0]`. For `goal: "winMaterial"`: Stockfish's bestmove is `solution[0]` and its eval after `solution[0]` is ≥ `minGain * 100` cp better for the mover than the static material balance before it. Use a 20 s timeout per exercise.
- [ ] **Step 2:** Run `npx vitest run src/data/lessons`. Expected: FAIL (`LESSONS` missing).
- [ ] **Step 3:** Implement the types, the pages and `exerciseBoard` (reuses `components/board`; a wrong move shows "Chưa đúng, thử lại" and undoes it; solving calls `markLessonDone` at the end of the lesson). Write the `rules.ts` course in Vietnamese, about 8 lessons: bàn cờ & cách bày quân; Tốt (gồm bắt tốt qua đường, phong cấp); Mã; Tượng; Xe; Hậu; Vua & nhập thành; chiếu, chiếu hết, các kiểu hòa (hết nước, lặp 3 lần, 50 nước, không đủ quân). Each lesson has at least one exercise.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5:** Commit (`feat: lessons framework and rules course`).

### Task 10: Openings course, trainer, tactics/mindset/endgame content

**Files:**
- Create: `src/types/openingCourse.ts`, `src/data/openingCourse.ts`, `src/pages/openings/index.tsx`, `src/pages/openings/[id].tsx`, `src/sections/openings/openingTrainer.tsx`, `src/data/openingCourse.test.ts`, `src/data/lessons/tactics.ts`, `src/data/lessons/mindset.ts`, `src/data/lessons/endgame.ts`
- Modify: `src/data/lessons/index.ts`

**Interfaces:**
- Produces: `type OpeningCourse = { id: string; name: string; side: "w" | "b"; moves: { san: string; why: string }[] }` and `OPENING_COURSES: OpeningCourse[]`.

- [ ] **Step 1:** Write `openingCourse.test.ts`. For every course: all `san` moves play legally from the start position. The final FEN's board part matches an entry in Chesskit's `openings` (`src/data/openings.ts`), which proves the line is a named theory line. No `why` text contains the words "thắng", "được tốt", "được quân" (principle-level only, per spec §5.9).
- [ ] **Step 2:** Run `npx vitest run src/data/openingCourse.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Write 8 courses: Italian (Giuoco Piano), Ruy Lopez, Queen's Gambit Declined, London — for White; Sicilian Najdorf (first 10 plies), French, Caro-Kann, King's Indian — for Black. Main line 8–12 plies each. Each `why` is one Vietnamese sentence about principles. The trainer plays the opponent's moves automatically. If the player's move differs from the course move, it shows "Trong khai cuộc này, nước chính là <san>: <why>" and undoes the move.
- [ ] **Step 4:** Write the lesson content, using `Exercise` with `goal`:
  - `tactics.ts`: ghim, xiên, chĩa đôi, tấn công mở, chiếu hết hàng cuối. At least 2 exercises each.
  - `mindset.ts`: quy trình trước mỗi nước (chiếu – ăn quân – đe dọa), lập kế hoạch, quản lý thời gian, tâm lý thi đấu. Text-only sections are allowed here.
  - `endgame.ts`: Vua+Hậu chiếu hết, Vua+Xe chiếu hết, đối Vua, tốt thông. Exercises with `goal: "mate"` where possible.
- [ ] **Step 5:** Run `npx vitest run src/data`. Expected: PASS. A failing exercise means the content is wrong; fix the content, not the test.
- [ ] **Step 6:** Commit (`feat: openings trainer and lesson content`).

### Task 11: Rating screen, PWA and offline

**Files:**
- Create: `src/pages/rating.tsx`, `scripts/gen-sw.mjs`, `public/sw.template.js`, `src/lib/offline.ts`, `src/lib/offline.test.ts`
- Modify: `public/site.webmanifest` (name "Luyện Cờ Vua", short_name "Luyện Cờ", `start_url` and `scope` `/chess-practice/`, icon paths prefixed), `src/pages/_document.tsx` (manifest link with basePath, `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, `apple-touch-icon`), `src/pages/_app.tsx` (register SW, show offline/first-load banner), `package.json` (`"postbuild": "node scripts/gen-sw.mjs"`)

**Interfaces:**
- Consumes: `loadProfile`, `formatRating`, `recommendBot`, `BOTS`.
- Produces: `assetsReady(cacheNames: string[], required: string[]): boolean` and `firstLoadMessage(online: boolean, ready: boolean): string | null`.

- [ ] **Step 1:** Write the tests:
```ts
expect(firstLoadMessage(false, false)).toBe("Cần kết nối mạng để tải dữ liệu lần đầu");
expect(firstLoadMessage(true, false)).toBe("Đang tải dữ liệu để dùng offline…");
expect(firstLoadMessage(false, true)).toBeNull();
expect(assetsReady(["/chess-practice/models/maia3_5m.onnx"], ["/chess-practice/models/maia3_5m.onnx", "/chess-practice/ort/ort-wasm-simd-threaded.wasm"])).toBe(false);
```
- [ ] **Step 2:** Run `npx vitest run src/lib/offline.test.ts`. Expected: FAIL. Then implement. Expected: PASS.
- [ ] **Step 3:** `gen-sw.mjs` lists every file in `out/` (except `sw.js`) and writes `out/sw.js` from the template. Cache name: `cp-<hash of the file list>`. On install, precache all files. Fetch is cache-first for same-origin requests. On activate, delete old caches. `_app.tsx` registers `${basePath}/sw.js` and shows the `firstLoadMessage` banner until `assetsReady` is true for the engine, model and ORT wasm.
- [ ] **Step 4:** `rating.tsx` shows:
  - the current `formatRating` (large), and "Tạm tính" while `ratedGames < 10`;
  - a recharts line of `history` (y axis = chess.com-converted, labelled "~elo chess.com");
  - a table of wins/draws/losses per bot;
  - "Bot nên đấu tiếp: <recommendBot>";
  - the average `estimatedElo` of the last 10 games, marked "tham khảo";
  - the note "Elo quy đổi xấp xỉ từ thang Lichess".
  Record `estimatedElo` from the review's `computeEstimatedElo` when a rated game is reviewed.
- [ ] **Step 5:** Run `npm run build`. Expected: exit 0, and `out/sw.js` contains `models/maia3_5m.onnx` and `engines/stockfish-18/stockfish-18-lite-single.wasm`. Push. Then ask Huy to install the app on the iPhone XS Max, open it once online, turn on airplane mode, reopen the app, and play a practice move.
- [ ] **Step 6:** Commit (`feat: rating screen and offline PWA`).

### Task 12: Final verification and merge

- [ ] **Step 1:** Run `npm test && npm run lint && npm run build`. Expected: all pass.
- [ ] **Step 2:** Check the deployed site in a desktop browser. Every nav item loads. A rated 3+0 game against ~200 completes, and the rating changes. Review shows Vietnamese explanations. One lesson exercise, one opening trainer line and a reload mid-game all work.
- [ ] **Step 3:** Open a PR from `feat/chess-app` to `main`, with a summary and Huy's phone benchmark numbers. Merge it when Huy approves; the Pages deploy on `main` follows.
