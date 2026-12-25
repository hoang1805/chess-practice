import { describe, expect, test } from "vitest";
import { PositionEval } from "@/types/eval";
import { createEvalQueue } from "./evalQueue";

const ev = (cp: number): PositionEval => ({
  lines: [{ pv: ["e2e4"], cp, depth: 18, multiPv: 1 }],
});

// A fake engine: each fen resolves when the test says so; records the order fens ran in.
const fakeEngine = () => {
  const ran: string[] = [];
  const pending = new Map<string, (e: PositionEval) => void>();
  const run = (fen: string) =>
    new Promise<PositionEval>((resolve) => {
      ran.push(fen);
      pending.set(fen, resolve);
    });
  const finish = async (fen: string, e: PositionEval = ev(10)) => {
    pending.get(fen)?.(e);
    await new Promise((r) => setTimeout(r, 0));
  };
  return { ran, run, finish };
};

describe("evalQueue", () => {
  test("one engine job at a time, results cached per position", async () => {
    const e = fakeEngine();
    const q = createEvalQueue(e.run);
    const a1 = q.request(["A"]);
    await e.finish("A");
    await a1;
    await q.request(["A"]);
    expect(e.ran).toEqual(["A"]);
  });

  test("a new request drops queued work nobody needs any more (e.g. after undo)", async () => {
    const e = fakeEngine();
    const q = createEvalQueue(e.run);
    q.prefetch("A"); // running
    q.prefetch("B"); // queued: position after the bot's reply
    const c = q.request(["C"]); // the player undid and played a new move
    await e.finish("A");
    await e.finish("C");
    expect(await c).toHaveLength(1);
    expect(e.ran).toEqual(["A", "C"]); // B never ran
  });

  test("requested positions run before prefetches", async () => {
    const e = fakeEngine();
    const q = createEvalQueue(e.run);
    q.prefetch("A");
    q.prefetch("P");
    const r = q.request(["A", "X"]);
    await e.finish("A");
    await e.finish("X");
    await r;
    expect(e.ran).toEqual(["A", "X"]);
  });

  test("an aborted (empty) evaluation is not cached", async () => {
    const e = fakeEngine();
    const q = createEvalQueue(e.run);
    const first = expect(q.request(["A"])).rejects.toThrow();
    await e.finish("A", { lines: [] });
    await first;
    const second = q.request(["A"]);
    await e.finish("A");
    await expect(second).resolves.toHaveLength(1);
  });

  test("a position asked for twice in one request is searched once", async () => {
    const e = fakeEngine();
    const q = createEvalQueue(e.run);
    const r = q.request(["A", "B", "B"]);
    await e.finish("A");
    await e.finish("B");
    expect(await r).toHaveLength(3);
    expect(e.ran).toEqual(["A", "B"]);
  });
});
