import { describe, expect, test } from "vitest";
import {
  toChesscom,
  chesscomToLichess,
  formatRating,
  lichessToChesscom,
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
    expect(formatRating(1600)).toBe(
      String(Math.round(lichessToChesscom(1600)))
    );
    expect(formatRating(1600)).not.toContain("~");
    expect(toChesscom(1600)).toBe(Math.round(lichessToChesscom(1600)));
  });
  test("below Lichess 800 the scale continues one-for-one (no 'dưới ~400')", () => {
    expect(toChesscom(700)).toBe(toChesscom(800) - 100);
    expect(toChesscom(400)).toBeLessThan(toChesscom(700));
    expect(formatRating(Number.NaN)).toBe(String(toChesscom(800)));
  });
  test("above 2800 it also continues one-for-one", () => {
    expect(toChesscom(2900)).toBe(toChesscom(2800) + 100);
  });
});

describe("updateRating", () => {
  test("K=40 while provisional, then 20", () => {
    expect(updateRating(800, 800, 1, 0)).toBe(820);
    expect(updateRating(800, 800, 1, 10)).toBe(810);
  });
  test("many losses never produce NaN or go non-positive", () => {
    let r = 800;
    for (let i = 0; i < 200; i++) r = updateRating(r, 550, 0, i);
    expect(Number.isFinite(r)).toBe(true);
    expect(r).toBeGreaterThan(0);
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
  test("recommendBot picks the closest internal elo", () => {
    expect(recommendBot(1170).label).toBe("800");
  });
});
