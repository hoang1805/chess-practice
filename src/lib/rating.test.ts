import { describe, expect, test } from "vitest";
import {
  MAX_RD,
  MIN_RD,
  chesscomToLichess,
  lichessToChesscom,
  rdAfterIdle,
  toChesscom,
  updateRating,
} from "./rating";
import { BOTS, recommendBot } from "@/data/bots";

describe("rating conversion", () => {
  test("lichess → chess.com matches the lucb3 curve", () => {
    expect(lichessToChesscom(1000)).toBeCloseTo(618, -1);
    expect(lichessToChesscom(1600)).toBeCloseTo(1323, -1);
    expect(lichessToChesscom(2000)).toBeCloseTo(1875, -1);
  });
  test("chess.com → lichess", () => {
    expect(chesscomToLichess(1000)).toBeCloseTo(1352, -1);
  });
  test("ratings show as exact whole numbers on the chess.com scale", () => {
    expect(toChesscom(1600)).toBe(Math.round(lichessToChesscom(1600)));
  });
  test("below Lichess 800 the scale continues one-for-one (no 'dưới ~400')", () => {
    expect(toChesscom(700)).toBe(toChesscom(800) - 100);
    expect(toChesscom(400)).toBeLessThan(toChesscom(700));
    expect(toChesscom(Number.NaN)).toBe(toChesscom(800));
  });
  test("above 2800 it also continues one-for-one", () => {
    expect(toChesscom(2900)).toBe(toChesscom(2800) + 100);
  });
});

describe("Glicko rating (as chess.com uses)", () => {
  const fresh = { rating: 800, rd: MAX_RD };

  test("Glickman's first example opponent, worked by hand", () => {
    // r=1500 RD=200 beats 1400 (RD 30): g=0.9955, E=0.639, so +63.5
    const r = updateRating({ rating: 1500, rd: 200 }, 1400, 1, 30);
    expect(r.rating).toBe(1563);
    expect(Math.round(r.rd)).toBe(175);
  });
  test("new players swing a lot, settled players about ±8 against an equal", () => {
    expect(updateRating(fresh, 800, 1).rating - 800).toBeGreaterThan(140);
    expect(updateRating({ rating: 800, rd: MIN_RD }, 800, 1).rating).toBe(808);
    expect(updateRating({ rating: 800, rd: MIN_RD }, 800, 0).rating).toBe(792);
  });
  test("same size of swings as a real chess.com account (800 → 431 after 4 losses)", () => {
    let p = fresh;
    for (let i = 0; i < 4; i++) p = updateRating(p, p.rating, 0);
    // Its opponents' ratings are unknown, so equals are assumed: only the size can be checked.
    expect(Math.abs(p.rating - 431)).toBeLessThan(100);
  });
  test("beating a stronger bot gains more than beating a weaker one", () => {
    const p = { rating: 800, rd: 80 };
    expect(updateRating(p, 1200, 1).rating).toBeGreaterThan(
      updateRating(p, 400, 1).rating
    );
  });
  test("confidence grows with games, never past the floor, and fades when idle", () => {
    let p = fresh;
    for (let i = 0; i < 300; i++) p = updateRating(p, 800, i % 2 ? 1 : 0);
    expect(p.rd).toBe(MIN_RD);
    expect(rdAfterIdle(MIN_RD, 0)).toBe(MIN_RD);
    expect(rdAfterIdle(MIN_RD, 365 * 86400_000)).toBeGreaterThan(120);
    expect(rdAfterIdle(300, 1e15)).toBe(MAX_RD);
    expect(rdAfterIdle(MIN_RD, Number.NaN)).toBe(MIN_RD);
  });
  test("never below 100", () => {
    let p = fresh;
    for (let i = 0; i < 200; i++) p = updateRating(p, 200, 0);
    expect(p.rating).toBe(100);
  });
});

describe("bots", () => {
  test("ladder labels in order", () => {
    expect(BOTS.map((b) => b.label)).toEqual([
      "200",
      "400",
      "600",
      "800",
      "1000",
      "1200",
      "1400",
      "1600",
      "1800",
      "2000",
      "2200",
      "2500",
    ]);
    expect(BOTS.map((b) => b.elo)).toEqual([
      550, 800, 979, 1165, 1352, 1518, 1659, 1793, 1938, 2100, 2200, 2500,
    ]);
  });
  test("each bot has its chess.com rating as a number", () => {
    expect(BOTS.map((b) => b.rating)).toEqual([
      200, 400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2500,
    ]);
  });
  test("recommendBot picks the closest chess.com rating", () => {
    expect(recommendBot(790).label).toBe("800");
  });
});
