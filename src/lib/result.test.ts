import { Chess } from "chess.js";
import { expect, test } from "vitest";
import { playerResult } from "./result";

const foolsMate =
  "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3";

test("checkmate: win or loss depending on side", () => {
  expect(playerResult(new Chess(foolsMate), "b", null, null)).toBe(1);
  expect(playerResult(new Chess(foolsMate), "w", null, null)).toBe(0);
});
test("draws score half", () => {
  expect(
    playerResult(new Chess("8/8/8/8/8/8/k7/7K w - - 0 1"), "w", null, null)
  ).toBe(0.5);
});
test("resign is a loss", () => {
  expect(playerResult(new Chess(), "w", "resign", null)).toBe(0);
});
test("timeout: loser is the flagged side", () => {
  expect(playerResult(new Chess(), "w", "timeout", "w")).toBe(0);
  expect(playerResult(new Chess(), "w", "timeout", "b")).toBe(1);
});
