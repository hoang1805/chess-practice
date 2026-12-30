import { Chess } from "chess.js";
import { createRequire } from "node:module";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { LineEval, PositionEval } from "@/types/eval";
import { opponentIntent, passFen } from "./opponentIntent";

// Real engine, two lines, White-relative scores as in the app.
const require = createRequire(import.meta.url);
let engine: { processCommand(c: string): void; terminate(): void };
let on: (l: string) => void = () => undefined;
beforeAll(() => {
  engine = require("stockfish")("lite-single", (l: string) => on(l));
  engine.processCommand("setoption name MultiPV value 2");
});
afterAll(() => engine.terminate());
const evaluate = (fen: string) =>
  new Promise<PositionEval>((res) => {
    const sign = fen.split(" ")[1] === "w" ? 1 : -1;
    const lines: LineEval[] = [];
    on = (l) => {
      const m = l.match(
        / depth (\d+) .* multipv (\d) score (cp|mate) (-?\d+).* pv (.+)/
      );
      if (m)
        lines[+m[2] - 1] = {
          depth: +m[1],
          multiPv: +m[2],
          [m[3]]: +m[4] * sign,
          pv: m[5].split(" "),
        } as LineEval;
      if (l.startsWith("bestmove")) res({ lines, bestMove: l.split(" ")[1] });
    };
    engine.processCommand(`position fen ${fen}`);
    engine.processCommand("go depth 14");
  });

const after = async (sans: string) => {
  const g = new Chess();
  sans.split(" ").forEach((s) => g.move(s));
  const m = g.history({ verbose: true }).at(-1)!;
  const pass = passFen(m.after);
  return opponentIntent(
    m.before,
    m.from + m.to,
    await evaluate(m.after),
    pass ? await evaluate(pass) : undefined
  )!;
};

describe("opponentIntent", () => {
  test("a mate threat is named, and the answer deals with it", async () => {
    const r = await after("e4 e5 Bc4 Nc6 Qh5");
    expect(r.intent).toBe("Đối thủ đi Qh5: đang dọa Qxf7# chiếu hết!");
    expect(r.threat).toEqual({ from: "h5", to: "f7" });
    expect(r.solutions[0]).toMatch(/^Cách giải quyết: (Qe7|g6|Qf6): \S/);
  });
  test("a threat to take a piece", async () => {
    // Scholar-like fork idea: ...e4 hits the knight on f3
    const r = await after("e4 e5 Nf3 Nc6 Nc3 Nf6 d3 d5 a3 d4");
    expect(r.intent).toContain("đang dọa dxc3 (ăn Mã ở c3)");
    expect(r.solutions[0]).toMatch(/đưa Mã khỏi chỗ bị tấn công/);
  });
  test("a check asks for one of the three answers", async () => {
    const r = await after("e4 d5 exd5 Qxd5 d4 Qe4+");
    expect(r.intent).toBe("Đối thủ đi Qe4+: đang chiếu Vua bạn.");
    expect(r.solutions.at(-1)).toMatch(/^Cách giải quyết: /);
  });
  test("a blunder is called an opportunity, not a threat", async () => {
    const r = await after("e4 e5 Nf3 Qh4");
    expect(r.intent).toBe("Đối thủ đi Qh4 nhưng để treo Hậu ở h4.");
    expect(r.solutions).toEqual(["Cơ hội: Nxh4: ăn Hậu."]);
  });
  test("a capture you can answer says to take back", async () => {
    const r = await after("e4 e5 d4 exd4 Nc3 dxc3");
    expect(r.intent).toBe("Đối thủ đi dxc3: vừa ăn Mã của bạn.");
    expect(r.solutions).toHaveLength(1); // take back, or the engine's better plan
  });
  test("taking back is the answer when it is the best move", async () => {
    const r = await after("e4 e5 Nf3 Nc6 Bb5 a6 Bxc6");
    expect(r.intent).toBe("Đối thủ đi Bxc6: vừa ăn Mã của bạn.");
    expect(r.solutions).toEqual(["Cách giải quyết: dxc6: ăn lại Tượng."]);
  });
  test("your own mate comes before their threat", async () => {
    const r = await after("e4 e5 Bc4 Bc5 Qh5 Nf6");
    expect(r.intent).toBe(
      "Đối thủ đi Nf6 nhưng để hở Vua: bạn chiếu hết được ngay!"
    );
    expect(r.solutions).toEqual(["Cơ hội: Qxf7#."]);
  });
  // A made-up score is enough here: what matters is how a non-capturing follow-up is worded.
  const evalOf = (cp: number, ...pv: string[]): PositionEval => ({
    bestMove: pv[0],
    lines: [{ depth: 12, multiPv: 1, cp, pv }],
  });
  test("a follow-up that takes nothing is a wish, not a threat", () => {
    const g = new Chess();
    ["e4", "e5", "Nf3", "Nc6", "Bc4", "g5"].forEach((s) => g.move(s));
    const m = g.history({ verbose: true }).at(-1)!;
    const r = opponentIntent(
      m.before,
      "g7g5",
      evalOf(150, "d2d4"),
      evalOf(-50, "g5g4")
    )!;
    expect(r.intent).toBe(
      "Đối thủ đi g5: muốn đi tiếp g4 để tấn công Mã ở f3."
    );
  });
  test("a piece just lost matters more than such a wish", () => {
    const fenBefore =
      "1rbqkb2/2ppp2p/pp4p1/3P1pQ1/2P5/4PN2/P4nPP/RN2KB1R b KQ - 0 13";
    const r = opponentIntent(
      fenBefore,
      "f2h1",
      evalOf(300, "g5f4"),
      evalOf(0, "e7e5")
    )!;
    expect(r.intent).toBe("Đối thủ đi Nxh1: vừa ăn Xe của bạn.");
  });
  test("a quiet move is not dressed up as a threat", async () => {
    const r = await after("d4 d5 Nf3 Nf6");
    expect(r.intent).toBe(
      "Đối thủ đi Nf6 để ra Mã. Chưa dọa gì lớn, bạn cứ theo kế hoạch của mình."
    );
    expect(r.threat).toBeUndefined();
  });
  test("no pass position when in check or when the game is over", () => {
    expect(
      passFen("rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3")
    ).toBeUndefined();
    expect(passFen("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1")).toBeUndefined();
  });
});
