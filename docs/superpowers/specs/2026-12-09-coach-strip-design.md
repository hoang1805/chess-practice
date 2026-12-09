# Coach strip on top, action bar below — design (short, approach A approved)

**Why:** on a phone the practice coach's verdict sits below the full-width board, so
after every move Huy has to scroll; the hint / plan / undo / resign buttons are lower
still, partly under the bottom nav.

**Design (chess.com Coach style)**
- **Coach strip above the board** (practice games only), fixed 2-line height so the board
  never jumps: line 1 = classification icon + "SAN — label" (or "Kế hoạch" when the plan
  is shown), line 2 = one line of text (the off-course notice if any, else the first
  explanation sentence), ellipsis. Tapping toggles the full text (all sentences, opening
  name, off-course notice, all plan lines). Loading spinner in the strip.
- **Classification icon on the board** at the destination square of the player's last
  move while that move is still the latest one.
- **One action row** under the move navigator: icon-over-label buttons —
  Gợi ý (shows the SAN once known, arrow on the board), Nên làm gì, Đi lại, Đầu hàng.
  Rated games: Đầu hàng only. Each ≥ 48 px tall.

**Not changed:** coach logic, hint/plan content, desktop two-column layout (the strip
sits above the board there too).
