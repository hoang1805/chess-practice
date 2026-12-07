import { expect, test } from "vitest";
import { PositionEval } from "@/types/eval";
import { evalAfterMove } from "./evalAfterMove";

const before: PositionEval = {
  bestMove: "f3h4",
  lines: [
    { pv: ["f3h4", "g8f6", "h4f3"], cp: 900, depth: 18, multiPv: 1 },
    { pv: ["d2d3", "h4f2"], cp: 20, depth: 18, multiPv: 2 },
  ],
};

test("playing one of the engine's lines reuses that line (no new search needed)", () => {
  expect(evalAfterMove(before, "f3h4")).toEqual({
    bestMove: "g8f6",
    lines: [{ pv: ["g8f6", "h4f3"], cp: 900, depth: 17, multiPv: 1 }],
  });
  expect(evalAfterMove(before, "d2d3")?.lines[0]).toEqual({
    pv: ["h4f2"],
    cp: 20,
    depth: 17,
    multiPv: 1,
  });
});

test("other moves, or lines too short to continue, need a real search", () => {
  expect(evalAfterMove(before, "e1e2")).toBeUndefined();
  expect(
    evalAfterMove(
      { lines: [{ pv: ["f3h4"], cp: 900, depth: 18, multiPv: 1 }] },
      "f3h4"
    )
  ).toBeUndefined();
});

test("mate scores carry over", () => {
  const m: PositionEval = {
    lines: [{ pv: ["e1e8", "g8h7", "e8h8"], mate: 2, depth: 18, multiPv: 1 }],
  };
  expect(evalAfterMove(m, "e1e8")?.lines[0].mate).toBe(2);
});
