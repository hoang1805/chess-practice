import { Chess } from "chess.js";
import { Side } from "./clock";
import { GameResult } from "./storage";

export const playerResult = (
  game: Chess,
  playerColor: Side,
  endReason: "resign" | "timeout" | "error" | null,
  flaggedSide: Side | null
): GameResult => {
  if (endReason === "resign") return 0;
  if (endReason === "timeout") return flaggedSide === playerColor ? 0 : 1;
  if (game.isCheckmate()) return game.turn() === playerColor ? 0 : 1;
  return 0.5;
};

// Engine failures and practice games never change the rating.
export const shouldRecordRating = (
  mode: "rated" | "practice",
  endReason: "resign" | "timeout" | "error" | null,
  plies: number
): boolean => mode === "rated" && endReason !== "error" && plies > 0;
