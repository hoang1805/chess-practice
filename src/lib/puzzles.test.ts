import { Chess } from "chess.js";
import { describe, expect, test } from "vitest";
import { PUZZLE_THEMES } from "@/data/puzzleThemes";
import { applyUciMove } from "./bot";
import {
  EMPTY_PROGRESS,
  nextPuzzle,
  PUZZLE_ROWS,
  recordPuzzle,
  toPuzzle,
} from "./puzzles";

describe("puzzle data", () => {
  test("every puzzle is legal, ends on the solver's move, and mates when it says so", () => {
    for (const row of PUZZLE_ROWS) {
      const p = toPuzzle(row);
      const g = new Chess(p.exercise.fen);
      const solver = g.turn();
      expect(p.exercise.solution.length % 2, p.id).toBe(1);
      p.exercise.solution.forEach((m, i) => {
        applyUciMove(g, m);
        if (i % 2 === 0) expect(m[4] ?? "q", p.id).toBe("q"); // the board auto-queens
      });
      expect(g.turn(), p.id).not.toBe(solver);
      if (p.exercise.goal === "mate") expect(g.isCheckmate(), p.id).toBe(true);
      for (const t of p.themes) expect(PUZZLE_THEMES, p.id).toHaveProperty(t);
    }
    expect(new Set(PUZZLE_ROWS.map((r) => r[0])).size).toBe(PUZZLE_ROWS.length);
  });
  test("every theme has enough puzzles, some for beginners", () => {
    for (const t of Object.keys(PUZZLE_THEMES)) {
      const rows = PUZZLE_ROWS.filter((r) => r[4].includes(t));
      expect(rows.length, t).toBeGreaterThanOrEqual(30);
      expect(rows.filter((r) => r[3] < 1200).length, t).toBeGreaterThanOrEqual(
        10
      );
    }
  });
});

describe("choosing and scoring", () => {
  test("offers unseen puzzles of the theme near the solver's rating", () => {
    const p = nextPuzzle(EMPTY_PROGRESS, "fork", undefined, () => 0.99)!;
    expect(p.themes).toContain("fork");
    expect(Math.abs(p.rating - EMPTY_PROGRESS.rating)).toBeLessThan(150);
    const seen = { ...EMPTY_PROGRESS, seen: [p.id] };
    for (let i = 0; i < 12; i++)
      expect(nextPuzzle(seen, "fork", undefined, () => i / 12)!.id).not.toBe(
        p.id
      );
  });
  test("a miss lowers the rating once and comes back for review until solved", () => {
    const p = nextPuzzle(EMPTY_PROGRESS, "pin", undefined, () => 0)!;
    const lost = recordPuzzle(EMPTY_PROGRESS, p, false);
    expect(lost.rating).toBeLessThan(800);
    expect(nextPuzzle(lost, "missed")!.id).toBe(p.id);
    const reviewed = recordPuzzle(lost, p, true);
    expect(reviewed.rating).toBe(lost.rating);
    expect(reviewed.missed).toEqual([]);
    expect(nextPuzzle(reviewed, "missed")).toBeUndefined();
  });
  test("a theme with everything seen still gives a puzzle", () => {
    const all = { ...EMPTY_PROGRESS, seen: PUZZLE_ROWS.map((r) => r[0]) };
    expect(nextPuzzle(all, "skewer")).toBeDefined();
  });
});
