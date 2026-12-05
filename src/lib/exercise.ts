import { Chess } from "chess.js";
import { Exercise } from "@/types/lesson";
import { applyUciMove } from "./bot";

export const checkExerciseMove = (
  ex: Exercise,
  step: number,
  fenBefore: string,
  uci: string
): "correct" | "wrong" => {
  if (uci === ex.solution[step]) return "correct";
  const isLastPlayerMove = step >= ex.solution.length - 1;
  if (ex.goal === "mate" && isLastPlayerMove) {
    const g = new Chess(fenBefore);
    try {
      applyUciMove(g, uci);
    } catch {
      return "wrong";
    }
    if (g.isCheckmate()) return "correct";
  }
  return "wrong";
};
