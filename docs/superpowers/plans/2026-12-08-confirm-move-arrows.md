# Confirm move, drawn arrows, settings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** chess.com-style move confirmation and finger-drawn arrows on the /play board, both switchable in a new settings dialog; practice hints also drawn as an arrow.

**Architecture:** Two settings atoms (`atomWithStorage`, like `pieceSetAtom`). The shared `Board` gets opt-in props (`confirmMoves`, `drawing`, `extraArrows`); a pure reducer handles pencil taps. Confirmation keeps a pending move in `Board` and only calls `playMove` on ✓, so game logic never sees an unconfirmed move.

**Tech Stack:** react-chessboard 4.7.3 (`customArrows`, `customSquareStyles`, `areArrowsAllowed`), jotai, MUI 6, Vitest, Playwright e2e.

**Spec:** `docs/superpowers/specs/2026-12-08-confirm-move-arrows-design.md`

## Global Constraints

- Defaults: "Xác nhận nước đi" off, "Vẽ mũi tên" on; stored on the device.
- Confirmation and pencil only on /play; other boards unchanged.
- With the pencil on, taps never move pieces.
- Drawn arrows and marks clear whenever the game position changes.
- Vietnamese copy; touch targets ≥ 44 px.

## Review Focus

- Confirmation + promotion: choose the piece, then ✓ plays that promotion. (Task 2 e2e covers a normal move; promotion relies on the same `submitMove` path — reviewer checks.)
- Pending move when the game ends (time out / resign): pending is dropped, nothing plays. (Task 2: pending clears on `gameFen` change and `canPlay` false.)
- Pencil on while it is the bot's turn: drawing still works, nothing moves. (Task 1 reducer is move-agnostic.)
- Settings off → pencil hidden, right-click arrows disabled.
- Hint arrow disappears once the position changes.

---

### Task 1: Pencil tap reducer

**Files:** Create `src/lib/drawing.ts`, test `src/lib/drawing.test.ts`.

**Interfaces:** Produces `type Drawing = { from?: Square; arrows: [Square, Square][]; marks: Square[] }`, `EMPTY_DRAWING: Drawing`, `drawTap(d: Drawing, sq: Square): Drawing`.

- [ ] **Step 1: Tests** — first tap sets `from`; second tap on another square adds arrow and clears `from`; same arrow again removes it; tapping `from` again toggles a mark and clears `from`.
- [ ] **Step 2:** run `npx vitest run src/lib/drawing.test.ts` → FAIL (missing module).
- [ ] **Step 3:** implement.
- [ ] **Step 4:** run → PASS.
- [ ] **Step 5:** commit `feat(board): bộ xử lý chạm để vẽ mũi tên`.

### Task 2: Settings, Board wiring, pencil, confirm bar, hint arrow

**Files:**
- Modify `src/components/board/states.ts`: `confirmMoveAtom = atomWithStorage("confirmMove", false)`, `drawArrowsAtom = atomWithStorage("drawArrows", true)`.
- Create `src/sections/layout/settingsDialog.tsx`; modify `NavBar.tsx` (⚙ `mdi:cog` button, `aria-label="Cài đặt"`).
- Modify `src/components/board/index.tsx`: props `confirmMoves?`, `drawing?`, `extraArrows?: Arrow[]`; `submitMove` replaces the three `playMove` calls; pending preview via `position`; overlay bar `✗ Hủy` / `✓ Đi <SAN>` at the board's bottom; drawing via `drawTap`, arrows orange `#f39c12` in `customArrows`, marks via existing `clickedSquaresAtom`, selected square via `customSquareStyles`; `areArrowsAllowed={drawArrows}`.
- Modify `src/sections/play/states.ts`: `drawingAtom = atom(false)`, `hintArrowAtom = atom<{ fen: string; from: Square; to: Square } | null>(null)`.
- Modify `src/sections/play/moveNavigator.tsx`: pencil toggle `mdi:pencil` (`aria-label="Vẽ mũi tên"`, `aria-pressed`) when `drawArrowsAtom` on.
- Modify `src/sections/play/board.tsx`: pass `confirmMoves`, `drawing`, `extraArrows` (green hint arrow when `hintArrowAtom.fen === gameFen`).
- Modify `src/sections/play/coachPanel.tsx`: on hint, set `hintArrowAtom`.

- [ ] **Step 1:** implement; `npx eslint --fix` on touched files; `npm run lint && npm test` → clean.
- [ ] **Step 2:** `npm run build` → 0.
- [ ] **Step 3:** Playwright 414×896 on the built site: open settings, turn on confirmation; start a practice game as White; drag e2→e4 → confirm bar shows `Đi e4`; Hủy → pawn back on e2, no bot reply; drag again → ✓ → bot replies. Pencil on → tap e2, tap e4 → no move, one arrow (`svg` arrow in board). Hint → arrow. Screenshots looked at.
- [ ] **Step 4:** commit `feat(play): xác nhận nước đi, vẽ mũi tên, cài đặt`; push; PR via `gh api`.
