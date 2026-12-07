import { PositionEval } from "@/types/eval";

// If the move is the first move of one of the engine's lines, the position after it is already
// evaluated by that line (scores are White-relative, so they carry over unchanged).
export const evalAfterMove = (
  before: PositionEval,
  uci: string
): PositionEval | undefined => {
  const line = before.lines.find((l) => l.pv[0] === uci && l.pv.length >= 2);
  if (!line) return undefined;
  return {
    bestMove: line.pv[1],
    lines: [
      { ...line, pv: line.pv.slice(1), depth: line.depth - 1, multiPv: 1 },
    ],
  };
};
