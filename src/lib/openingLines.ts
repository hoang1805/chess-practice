import { CourseMove, OpeningCourse } from "@/types/openingCourse";

export type Line = { name: string; moves: CourseMove[]; plan: string[] };

// Every line of a course written out from move 1: main line first, then variations.
export const courseLines = (course: OpeningCourse): Line[] => [
  { name: "Chính", moves: course.moves, plan: course.plan },
  ...(course.variations ?? []).map((v) => ({
    name: v.name,
    moves: [...course.moves.slice(0, v.branchAt), ...v.moves],
    plan: v.plan,
  })),
];

// Lines that agree with the moves played so far (a line that just ended still counts).
export const candidates = (lines: Line[], played: string[]): Line[] =>
  lines.filter(
    (l) =>
      l.moves.length >= played.length &&
      played.every((san, i) => l.moves[i].san === san)
  );
