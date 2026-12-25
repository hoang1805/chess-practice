import { Chess } from "chess.js";
import { describe, expect, it, vi } from "vitest";
import { MoveClassification } from "@/types/enums";
import { PositionEval } from "@/types/eval";
import { markTricky, threatKinds } from "./trickyMove";

const ev = (cp: number, pv: string[], second = cp): PositionEval => ({
  bestMove: pv[0],
  lines: [
    { pv, cp, depth: 18, multiPv: 1 },
    { pv: ["a7a6"], cp: second, depth: 18, multiPv: 2 },
  ],
});
const play = (fen: string, uci: string) => {
  const g = new Chess(fen);
  g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4) });
  return g.fen();
};
const rare: Parameters<typeof markTricky>[3] = async () => [
  { uci: "a2a3", probability: 0.95 },
  { uci: "f3g5", probability: 0.05 },
];

// Queen on f3 → h3/h5 style mate threat: Bc4 + Qh5 threatens Qxf7#.
const MATE = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR w KQkq - 2 3";
// Knight on b5 can jump to c7 forking king and rook.
const FORK = "r3kb1r/pp1ppppp/8/1N6/8/8/PPPPPPPP/R1BQKB1R w KQkq - 0 1";

describe("threatKinds", () => {
  it("sees a threatened mate, a fork, and neither in a quiet move", () => {
    expect([...threatKinds(MATE, "d1h5", [])]).toContain("mate");
    expect([...threatKinds(FORK, "b5c7", [])]).toContain("fork");
    expect(threatKinds(MATE, "a2a3", []).size).toBe(0);
  });
  it("a fork by a piece that can simply be taken is no fork", () => {
    const taken = "r3kb1r/pp1qpppp/8/1N6/8/8/PPPPPPPP/R1BQKB1R w KQkq - 0 1";
    expect([...threatKinds(taken, "b5c7", [])]).not.toContain("fork");
  });
});

describe("markTricky (chess.com's rules)", () => {
  const run = (
    cls: MoveClassification,
    o: {
      fen?: string;
      uci?: string;
      best?: string;
      predict?: typeof rare;
      cp?: number;
    } = {}
  ) => {
    const fen = o.fen ?? MATE;
    const uci = o.uci ?? "d1h5";
    const cp = o.cp ?? 0;
    return markTricky(
      [
        ev(cp + 40, [o.best ?? "g1f3"]),
        { ...ev(cp, ["g7g6"]), moveClassification: cls },
      ],
      [uci],
      [fen, play(fen, uci)],
      o.predict ?? rare,
      { white: 600 }
    ).then((p) => p[1].moveClassification);
  };

  it.each([MoveClassification.Okay, MoveClassification.Inaccuracy])(
    "a %s move with an unusual mate threat is Tricky",
    async (c) => expect(await run(c)).toBe(MoveClassification.Tricky)
  );
  it.each([
    MoveClassification.Best,
    MoveClassification.Excellent,
    MoveClassification.Mistake,
    MoveClassification.Blunder,
    MoveClassification.Splendid,
  ])("a %s move never is", async (c) => expect(await run(c)).toBe(c));

  it("not when most players at that rating play it", async () => {
    const common = vi.fn(async () => [{ uci: "d1h5", probability: 0.7 }]);
    expect(await run(MoveClassification.Okay, { predict: common })).toBe(
      MoveClassification.Okay
    );
    const elo = (common.mock.calls[0] as unknown[])[1];
    expect(elo).toBeGreaterThan(900); // 600 chess.com is about 980 on Maia's scale
    expect(elo).toBeLessThan(1050);
  });
  it("not when the best move is the same kind of threat", async () => {
    expect(await run(MoveClassification.Okay, { best: "d1f3" })).toBe(
      MoveClassification.Okay
    );
  });
  it("not for a quiet move, and then the player model is never asked", async () => {
    const predict = vi.fn(rare);
    expect(await run(MoveClassification.Okay, { uci: "a2a3", predict })).toBe(
      MoveClassification.Okay
    );
    expect(predict).not.toHaveBeenCalled();
  });
  it("not in a lost position, where nothing puts the opponent in a hard spot", async () => {
    expect(await run(MoveClassification.Okay, { cp: -900 })).toBe(
      MoveClassification.Okay
    );
  });
  it("keeps the normal grade when the player model is unavailable", async () => {
    const down = async () => Promise.reject(new Error("offline"));
    expect(await run(MoveClassification.Okay, { predict: down })).toBe(
      MoveClassification.Okay
    );
  });
});
