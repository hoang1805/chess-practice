import { describe, expect, test } from "vitest";
import { MoveClassification } from "@/types/enums";
import { PositionEval } from "@/types/eval";
import { explainMove } from "./explainMove";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
// Scores are White-relative, as Chesskit's parser stores them.
const ev = (pvs: string[][], cp: number): PositionEval => ({
  bestMove: pvs[0][0],
  lines: pvs.map((pv, i) => ({ pv, cp, depth: 12, multiPv: i + 1 })),
});
const evMate = (pv: string[], mate: number): PositionEval => ({
  bestMove: pv[0],
  lines: [{ pv, mate, depth: 12, multiPv: 1 }],
});

describe("explainMove", () => {
  test("hanging queen left en prise: blunder + better move", () => {
    const r = explainMove({
      fenBefore:
        "rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
      uci: "d2d3",
      before: ev([["f3h4", "g8f6", "h4f3"]], 900),
      after: ev([["h4f2", "e1d2"]], 0),
      classification: MoveClassification.Blunder,
    });
    expect(r[0]).toBe("Sai lầm nghiêm trọng.");
    expect(r.join(" ")).toContain("Nước tốt hơn: Nxh4");
  });

  test("missed mate", () => {
    const r = explainMove({
      fenBefore: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
      uci: "g2g3",
      before: evMate(["e1e8"], 1),
      after: ev([["a7a6"]], 300),
      classification: MoveClassification.Mistake,
    });
    expect(r.join(" ")).toContain("bỏ lỡ chiếu hết sau 1 nước: Re8#");
  });

  test("allowing mate (black to move, White-relative score)", () => {
    const r = explainMove({
      fenBefore:
        "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2",
      uci: "a7a6",
      before: evMate(["d8h4"], -1),
      after: ev([["d2d4"]], -500),
      classification: MoveClassification.Blunder,
    });
    expect(r.join(" ")).toContain("bỏ lỡ chiếu hết sau 1 nước: Qh4#");
    expect(r.join(" ")).not.toContain("cho đối thủ chiếu hết");
  });

  test("opponent gets a forced mate", () => {
    const r = explainMove({
      fenBefore: "r5k1/5ppp/8/8/8/8/5PPP/1R4K1 w - - 0 1",
      uci: "b1b2",
      before: ev([["h2h3"]], 0),
      after: evMate(["a8a1", "b2b1", "a1b1"], -2),
      classification: MoveClassification.Blunder,
    });
    expect(r.join(" ")).toContain("Nước này cho đối thủ chiếu hết sau 2 nước.");
  });

  test("good quiet move gets only its label", () => {
    expect(
      explainMove({
        fenBefore:
          "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
        uci: "g1f3",
        before: ev([["g1f3"]], 30),
        after: ev([["b8c6"]], 30),
        classification: MoveClassification.Best,
      })
    ).toEqual(["Tốt nhất."]);
  });

  test("hanging piece: bishop attacked by a pawn", () => {
    const r = explainMove({
      fenBefore: "rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2",
      uci: "f1a6",
      before: ev([["e4d5", "d8d5"]], 40),
      after: ev([["b7a6", "d2d4"]], -280),
      classification: MoveClassification.Blunder,
    });
    expect(r.join(" ")).toContain("Tượng ở a6 đang bị treo");
    expect(r.join(" ")).toContain("để mất khoảng 3 điểm quân");
  });

  test("good capture is praised", () => {
    const r = explainMove({
      fenBefore:
        "rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
      uci: "f3h4",
      before: ev([["f3h4"]], 900),
      after: ev([["g8f6"]], 900),
      classification: MoveClassification.Best,
    });
    expect(r).toEqual(["Tốt nhất.", "Ăn Hậu đúng lúc."]);
  });

  test("no lines and no classification → nothing", () => {
    expect(
      explainMove({
        fenBefore: START,
        uci: "e2e4",
        before: { lines: [] },
        after: { lines: [] },
      })
    ).toEqual([]);
  });

  test("mate scores on both sides: no throw, no material claim", () => {
    const r = explainMove({
      fenBefore: "6k1/5ppp/8/8/8/8/5PPP/r3R1K1 w - - 0 1",
      uci: "g2g3",
      before: evMate(["e1e8"], 1),
      after: evMate(["a1e1", "g1g2"], -3),
      classification: MoveClassification.Blunder,
    });
    expect(r.join(" ")).not.toContain("điểm quân");
  });
});

describe("explainMove: alternative mates are not 'missed mates'", () => {
  test("a different mate-in-1 (review: mated position has an empty line)", () => {
    const r = explainMove({
      fenBefore: "6k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1",
      uci: "d1d8",
      before: evMate(["e1e8"], 1),
      after: { lines: [{ pv: [], mate: 1, depth: 0, multiPv: 1 }] },
      classification: MoveClassification.Best,
    });
    expect(r.join(" ")).not.toContain("bỏ lỡ chiếu hết");
  });
  test("a slower but still forced mate route", () => {
    const r = explainMove({
      fenBefore: "7k/8/6K1/8/8/8/8/1Q6 w - - 0 1",
      uci: "b1b2",
      before: evMate(["b1b8"], 1),
      after: evMate(["h8g8", "b2g7"], 1),
      classification: MoveClassification.Excellent,
    });
    expect(r.join(" ")).not.toContain("bỏ lỡ chiếu hết");
  });
});
