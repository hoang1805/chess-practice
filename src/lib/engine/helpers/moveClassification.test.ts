import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { MoveClassification } from "@/types/enums";
import { PositionEval } from "@/types/eval";
import { getMovesClassification } from "./moveClassification";

const pos = (
  cp: number,
  pvs: string[][],
  bestMove = pvs[0][0]
): PositionEval => ({
  bestMove,
  lines: pvs.map((pv, i) => ({
    pv,
    cp: i === 0 ? cp : cp - 50,
    depth: 18,
    multiPv: i + 1,
  })),
});

const fensAfter = (start: string, moves: string[]) => {
  const g = new Chess(start);
  return [
    start,
    ...moves.map((m) => {
      g.move({ from: m.slice(0, 2), to: m.slice(2, 4) });
      return g.fen();
    }),
  ];
};

const classify = (start: string, moves: string[], evals: PositionEval[]) =>
  getMovesClassification(evals, moves, fensAfter(start, moves)).map(
    (p) => p.moveClassification
  );

// From a real game: White rook on e8 can take the bishop on c8 with check.
const SAC = "1kb1R3/1r6/p4p2/1p5B/8/2Pn1NP1/PP4PP/4R1K1 w - - 0 30";

describe("getMovesClassification (chess.com rules)", () => {
  it("no Brilliant when already completely winning before the sacrifice", () => {
    const out = classify(
      SAC,
      ["e8c8"],
      [pos(900, [["h5g4"], ["e1d1"]]), pos(870, [["b8c8", "h5g4"], ["b8a7"]])]
    );
    expect(out[1]).not.toBe(MoveClassification.Splendid);
  });

  it("the same sacrifice is still Brilliant when the game was not yet decided", () => {
    const out = classify(
      SAC,
      ["e8c8"],
      [pos(150, [["h5g4"], ["e1d1"]]), pos(150, [["b8c8", "h5g4"], ["b8a7"]])]
    );
    expect(out[1]).toBe(MoveClassification.Splendid);
  });

  // White Re2, Black blunders Nxb2, White plays h3 instead of punishing it.
  const MISS_START = "1kb1R3/1r6/p4p2/1p5B/8/2Pn1NP1/PP4PP/4R1K1 w - - 0 30";
  const missMoves = ["e1e2", "d3b2", "h2h3"];
  const missEvals = (after: number) => [
    pos(300, [["e1e2"], ["e1d1"]]),
    pos(300, [["d3c5"], ["d3e5"]]),
    pos(900, [["e2b2"], ["e8e7"]]),
    pos(after, [["b2d3"], ["b2d1"]]),
  ];

  it("Miss: the opponent's blunder is not punished", () => {
    expect(classify(MISS_START, missMoves, missEvals(300))[3]).toBe(
      MoveClassification.Miss
    );
  });

  it("still a Blunder when the move ends far worse than before the opponent's error", () => {
    expect(classify(MISS_START, missMoves, missEvals(-500))[3]).toBe(
      MoveClassification.Blunder
    );
  });

  it("a single legal move counts as Best", () => {
    const out = classify(
      SAC,
      ["e8c8"],
      [
        {
          bestMove: "e8c8",
          lines: [{ pv: ["e8c8"], cp: 150, depth: 18, multiPv: 1 }],
        },
        pos(150, [["b8c8"], ["b8a7"]]),
      ]
    );
    expect(out[1]).toBe(MoveClassification.Best);
  });
});
