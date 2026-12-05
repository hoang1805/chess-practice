export type Exercise = {
  fen: string;
  solution: string[]; // UCI, alternating sides, starting with the player
  goal?: "mate" | "winMaterial";
  mateIn?: number;
  minGain?: number; // pawns, for winMaterial
  prompt: string;
};

export type LessonSection = {
  text: string;
  fen?: string;
  arrows?: [string, string][];
  exercise?: Exercise;
  /** Text-only diagram whose stated winner the content test checks with Stockfish. */
  claim?: "whiteWins" | "blackWins";
};

export type Course = "rules" | "tactics" | "mindset" | "endgame";

export type Lesson = {
  id: string;
  course: Course;
  title: string;
  sections: LessonSection[];
};
