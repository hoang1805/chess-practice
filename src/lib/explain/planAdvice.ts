import { Chess, Color, Move, PieceSymbol, Square } from "chess.js";
import { PositionEval } from "@/types/eval";
import { attackedBy, hangingPiece } from "./explainMove";
import { PIECE_VI } from "./labels";

const FILES = "abcdefgh";
const CENTER = ["d4", "e4", "d5", "e5"];

type Piece = { square: Square; type: PieceSymbol; color: Color };

const pieces = (g: Chess): Piece[] =>
  g
    .board()
    .flat()
    .filter((p): p is Piece => !!p);

const startSquares = (c: Color): [string, Square][] => {
  const r = c === "w" ? "1" : "8";
  return [
    ["n", `b${r}` as Square],
    ["n", `g${r}` as Square],
    ["b", `c${r}` as Square],
    ["b", `f${r}` as Square],
  ];
};

const undeveloped = (g: Chess, c: Color) =>
  startSquares(c).filter(([t, sq]) => {
    const p = g.get(sq);
    return p?.type === t && p.color === c;
  });

const canStillCastle = (g: Chess, c: Color) => {
  const k = g.get(`e${c === "w" ? "1" : "8"}` as Square);
  const rights = g.getCastlingRights(c);
  return k?.type === "k" && k.color === c && (rights.k || rights.q);
};

const isEndgame = (all: Piece[]) =>
  !all.some((p) => p.type === "q") &&
  (["w", "b"] as Color[]).every(
    (c) =>
      all.filter((p) => p.color === c && "nbr".includes(p.type)).length <= 2
  );

const passedPawn = (all: Piece[], c: Color): Square | undefined => {
  const dir = c === "w" ? 1 : -1;
  const passed = all.filter((p) => {
    if (p.type !== "p" || p.color !== c) return false;
    const f = FILES.indexOf(p.square[0]);
    const r = Number(p.square[1]);
    return !all.some(
      (e) =>
        e.type === "p" &&
        e.color !== c &&
        Math.abs(FILES.indexOf(e.square[0]) - f) <= 1 &&
        (Number(e.square[1]) - r) * dir > 0
    );
  });
  // The most advanced one.
  return passed.sort(
    (a, b) => (Number(b.square[1]) - Number(a.square[1])) * dir
  )[0]?.square;
};

export const purpose = (g: Chess, m: Move): string | undefined => {
  if (m.san.startsWith("O-O")) return "nhập thành";
  if (m.captured) return `ăn ${PIECE_VI[m.captured]}`;
  if (m.san.includes("+")) return "chiếu";
  const back = m.color === "w" ? "1" : "8";
  if ((m.piece === "n" || m.piece === "b") && m.from[1] === back)
    return `ra ${PIECE_VI[m.piece]}`;
  if (m.piece === "p" && CENTER.includes(m.to)) return "tranh trung tâm";
  const t = attackedBy(g, m.color, m.to, m.piece);
  return t ? `tấn công ${PIECE_VI[t.type]} ở ${t.square}` : undefined;
};

export const enginePlan = (fen: string, pv: string[]): string | undefined => {
  const g = new Chess(fen);
  const parts: string[] = [];
  for (let i = 0; i < Math.min(pv.length, 5); i++) {
    let m: Move;
    try {
      m = g.move({
        from: pv[i].slice(0, 2),
        to: pv[i].slice(2, 4),
        promotion: pv[i][4],
      });
    } catch {
      break;
    }
    if (i % 2) continue; // opponent's reply
    const why = purpose(g, m);
    parts.push(why ? `${m.san} (${why})` : m.san);
  }
  return parts.length ? `Kế hoạch: ${parts.join(" → ")}` : undefined;
};

// What the side to move should aim for: danger, then opportunity, then a general plan, then the engine's plan.
export const planAdvice = (fen: string, evalPos?: PositionEval): string[] => {
  const g = new Chess(fen);
  const me = g.turn();
  const opp: Color = me === "w" ? "b" : "w";
  const sign = me === "w" ? 1 : -1; // engine scores are White-relative
  const line = evalPos?.lines[0];
  const mate = line?.mate !== undefined ? line.mate * sign : undefined;
  const all = pieces(g);

  const urgent: string[] = [];
  if (g.inCheck()) urgent.push("Bạn đang bị chiếu: phải xử lý ngay.");
  const mine = hangingPiece(g, me);
  if (mine)
    urgent.push(
      `${PIECE_VI[mine.type]} ở ${mine.square} đang bị treo, hãy bảo vệ hoặc di chuyển nó.`
    );
  if (mate !== undefined && mate < 0)
    urgent.push(`Cẩn thận: đối thủ có thể chiếu hết sau ${-mate} nước.`);
  if (mate !== undefined && mate > 0)
    urgent.push(`Bạn có đường chiếu hết sau ${mate} nước, hãy tìm nó!`);
  const theirs = hangingPiece(g, opp);
  if (theirs)
    urgent.push(
      `${PIECE_VI[theirs.type]} của đối thủ ở ${theirs.square} đang bị treo.`
    );

  const general: string[] = [];
  if (!urgent.length) {
    const fullmove = Number(fen.split(" ")[5] ?? 1);
    const raw = undeveloped(g, me);
    const castle = canStillCastle(g, me);
    if (isEndgame(all)) {
      general.push("Tàn cuộc: đưa Vua lên giữa bàn để tham chiến.");
      const pp = passedPawn(all, me);
      if (pp) general.push(`Đẩy Tốt thông ở ${pp}.`);
    } else if (fullmove < 12 && (raw.length || castle)) {
      if (raw.length)
        general.push(
          `Ra quân: ${raw.map(([t, sq]) => `${PIECE_VI[t]} ${sq}`).join(", ")} vẫn chưa phát triển.`
        );
      if (castle) general.push("Nhập thành sớm để Vua an toàn.");
      if (
        !all.some(
          (p) => p.type === "p" && p.color === me && CENTER.includes(p.square)
        )
      )
        general.push(
          `Đưa Tốt vào trung tâm (${me === "w" ? "e4/d4" : "e5/d5"}).`
        );
    } else {
      if (castle) general.push("Nhập thành sớm để Vua an toàn.");
      const open = [...FILES].filter(
        (f) => !all.some((p) => p.type === "p" && p.square[0] === f)
      );
      const rooks = all.filter((p) => p.type === "r" && p.color === me);
      if (
        open.length &&
        rooks.length &&
        !rooks.some((r) => open.includes(r.square[0]))
      )
        general.push(`Đưa Xe lên cột mở ${open[0]}.`);
      const stuck = all
        .filter((p) => p.color === me && "nbrq".includes(p.type))
        .map((p) => ({ p, n: g.moves({ square: p.square }).length }))
        .sort((a, b) => a.n - b.n)[0];
      if (stuck && stuck.n <= 2)
        general.push(
          `${PIECE_VI[stuck.p.type]} ở ${stuck.p.square} đang bị kẹt (${stuck.n ? `chỉ còn ${stuck.n} nước đi` : "không đi được nước nào"}), tìm chỗ tốt hơn cho nó.`
        );
    }
  }

  const plan = line?.pv.length ? enginePlan(fen, line.pv) : undefined;
  // Keep room for the engine plan: it is what turns the checklist into moves.
  const lines = [...urgent, ...general].slice(0, plan ? 4 : 5);
  return plan ? [...lines, plan] : lines;
};
