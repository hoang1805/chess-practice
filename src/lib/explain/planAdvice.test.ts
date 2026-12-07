import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { PositionEval } from "@/types/eval";
import { planAdvice } from "./planAdvice";

const START = new Chess().fen();
const after = (sans: string[]) => {
  const g = new Chess();
  sans.forEach((s) => g.move(s));
  return g.fen();
};
const ev = (pv: string[], extra: Partial<PositionEval["lines"][0]> = {}) =>
  ({
    bestMove: pv[0],
    lines: [{ pv, depth: 18, multiPv: 1, cp: 20, ...extra }],
  }) as PositionEval;

const check = (lines: string[]) => {
  expect(lines.length).toBeLessThanOrEqual(5);
  for (const l of lines)
    expect(l).not.toMatch(/thắng|được tốt|được quân|~|xấp xỉ/i);
  return lines;
};

describe("planAdvice", () => {
  it("start position: develop and take the center", () => {
    const out = check(planAdvice(START));
    expect(out).toContain(
      "Ra quân: Mã b1, Mã g1, Tượng c1, Tượng f1 vẫn chưa phát triển."
    );
    expect(out).toContain("Đưa Tốt vào trung tâm (e4/d4).");
    expect(out.join(" ")).not.toMatch(/treo|chiếu/);
  });

  it("in check: the check comes first, no development advice", () => {
    const out = check(
      planAdvice(after(["e4", "d5", "exd5", "Qxd5", "Nc3", "Qe5+"]))
    );
    expect(out[0]).toBe("Bạn đang bị chiếu: phải xử lý ngay.");
    expect(out.join(" ")).not.toMatch(/Ra quân/);
  });

  it("own hanging piece", () => {
    const out = check(
      planAdvice(
        "rnbqkbnr/1ppp1ppp/p7/1B2p3/4P3/8/PPPP1PPP/RNBQK1NR w KQkq - 0 3"
      )
    );
    expect(out).toContain(
      "Tượng ở b5 đang bị treo, hãy bảo vệ hoặc di chuyển nó."
    );
  });

  it("defended piece is not called hanging", () => {
    const out = check(
      planAdvice(
        "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3"
      )
    );
    expect(out.join(" ")).not.toMatch(/treo/);
  });

  it("no engine line gives the same advice as no eval", () => {
    expect(planAdvice(START, { lines: [] })).toEqual(planAdvice(START));
  });

  it("engine plan lists the player's moves with their purpose", () => {
    const fen =
      "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3";
    const out = check(
      planAdvice(fen, ev(["g8f6", "d2d3", "f8c5", "c2c3", "e8g8"]))
    );
    expect(out.at(-1)).toBe(
      "Kế hoạch: Nf6 (ra Mã) → Bc5 (ra Tượng) → O-O (nhập thành)"
    );
  });

  it("mate for the player", () => {
    const out = check(
      planAdvice(START, ev(["e2e4"], { cp: undefined, mate: 2 }))
    );
    expect(out.join(" ")).toContain("chiếu hết sau 2 nước, hãy tìm nó!");
  });

  it("endgame: king up and push the passed pawn", () => {
    const out = check(planAdvice("8/5k2/8/3P4/8/8/5K2/8 w - - 0 50"));
    expect(out).toContain("Tàn cuộc: đưa Vua lên giữa bàn để tham chiến.");
    expect(out).toContain("Đẩy Tốt thông ở d5.");
  });
});
