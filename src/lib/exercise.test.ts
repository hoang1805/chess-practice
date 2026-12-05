import { expect, test } from "vitest";
import { checkExerciseMove } from "./exercise";

const mateEx = {
  fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
  solution: ["e1e8"],
  goal: "mate" as const,
  mateIn: 1,
  prompt: "",
};

test("expected move is correct", () => {
  expect(checkExerciseMove(mateEx, 0, mateEx.fen, "e1e8")).toBe("correct");
});
test("other moves are wrong", () => {
  expect(checkExerciseMove(mateEx, 0, mateEx.fen, "e1e7")).toBe("wrong");
});
test("a different mating move on the last step is accepted", () => {
  const ex = {
    fen: "k7/8/1K6/8/8/8/8/2R4R w - - 0 1",
    solution: ["c1c8"],
    goal: "mate" as const,
    mateIn: 1,
    prompt: "",
  };
  expect(checkExerciseMove(ex, 0, ex.fen, "h1h8")).toBe("correct");
});
