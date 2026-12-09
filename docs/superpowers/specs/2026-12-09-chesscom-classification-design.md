# Move classification like chess.com — design (short, approved)

**Why:** Huy wants game review to grade moves the way chess.com does. A "!!" on a
rook-for-bishop trade played while already +10 showed the gap.

**Already matching chess.com:** expected-points thresholds (Best 0, Excellent ≤ 2 %,
Good ≤ 5 %, Inaccuracy ≤ 10 %, Mistake ≤ 20 %, Blunder > 20 %), colours, icons.

**Changes**
1. New **Miss** (Bỏ lỡ, ✗): the opponent's previous move dropped them ≥ 10 % and this
   move gives back ≥ 10 %, ending no lower than 5 % below where the mover stood before
   the opponent's mistake. Otherwise Mistake/Blunder as before.
2. **Brilliant** stricter: never when the mover was already completely winning before
   the move (win % ≥ 95, about +8). Sacrifice + near-best rules unchanged.
3. **Labels** (chess.com Vietnamese wording): Thiên tài, Tuyệt vời, Tốt nhất, Xuất sắc,
   Tốt, Lý thuyết, Thiếu chính xác, Sai lầm, Bỏ lỡ, Sai lầm nghiêm trọng. A move with a
   single legal option is **Best** (chess.com has no "Forced").
4. Review table gets a Miss row, ordered like chess.com.

**Not possible:** chess.com's rating-dependent model (formula not published); grading
stays engine-based and the same for everyone.
