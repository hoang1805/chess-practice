export type CourseMove = { san: string; why: string };

export type OpeningVariation = {
  name: string;
  /** Shares the main line's first `branchAt` plies; `moves[0]` is the opponent's different reply. */
  branchAt: number;
  moves: CourseMove[];
  /** "Mindset đánh tiếp": how to think once the line is over. */
  plan: string[];
};

export type OpeningCourse = {
  id: string;
  name: string;
  /** Part of the name in Chesskit's openings list that the line must pass through. */
  bookName: string;
  side: "w" | "b";
  summary: string;
  moves: CourseMove[];
  plan: string[];
  variations?: OpeningVariation[];
};
