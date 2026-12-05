import { Chess, Color, Square } from "chess.js";
import { MoveClassification } from "@/types/enums";
import { LineEval, PositionEval } from "@/types/eval";
import { CLASSIFICATION_VI, PIECE_VI } from "./labels";

export type ExplainInput = {
  fenBefore: string;
  uci: string;
  before: PositionEval;
  after: PositionEval;
  classification?: MoveClassification;
};

const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const BAD = [
  MoveClassification.Inaccuracy,
  MoveClassification.Mistake,
  MoveClassification.Blunder,
];
const GOOD = [MoveClassification.Best, MoveClassification.Excellent];

const move = (g: Chess, uci: string) =>
  g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });

// Plays as many moves as are legal; returns the SANs played.
const playLine = (g: Chess, ucis: string[]): string[] => {
  const sans: string[] = [];
  for (const u of ucis) {
    try {
      sans.push(move(g, u).san);
    } catch {
      break;
    }
  }
  return sans;
};

const materialFor = (g: Chess, color: Color): number =>
  g
    .board()
    .flat()
    .reduce(
      (sum, sq) =>
        sq ? sum + (sq.color === color ? 1 : -1) * VALUE[sq.type] : sum,
      0
    );

const hangingPiece = (
  g: Chess,
  color: Color
): { type: string; square: Square } | null => {
  const opp: Color = color === "w" ? "b" : "w";
  let worst: { type: string; square: Square } | null = null;
  for (const sq of g.board().flat()) {
    if (!sq || sq.color !== color || VALUE[sq.type] < 3) continue;
    const attackers = g.attackers(sq.square, opp);
    if (!attackers.length) continue;
    const defended = g.attackers(sq.square, color).length > 0;
    const cheapest = Math.min(
      ...attackers.map(
        (a) => VALUE[g.get(a)!.type] || (defended ? Infinity : 0)
      )
    );
    const hanging = !defended
      ? cheapest !== Infinity
      : cheapest < VALUE[sq.type];
    if (hanging && (!worst || VALUE[sq.type] > VALUE[worst.type])) {
      worst = { type: sq.type, square: sq.square };
    }
  }
  return worst;
};

export const explainMove = (i: ExplainInput): string[] => {
  const out: string[] = [];
  if (i.classification) out.push(`${CLASSIFICATION_VI[i.classification]}.`);

  const best: LineEval | undefined = i.before.lines[0];
  const reply: LineEval | undefined = i.after.lines[0];
  if (!best?.pv.length || !reply) return out;

  const mover = new Chess(i.fenBefore).turn();
  const sign = mover === "w" ? 1 : -1; // scores are White-relative
  const bestMove = i.before.bestMove || best.pv[0];
  const isBest = i.uci === bestMove;
  const bad = !!i.classification && BAD.includes(i.classification);

  const afterMove = new Chess(i.fenBefore);
  let captured: string | undefined;
  try {
    captured = move(afterMove, i.uci).captured;
  } catch {
    return out;
  }
  // A different mating move, or a slower route to a forced mate, is not a "missed" mate.
  const stillMating =
    afterMove.isCheckmate() ||
    (reply.mate !== undefined && reply.mate * sign > 0);

  let mateSentence = false;
  if (
    best.mate !== undefined &&
    best.mate * sign > 0 &&
    !isBest &&
    !stillMating
  ) {
    const n = best.mate * sign;
    const sans = playLine(new Chess(i.fenBefore), best.pv.slice(0, 2 * n - 1));
    out.push(`Nước này bỏ lỡ chiếu hết sau ${n} nước: ${sans.join(" ")}.`);
    mateSentence = true;
  }
  if (reply.mate !== undefined && reply.mate * sign < 0) {
    out.push(`Nước này cho đối thủ chiếu hết sau ${-reply.mate * sign} nước.`);
    mateSentence = true;
  }

  if (bad) {
    const h = hangingPiece(afterMove, mover);
    if (h) out.push(`${PIECE_VI[h.type]} ở ${h.square} đang bị treo.`);
  }

  if (!mateSentence && best.cp !== undefined && reply.cp !== undefined) {
    const bestLine = new Chess(i.fenBefore);
    playLine(bestLine, best.pv.slice(0, 4));
    const playedLine = new Chess(afterMove.fen());
    playLine(playedLine, reply.pv.slice(0, 3));
    const lost = materialFor(bestLine, mover) - materialFor(playedLine, mover);
    const cpDrop = (best.cp - reply.cp) * sign;
    // Truncated lines can stop mid-exchange; only claim material the engine score agrees with.
    if (lost >= 3 && cpDrop >= 200) {
      out.push(
        `So với nước tốt nhất, nước này để mất khoảng ${lost} điểm quân.`
      );
    }
  }

  if (!isBest && bad) {
    const sans = playLine(new Chess(i.fenBefore), best.pv.slice(0, 3));
    if (sans.length) {
      out.push(
        `Nước tốt hơn: ${sans[0]}${sans.length > 1 ? `, ví dụ ${sans.join(" ")}` : ""}.`
      );
    }
  }

  if (captured && i.classification && GOOD.includes(i.classification)) {
    out.push(`Ăn ${PIECE_VI[captured]} đúng lúc.`);
  }

  return out;
};
