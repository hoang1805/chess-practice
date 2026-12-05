export type OpeningCourse = {
  id: string;
  name: string;
  /** Part of the name in Chesskit's openings list that the line must pass through. */
  bookName: string;
  side: "w" | "b";
  summary: string;
  moves: { san: string; why: string }[];
};
