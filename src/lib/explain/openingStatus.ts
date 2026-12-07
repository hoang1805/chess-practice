import { Chess } from "chess.js";
import { OPENING_COURSES } from "@/data/openingCourse";
import { openings } from "@/data/openings";

const NAMES = new Map(openings.map((o) => [o.fen, o.name]));

// The opening being played, and a notice when the game has just left a learned course.
export const openingStatus = (
  sans: string[],
  playerColor: "w" | "b"
): { name?: string; offCourse?: string } => {
  const g = new Chess();
  let name: string | undefined;
  for (const s of sans) {
    try {
      g.move(s);
    } catch {
      break;
    }
    name = NAMES.get(g.fen().split(" ")[0]) ?? name;
  }

  const matched = OPENING_COURSES.map((course) => {
    let k = 0;
    while (
      k < sans.length &&
      k < course.moves.length &&
      sans[k] === course.moves[k].san
    )
      k++;
    return { course, k };
  });
  if (matched.some((m) => m.k === sans.length)) return { name }; // still on a course

  const best = matched
    .filter(({ course, k }) => k >= 2 && k < course.moves.length)
    .sort(
      (a, b) =>
        b.k - a.k ||
        Number(b.course.side === playerColor) -
          Number(a.course.side === playerColor)
    )[0];
  // Shown for the deviation and the next 4 plies, then it is old news.
  if (!best || sans.length - best.k > 5) return { name };

  const { course, k } = best;
  const played = sans[k];
  const expected = course.moves[k].san;
  const mover = k % 2 === 0 ? "w" : "b";
  const offCourse =
    mover === playerColor
      ? `Bạn đi ${played}, còn bài ${course.name} dạy ${expected}.`
      : `Đối thủ đi ${played} thay vì ${expected} như trong bài ${course.name}. Bấm «Nên làm gì?» để xem nên làm gì tiếp.`;
  return { name, offCourse };
};
