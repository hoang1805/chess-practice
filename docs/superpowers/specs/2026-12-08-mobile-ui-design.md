# Mobile UI pass — design (short)

**Why:** more people now use the app, on many phone sizes (320–430 px wide, iOS and Android).
Audit at 414×896 with the ui-ux-pro-max checklist, then fixed and re-checked at 320×568,
360×740, 375×667, 430×932, 812×375 landscape, dark and light.

**Done (approved list):**
1. Lesson exercise board full width (was ~130 px).
2. Progress bar track neutral (0/9 looked full).
3. Play page names "Bạn" / "Đối thủ" instead of "White" / "Black".
4. Top bar: dark mode, piece set, board colour moved into Cài đặt; icon buttons 48 px.
5. Openings: "Cầm Trắng / Cầm Đen" tabs, each opening an outlined card.
6. Compact left-aligned page titles (h4 1.6rem, h5 1.3rem).
7. "Bài học tiếp theo" as an outlined primary button with →.
8. Board coordinates 10 px bold.

**Responsive:** portrait phones get a full-width play board (page scrolls, chess.com style),
landscape limited by height; bottom-nav labels one line at 320 px; safe-area insets left/right.

**Found while testing:** stored `false` values were ignored by `useLocalStorage` and
`useAtomLocalStorage`, so light mode (and other off switches) reset on reload. Fixed.

**Not done:** colours/fonts, the Analysis page layout.
