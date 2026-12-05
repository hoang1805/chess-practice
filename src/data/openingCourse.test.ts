import { Chess } from "chess.js";
import { describe, expect, test } from "vitest";
import { openings } from "./openings";
import { OPENING_COURSES } from "./openingCourse";

const named = new Map(openings.map((o) => [o.fen, o.name]));

describe.each(OPENING_COURSES.map((c) => [c.id, c] as const))(
  "opening %s",
  (_id, course) => {
    test("all moves are legal from the start position", () => {
      const g = new Chess();
      for (const m of course.moves)
        expect(() => g.move(m.san), m.san).not.toThrow();
    });

    test("the line passes through the named book position", () => {
      const g = new Chess();
      const names = course.moves.map((m) => {
        g.move(m.san);
        return named.get(g.fen().split(" ")[0]) ?? "";
      });
      expect(names.some((n) => n.includes(course.bookName))).toBe(true);
      // The line ends on a named position (theory, not an invented continuation).
      expect(names.at(-1)).not.toBe("");
    });

    test("explanations stay at the level of principles", () => {
      for (const m of course.moves) {
        expect(m.why).not.toMatch(/thắng|được tốt|được quân/i);
        expect(m.why.length).toBeGreaterThan(10);
      }
    });

    test("8 to 16 plies", () => {
      expect(course.moves.length).toBeGreaterThanOrEqual(8);
      expect(course.moves.length).toBeLessThanOrEqual(16);
    });
  }
);
