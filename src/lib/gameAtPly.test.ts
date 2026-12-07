import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { gameAtPly } from "./chess";

test("rewinds to any ply without touching the original game", () => {
  const g = new Chess();
  ["e4", "e5", "Nf3", "Nc6"].forEach((m) => g.move(m));
  expect(gameAtPly(g, 2).fen()).toBe(
    "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2"
  );
  expect(gameAtPly(g, 0).fen()).toBe(new Chess().fen());
  expect(gameAtPly(g, 2).history()).toEqual(["e4", "e5"]); // last-move highlight still works
  expect(g.history()).toHaveLength(4);
});

test("works for games that started from a custom position", () => {
  const start = "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1";
  const g = new Chess(start);
  g.move("O-O");
  g.move("O-O-O");
  expect(gameAtPly(g, 0).fen()).toBe(start);
  expect(gameAtPly(g, 1).history()).toEqual(["O-O"]);
});

test("out-of-range plies are clamped", () => {
  const g = new Chess();
  g.move("d4");
  expect(gameAtPly(g, 9).fen()).toBe(g.fen());
  expect(gameAtPly(g, -3).fen()).toBe(new Chess().fen());
});
