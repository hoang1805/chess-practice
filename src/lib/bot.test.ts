import { readFileSync } from "node:fs";
import path from "node:path";
import { Chess } from "chess.js";
import { Maia3 } from "maia3-js/web";
import { beforeAll, describe, expect, test, vi } from "vitest";
import { BOTS } from "@/data/bots";
import { UciEngine } from "@/lib/engine/uciEngine";
import { applyUciMove, getBotMove, sampleMove, toPolicy } from "./bot";
import { MaiaLike } from "./maia/maiaClient";

// Test-only Node client: same predict() contract as the browser worker client.
const nodeMaia = async (): Promise<MaiaLike> => {
  const root = path.resolve(__dirname, "../../node_modules");
  const bytes = readFileSync(`${root}/maia3-js/models/maia3_5m.onnx`);
  const maia = new Maia3({
    variant: "5m",
    modelBytes: new Uint8Array(bytes),
    wasmPaths: `${root}/onnxruntime-web/dist/`,
    numThreads: 1,
  });
  await maia.load();
  return {
    predict: async (fen, selfElo) =>
      toPolicy((await maia.predict({ fen, selfElo, topK: 0 })).moves),
  };
};

let maia: MaiaLike;
beforeAll(async () => {
  maia = await nodeMaia();
});

describe("maia", () => {
  test("finds back-rank mate at ~1800", async () => {
    const policy = await maia.predict(
      "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
      1938
    );
    expect(policy[0].uci).toBe("e1e8");
  });
});

describe("sampleMove", () => {
  test("T=0 is argmax", () => {
    expect(
      sampleMove(
        [
          { uci: "a", probability: 0.2 },
          { uci: "b", probability: 0.8 },
        ],
        0
      )
    ).toBe("b");
  });
  test("respects the random source", () => {
    const p = [
      { uci: "a", probability: 0.5 },
      { uci: "b", probability: 0.5 },
    ];
    expect(sampleMove(p, 1, () => 0.1)).toBe("a");
    expect(sampleMove(p, 1, () => 0.9)).toBe("b");
  });
});

describe("applyUciMove", () => {
  test("handles promotion", () => {
    const g = new Chess("8/4P3/8/8/8/8/k7/7K w - - 0 1");
    expect(applyUciMove(g, "e7e8q").promotion).toBe("q");
    expect(g.get("e8")).toEqual({ type: "q", color: "w" });
  });
});

describe("getBotMove", () => {
  const stockfish = {
    getEngineNextMove: vi.fn(async () => "e2e4"),
  } as unknown as UciEngine;

  test("returns undefined on a finished game", async () => {
    const mated =
      "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";
    expect(
      await getBotMove(BOTS[3], mated, { maia, stockfish })
    ).toBeUndefined();
  });
  test("maia bot returns a legal move", async () => {
    const fen = new Chess().fen();
    const move = await getBotMove(BOTS[1], fen, { maia, stockfish });
    expect(() => applyUciMove(new Chess(fen), move!)).not.toThrow();
  });
  test("stockfish bot uses UCI_Elo and depth 12", async () => {
    await getBotMove(BOTS[10], new Chess().fen(), { maia, stockfish });
    expect(stockfish.getEngineNextMove).toHaveBeenCalledWith(
      new Chess().fen(),
      2200,
      12
    );
  });
});

describe("sampleMove keeps bots from random blunders", () => {
  test("never samples from the low-probability tail (top-p)", () => {
    const p = [
      { uci: "a", probability: 0.6 },
      { uci: "b", probability: 0.3 },
      { uci: "c", probability: 0.05 },
      { uci: "d", probability: 0.05 },
    ];
    expect(sampleMove(p, 1, () => 0.999)).toBe("b");
  });
});
