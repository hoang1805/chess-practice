# Move confirmation, drawn arrows and a settings dialog — design

## Intent

Huy plays on an iPhone XS Max. A slipped finger plays a move he did not mean, and he
wants to sketch ideas on the board while thinking, like on chess.com. Both must be
switchable in a settings screen, chess.com style.

## Goals

- **Settings dialog**: a ⚙ button in the top bar opens a dialog with two switches,
  saved on the device:
  - "Xác nhận nước đi" (default off);
  - "Vẽ mũi tên" (default on).
- **Move confirmation** (when on, in /play games, rated and practice): after a drop or
  tap-tap move, the piece sits on its new square and two buttons appear under the board:
  `✗ Hủy` and `✓ Đi <SAN>`. Hủy puts the piece back. The clock keeps running while
  waiting. Promotion: the promotion choice comes first, then the confirmation.
- **Drawn arrows** (when on): a pencil toggle next to the board on /play.
  With the pencil on: tap square A then square B → arrow A→B; the same arrow again
  removes it; tapping one square twice toggles a red square mark. With the pencil on,
  taps never move pieces. Desktop right-click-drag arrows keep working.
  All drawn arrows and marks clear when any move is played.
- **Hint arrow**: in practice mode, "Gợi ý" also draws the suggested move as an arrow
  (until the position changes).

## Non-goals

- Long-press/drag arrow gesture on touch (rejected: clashes with piece dragging and
  iOS long-press menus).
- Arrows or confirmation on lesson/opening boards.
- Premoves, move other settings (piece set, board colour) into the dialog — that is the
  later mobile UI pass.

## Anti-goals

- A move that gets played without the player meaning to (the whole point).
- With confirmation on, the game logic (bot reply, coach, clock switch) reacting to the
  pending move before ✓.

## Approaches considered

- Arrows: **pencil toggle (picked)** vs long-press drag (fragile on iOS) vs right-click
  only (does not exist on iPhone).
- Confirmation: **inline ✓/✗ under the board (picked)** vs a dialog covering the board.

## Decided

- Settings live in localStorage via the existing `useAtomLocalStorage` pattern.
- Confirmation only changes when `playMove` is called; until ✓ the real game is
  untouched, so the bot, coach and clock see nothing.
- Pencil mode and the confirm bar are /play features of the shared `Board` component,
  switched on by props, so analysis/lesson boards are unchanged.

## Left to the builder

- Exact placement/styling of the pencil button (next to the move navigator).
- Arrow and mark colours (my call: orange arrows like chess.com, red marks).
