import { Chess } from "chess.js";
import { afterAll, describe, expect, test } from "vitest";
import { analyse, stopEngine } from "@/test/stockfishNode";
import { applyUciMove } from "@/lib/bot";
import { LESSONS } from "./index";

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const material = (g: Chess) =>
  g
    .board()
    .flat()
    .reduce(
      (s, sq) =>
        sq ? s + (sq.color === g.turn() ? 1 : -1) * VALUE[sq.type] : s,
      0
    );

afterAll(stopEngine);

describe.each(LESSONS.map((l) => [l.id, l] as const))(
  "lesson %s",
  (_id, lesson) => {
    test("every FEN is valid", () => {
      for (const s of lesson.sections) {
        if (s.fen) expect(() => new Chess(s.fen)).not.toThrow();
        if (s.exercise) expect(() => new Chess(s.exercise!.fen)).not.toThrow();
      }
    });

    test("every exercise solution is legal", () => {
      for (const s of lesson.sections) {
        if (!s.exercise) continue;
        const g = new Chess(s.exercise.fen);
        for (const m of s.exercise.solution)
          expect(
            () => applyUciMove(g, m),
            `${s.exercise.fen} ${m}`
          ).not.toThrow();
        if (s.exercise.goal === "mate") expect(g.isCheckmate()).toBe(true);
      }
    });

    test(
      "engine confirms mate and material exercises",
      { timeout: 120000 },
      async () => {
        for (const s of lesson.sections) {
          const ex = s.exercise;
          // In the pieces course every exercise has one best move, goal or not.
          if (!ex || (!ex.goal && lesson.course !== "pieces")) continue;
          const a = await analyse(ex.fen);
          expect(a.bestmove, `best move for ${ex.fen}`).toBe(ex.solution[0]);
          if (ex.goal === "mate")
            expect(a.mate, `mate for ${ex.fen}`).toBe(ex.mateIn);
          if (ex.goal === "winMaterial") {
            const staticBalance = material(new Chess(ex.fen));
            // A forced mate also counts as winning material.
            if (a.mate === undefined) {
              expect(a.cp!, `gain for ${ex.fen}`).toBeGreaterThanOrEqual(
                100 * (staticBalance + ex.minGain!) - 50
              );
            } else {
              expect(a.mate).toBeGreaterThan(0);
            }
          }
        }
      }
    );
  }
);

describe("text-only diagram claims are confirmed by the engine", () => {
  const claims = LESSONS.flatMap((l) =>
    l.sections.filter((s) => s.claim && s.fen)
  );
  test("the endgame diagrams carry claims", () => {
    expect(claims.length).toBeGreaterThanOrEqual(2);
  });
  test("each claimed winner is winning", { timeout: 120000 }, async () => {
    for (const s of claims) {
      const a = await analyse(s.fen!);
      const toMove = new Chess(s.fen!).turn();
      const whitePov = (x: number) => (toMove === "w" ? x : -x);
      const winner = s.claim === "whiteWins" ? 1 : -1;
      if (a.mate !== undefined)
        expect(Math.sign(whitePov(a.mate)), s.fen).toBe(winner);
      else expect(whitePov(a.cp!) * winner, s.fen).toBeGreaterThanOrEqual(300);
    }
  });
});

describe("notation lesson", () => {
  const lesson = LESSONS.find((l) => l.id === "ky-hieu");
  test("exists in the rules course, right after the board lesson", () => {
    const rules = LESSONS.filter((l) => l.course === "rules").map((l) => l.id);
    expect(rules.indexOf("ky-hieu")).toBe(rules.indexOf("ban-co") + 1);
  });
  test("each exercise's prompt shows exactly the notation of its answer", () => {
    const exercises = lesson!.sections.flatMap((s) =>
      s.exercise ? [s.exercise] : []
    );
    expect(exercises.length).toBeGreaterThanOrEqual(8);
    for (const ex of exercises) {
      const san = applyUciMove(new Chess(ex.fen), ex.solution[0]).san;
      expect(ex.prompt, ex.fen).toContain(san);
    }
  });
});
