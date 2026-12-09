import { describe, expect, it } from "vitest";
import { OpeningCourse } from "@/types/openingCourse";
import { candidates, courseLines } from "./openingLines";

const m = (san: string) => ({ san, why: "giải thích đủ dài" });
const course: OpeningCourse = {
  id: "t",
  name: "Test",
  bookName: "x",
  side: "w",
  summary: "s",
  moves: ["e4", "e5", "Nf3", "Nc6", "Bc4"].map(m),
  plan: ["main plan"],
  variations: [
    {
      name: "…Nf6",
      branchAt: 3,
      moves: ["Nf6", "d3"].map(m),
      plan: ["var plan"],
    },
  ],
};

describe("courseLines", () => {
  it("main line first, variations as full lines from move 1", () => {
    const lines = courseLines(course);
    expect(lines.map((l) => l.name)).toEqual(["Chính", "…Nf6"]);
    expect(lines[1].moves.map((x) => x.san)).toEqual([
      "e4",
      "e5",
      "Nf3",
      "Nf6",
      "d3",
    ]);
    expect(lines[1].plan).toEqual(["var plan"]);
  });
});

describe("candidates", () => {
  const lines = courseLines(course);
  it("both lines are open before the branch", () => {
    expect(candidates(lines, ["e4", "e5", "Nf3"])).toHaveLength(2);
  });
  it("only the variation after its move", () => {
    expect(
      candidates(lines, ["e4", "e5", "Nf3", "Nf6"]).map((l) => l.name)
    ).toEqual(["…Nf6"]);
  });
  it("a finished line is still a candidate (so the trainer knows which one ended)", () => {
    expect(
      candidates(lines, ["e4", "e5", "Nf3", "Nc6", "Bc4"]).map((l) => l.name)
    ).toEqual(["Chính"]);
  });
});
