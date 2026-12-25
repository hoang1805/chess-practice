import { describe, expect, test } from "vitest";
import { PositionEval } from "@/types/eval";
import { computeEstimatedElo } from "./estimateElo";

// White-relative scores, one per position (start position first).
const game = (cps: number[]): PositionEval[] =>
  cps.map((cp) => ({ lines: [{ pv: ["e2e4"], cp, depth: 18, multiPv: 1 }] }));

describe("computeEstimatedElo", () => {
  test("a weak bot's early blunder doesn't make the winner look like 1900+", () => {
    // Black blunders on move 1; afterwards White plays sloppily (-150 cp a move) while still winning.
    const cps = [20, 30, 900];
    for (let i = 0; i < 30; i++) cps.push(i % 2 === 0 ? 750 : 900);
    const est = computeEstimatedElo(game(cps));
    expect(est?.white).toBeUndefined(); // only decided positions → not enough evidence
  });

  test("moves in decided positions are ignored, balanced moves count", () => {
    const balanced: number[] = [];
    for (let i = 0; i < 40; i++) balanced.push(i % 2 === 0 ? 20 : -20); // ~40 cpl each side
    const est = computeEstimatedElo(game(balanced));
    expect(est?.white).toBeGreaterThan(1500);
    expect(est?.white).toBeLessThan(2300);
  });

  test("too few undecided moves for a side → no estimate for that side", () => {
    const est = computeEstimatedElo(game([20, 10, 30, 0, 25]));
    expect(est?.white).toBeUndefined();
    expect(est?.black).toBeUndefined();
  });

  // Every move loses `cpl` centipawns, around an even position.
  const steady = (cpl: number) =>
    game(Array.from({ length: 41 }, (_, i) => (i % 2 ? -cpl / 2 : cpl / 2)));

  test.each([
    [400, 91],
    [1000, 66],
    [1800, 43],
  ])("a typical game for a %i player is estimated near %i", (elo, cpl) => {
    const est = computeEstimatedElo(steady(cpl), elo, elo);
    expect(Math.abs(est!.white! - elo)).toBeLessThan(60);
    expect(Math.abs(est!.black! - elo)).toBeLessThan(60);
  });

  test("like chess.com: +1000 on both ratings adds about 500, mostly from the opponent's", () => {
    const e = (own: number, opp: number) =>
      computeEstimatedElo(steady(66), own, opp)!.white!;
    expect(e(1300, 1300) - e(1000, 1000)).toBe(150);
    expect(e(1000, 1300) - e(1000, 1000)).toBeGreaterThan(
      2 * (e(1300, 1000) - e(1000, 1000))
    );
  });
});

describe("computeEstimatedElo anchored on the players' ratings (own games)", () => {
  // Black (a 400 bot) blunders at once; White then coasts sloppily while winning.
  const lopsided = [20, 30, 900];
  for (let i = 0; i < 30; i++) lopsided.push(i % 2 === 0 ? 750 : 900);

  test("always gives an estimate, even when the game was decided early", () => {
    const est = computeEstimatedElo(game(lopsided), 400, 400);
    expect(est?.white).toBeDefined();
    expect(est?.black).toBeDefined();
  });

  test("never strays more than 400 from the player's rating", () => {
    const est = computeEstimatedElo(game(lopsided), 400, 400);
    expect(est!.white!).toBeLessThanOrEqual(800);
    expect(est!.white!).toBeGreaterThanOrEqual(0);
    const perfect = Array.from({ length: 40 }, () => 20);
    expect(computeEstimatedElo(game(perfect), 600, 400)!.white!).toBe(1000);
  });
});

test("a game of only a few moves gives no estimate, even with ratings", () => {
  const est = computeEstimatedElo(
    game([20, 25, 20, 30, 25, 30, 20, 25, 20]),
    400,
    400
  ); // 4 moves each
  expect(est?.white).toBeUndefined();
});
