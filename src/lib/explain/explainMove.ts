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
  /** Book opening name for this position, when known. */
  opening?: string;
};

export const VALUE: Record<string, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};
const BAD = [
  MoveClassification.Inaccuracy,
  MoveClassification.Mistake,
  MoveClassification.Miss,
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

export const hangingPiece = (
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
      // Truncated lines can overcount; keep the number consistent with the engine's own drop.
      const shown = Math.min(lost, Math.round(cpDrop / 100));
      out.push(
        `So với nước tốt nhất, nước này để mất khoảng ${shown} điểm quân.`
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

  if (i.classification === MoveClassification.Tricky)
    out.push(
      "Không phải nước tốt nhất, nhưng tạo bẫy hoặc đòn đe dọa khiến đối thủ khó đáp đúng."
    );
  if (!bad)
    out.push(...describeMove(afterMove, mover, i.classification, i.opening));

  const quiet = [MoveClassification.Opening, MoveClassification.Forced];
  if (
    !isBest &&
    !bad &&
    i.classification &&
    !quiet.includes(i.classification)
  ) {
    const san = playLine(new Chess(i.fenBefore), [bestMove])[0];
    if (san) out.push(`Engine chọn ${san}.`);
  }

  if (!mateSentence && reply.mate === undefined && reply.cp !== undefined) {
    const cp = reply.cp; // White-relative
    out.push(
      Math.abs(cp) < 50
        ? "Đánh giá: Thế cờ gần như cân bằng."
        : `Đánh giá: ${cp > 0 ? "Trắng" : "Đen"} hơn khoảng ${(Math.abs(cp) / 100).toFixed(1)}.`
    );
  }

  return out;
};

// What the move does, stated only from facts chess.js can check (no engine claims).
const describeMove = (
  g: Chess,
  mover: Color,
  classification?: MoveClassification,
  opening?: string
): string[] => {
  const m = g.history({ verbose: true }).at(-1);
  if (!m) return [];
  const out: string[] = [];
  if (classification === MoveClassification.Opening) {
    out.push(`Nước theo lý thuyết khai cuộc${opening ? `: ${opening}` : ""}.`);
  }
  const backRank = mover === "w" ? "1" : "8";
  if (m.san.startsWith("O-O"))
    out.push("Nhập thành: đưa Vua vào nơi an toàn và đưa Xe vào trận.");
  else if (m.promotion) out.push(`Phong cấp thành ${PIECE_VI[m.promotion]}.`);
  else if (m.san.includes("+")) out.push("Chiếu Vua.");
  else if ((m.piece === "n" || m.piece === "b") && m.from[1] === backRank)
    out.push(`Phát triển ${PIECE_VI[m.piece]}.`);
  else if (
    m.piece === "p" &&
    ["d4", "e4", "d5", "e5"].includes(m.to) &&
    !m.captured
  )
    out.push("Tốt tranh giành trung tâm.");

  const target = attackedBy(g, mover, m.to, m.piece);
  if (target) out.push(`Tấn công ${PIECE_VI[target.type]} ở ${target.square}.`);
  return out;
};

// The most valuable enemy piece newly attacked by the piece on `from` that is undefended or worth more.
export const attackedBy = (
  g: Chess,
  mover: Color,
  from: string,
  piece: string
): { type: string; square: Square } | null => {
  const opp: Color = mover === "w" ? "b" : "w";
  let target: { type: string; square: Square } | null = null;
  for (const sq of g.board().flat()) {
    if (!sq || sq.color !== opp || sq.type === "k") continue;
    if (!g.attackers(sq.square, mover).includes(from as Square)) continue;
    const defended = g.attackers(sq.square, opp).length > 0;
    if (
      (defended && VALUE[sq.type] <= VALUE[piece]) ||
      (target && VALUE[target.type] >= VALUE[sq.type])
    )
      continue;
    target = { type: sq.type, square: sq.square };
  }
  return target;
};
