import { Chess } from "chess.js";
import { Side } from "./clock";
import { GameResult } from "./storage";

export const playerResult = (
  game: Chess,
  playerColor: Side,
  endReason: "resign" | "timeout" | null,
  flaggedSide: Side | null
): GameResult => {
  if (endReason === "resign") return 0;
  if (endReason === "timeout") return flaggedSide === playerColor ? 0 : 1;
  if (game.isCheckmate()) return game.turn() === playerColor ? 0 : 1;
  return 0.5;
};
