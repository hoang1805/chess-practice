import { Chess } from "chess.js";
import { afterAll, describe, expect, test } from "vitest";
import { courseLines } from "@/lib/openingLines";
import { analyse, stopEngine } from "@/test/stockfishNode";
import { openings } from "./openings";
import { OPENING_COURSES } from "./openingCourse";

const named = new Map(openings.map((o) => [o.fen, o.name]));
const BANNED = /thắng|được tốt|được quân/i;

// Same curve as the app's win percentage (Lichess).
const winPct = (a: { cp?: number; mate?: number }) =>
  a.mate !== undefined
    ? a.mate > 0
      ? 100
      : 0
    : 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * (a.cp ?? 0))) - 1);

// Ply of the last position on the line that the opening book names (0 = none).
const lastNamedPly = (moves: { san: string }[]) => {
  const g = new Chess();
  let last = 0;
  moves.forEach((m, i) => {
    g.move(m.san);
    if (named.has(g.fen().split(" ")[0])) last = i + 1;
  });
  return last;
};

const evalCache = new Map<string, Promise<number>>();
// Win % for the side to move.
const sideToMoveWin = (fen: string) => {
  if (!evalCache.has(fen)) evalCache.set(fen, analyse(fen, 12).then(winPct));
  return evalCache.get(fen)!;
};

afterAll(stopEngine);

describe.each(OPENING_COURSES.map((c) => [c.id, c] as const))(
  "opening %s",
  (_id, course) => {
    const lines = courseLines(course);

    test.each(lines.map((l) => [l.name, l] as const))(
      "line %s: legal, 8–18 plies, at most 10 plies past the last book position",
      (_name, line) => {
        const g = new Chess();
        line.moves.forEach((m) =>
          expect(() => g.move(m.san), m.san).not.toThrow()
        );
        expect(line.moves.length).toBeGreaterThanOrEqual(8);
        expect(line.moves.length).toBeLessThanOrEqual(18);
        expect(
          line.moves.length - lastNamedPly(line.moves)
        ).toBeLessThanOrEqual(10);
      }
    );

    test("the main line passes through the named book position", () => {
      const g = new Chess();
      const names = course.moves.map((m) => {
        g.move(m.san);
        return named.get(g.fen().split(" ")[0]) ?? "";
      });
      expect(names.some((n) => n.includes(course.bookName))).toBe(true);
    });

    test("variations branch on the opponent's move, with a different move", () => {
      for (const v of course.variations ?? []) {
        const moverAtBranch = v.branchAt % 2 === 0 ? "w" : "b";
        expect(moverAtBranch, v.name).not.toBe(course.side);
        expect(v.branchAt).toBeLessThan(course.moves.length);
        expect(v.moves[0].san, v.name).not.toBe(course.moves[v.branchAt].san);
      }
      const names = lines.map((l) => l.name);
      expect(new Set(names).size).toBe(names.length);
    });

    test("explanations and plans stay at the level of principles", () => {
      for (const l of lines) {
        expect(l.plan.length, `${l.name} plan`).toBeGreaterThanOrEqual(3);
        expect(l.plan.length, `${l.name} plan`).toBeLessThanOrEqual(4);
        for (const p of l.plan) expect(p).not.toMatch(BANNED);
        for (const m of l.moves) {
          expect(m.why).not.toMatch(BANNED);
          expect(m.why.length).toBeGreaterThan(10);
        }
      }
    });

    test(// Past the book, the opponent's moves are ours too: check both sides there.
    "Stockfish finds no player move (or post-book move) that loses 10% or more", async () => {
      for (const l of lines) {
        const g = new Chess();
        const bookEnd = lastNamedPly(l.moves);
        for (const [i, m] of l.moves.entries()) {
          const before = g.fen();
          g.move(m.san);
          if (new Chess(before).turn() !== course.side && i < bookEnd) continue;
          const loss =
            (await sideToMoveWin(before)) -
            (100 - (await sideToMoveWin(g.fen())));
          expect(loss, `${l.name}: ${m.san}`).toBeLessThan(10);
        }
      }
    }, 300_000);
  }
);
