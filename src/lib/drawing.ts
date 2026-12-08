import { Square } from "chess.js";

// Arrows and marked squares drawn with the pencil (touch screens have no right click).
export type Drawing = {
  from?: Square;
  arrows: [Square, Square][];
  marks: Square[];
};

export const EMPTY_DRAWING: Drawing = { arrows: [], marks: [] };

export const drawTap = (
  { from, arrows, marks }: Drawing,
  sq: Square
): Drawing => {
  if (!from) return { from: sq, arrows, marks };
  if (from === sq)
    return {
      arrows,
      marks: marks.includes(sq)
        ? marks.filter((m) => m !== sq)
        : [...marks, sq],
    };
  const exists = arrows.some(([a, b]) => a === from && b === sq);
  return {
    arrows: exists
      ? arrows.filter(([a, b]) => !(a === from && b === sq))
      : [...arrows, [from, sq]],
    marks,
  };
};
