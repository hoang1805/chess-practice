import { Chess, Color, Move, Square } from "chess.js";
import { threatKinds } from "@/lib/engine/helpers/trickyMove";
import { LineEval, PositionEval } from "@/types/eval";
import { attackedBy, hangingPiece, VALUE } from "./explainMove";
import { PIECE_VI } from "./labels";
import { enginePlan, purpose } from "./planAdvice";

export type Intent = {
  /** What the opponent's last move is after. */
  intent: string;
  /** How to deal with it: the engine's move, explained by what it does about the threat. */
  solutions: string[];
  /** The threatened move, to draw on the board. */
  threat?: { from: Square; to: Square };
};

const params = (uci: string) => ({
  from: uci.slice(0, 2),
  to: uci.slice(2, 4),
  promotion: uci[4],
});

const tryMove = (fen: string, uci: string): { g: Chess; m: Move } | null => {
  const g = new Chess(fen);
  try {
    return { g, m: g.move(params(uci)) };
  } catch {
    return null;
  }
};

// The same position with the opponent to move again: whatever they'd play now is their threat.
// Undefined when you are in check (the check is the threat).
export const passFen = (fen: string): string | undefined => {
  const g = new Chess(fen);
  if (g.inCheck() || g.isGameOver()) return undefined;
  const f = fen.split(" ");
  f[1] = f[1] === "w" ? "b" : "w";
  f[3] = "-";
  const flipped = f.join(" ");
  try {
    return new Chess(flipped).isGameOver() ? undefined : flipped;
  } catch {
    return undefined;
  }
};

// A free move is always worth a little; from here on it is a real threat (centipawns).
const REAL_THREAT = 150;

const score = (l: LineEval, side: Color) => {
  const s = side === "w" ? 1 : -1;
  if (l.mate !== undefined) return l.mate * s > 0 ? 10_000 : -10_000;
  return (l.cp ?? 0) * s;
};

// How `uci` deals with the threatened move, from facts on the board only.
const howItHelps = (fen: string, uci: string, threat: Move): string => {
  const played = tryMove(fen, uci);
  if (!played) return "";
  const { g, m } = played;
  if (m.to === threat.from)
    return `ăn luôn ${PIECE_VI[threat.piece]} đang gây đe dọa`;
  if (m.from === threat.to)
    return `đưa ${PIECE_VI[m.piece]} khỏi chỗ bị tấn công`;
  if (g.inCheck()) return "chiếu trước để giành quyền chủ động";
  const again = tryMove(
    g.fen(),
    threat.from + threat.to + (threat.promotion ?? "")
  );
  if (!again) return "chặn không cho đối thủ đi nước đó";
  if (threat.san.endsWith("#") && !again.g.isCheckmate())
    return "phá thế chiếu hết: Vua đã có đường thoát hoặc có quân đỡ";
  const me = m.color;
  if (
    threat.captured &&
    g.attackers(threat.to, me).length >
      new Chess(fen).attackers(threat.to, me).length
  )
    return `bảo vệ thêm cho ${PIECE_VI[threat.captured]} ở ${threat.to}`;
  const hit = attackedBy(g, me, m.to, m.piece);
  if (hit && VALUE[hit.type] >= 3)
    return `phản công: tấn công lại ${PIECE_VI[hit.type]} ở ${hit.square}`;
  if (m.captured) return `ăn ${PIECE_VI[m.captured]} trước`;
  return "";
};

/**
 * `now` is the position after the opponent's move (you to move), `passed` the same position if you
 * could pass. Every sentence is a board fact or comes straight from the engine's lines.
 */
export const opponentIntent = (
  fenBefore: string,
  uci: string,
  now: PositionEval,
  passed?: PositionEval
): Intent | undefined => {
  const last = tryMove(fenBefore, uci);
  const line = now.lines[0];
  if (!last || !line?.pv.length) return undefined;
  const { g, m } = last;
  const fen = g.fen();
  const opp = m.color;
  const me = g.turn();
  const best = tryMove(fen, line.pv[0])!;
  if (!best) return undefined;
  const head = `Đối thủ đi ${m.san}`;

  const answers = (threat: Move): string[] =>
    now.lines
      // The second choice only when it is nearly as good.
      .filter((l, i) => i === 0 || score(line, me) - score(l, me) <= 60)
      .slice(0, 2)
      .flatMap((l, i) => {
        const mine = l.pv[0] && tryMove(fen, l.pv[0]);
        if (!mine) return [];
        const how = howItHelps(fen, l.pv[0], threat);
        return `${i ? "Hoặc" : "Cách giải quyết:"} ${mine.m.san}${how ? `: ${how}` : ""}.`;
      });

  const myMate =
    line.mate !== undefined && line.mate * (me === "w" ? 1 : -1) > 0
      ? Math.abs(line.mate)
      : Infinity;
  if (myMate <= 3)
    return {
      intent: `${head} nhưng để hở Vua: bạn chiếu hết được ${myMate === 1 ? "ngay" : `sau ${myMate} nước`}!`,
      solutions: [`Cơ hội: ${best.m.san}.`],
    };

  if (g.inCheck()) {
    const kind =
      best.m.piece === "k"
        ? "đưa Vua sang ô an toàn"
        : best.m.captured && best.m.to === m.to
          ? "ăn luôn quân đang chiếu"
          : "chặn đường chiếu";
    return {
      intent: `${head}: đang chiếu Vua bạn.`,
      solutions: [
        "Có 3 cách thoát chiếu: ăn quân chiếu, chặn đường, hoặc chạy Vua.",
        `Cách giải quyết: ${best.m.san}: ${kind}.`,
      ],
    };
  }

  // Taking back, when that is the best move or nearly so.
  const takeBack = now.lines
    .filter((l) => l.pv[0] && score(line, me) - score(l, me) <= 60)
    .map((l) => tryMove(fen, l.pv[0])?.m)
    .find((r) => m.captured && r?.to === m.to);
  const captured = m.captured && {
    intent: `${head}: vừa ăn ${PIECE_VI[m.captured]} của bạn.`,
    solutions: takeBack
      ? [
          `Cách giải quyết: ${takeBack.san}: ăn lại ${PIECE_VI[m.promotion ?? m.piece]}.`,
        ]
      : [],
  };
  if (captured && best.m.to === m.to) return captured;

  // Their move left something en prise and the engine takes it: say so before any threat.
  const gift = hangingPiece(g, opp);
  if (gift && best.m.to === gift.square && score(line, me) >= 100)
    return {
      intent: `${head} nhưng để treo ${PIECE_VI[gift.type]} ở ${gift.square}.`,
      solutions: [`Cơ hội: ${best.m.san}: ăn ${PIECE_VI[gift.type]}.`],
    };

  const reply = passed?.lines[0];
  const flipped = passFen(fen);
  const next =
    reply?.pv.length && flipped ? tryMove(flipped, reply.pv[0]) : null;
  if (reply && next && flipped) {
    const t = next.m;
    const threat = { from: t.from, to: t.to };
    const mate =
      reply.mate !== undefined && reply.mate * (opp === "w" ? 1 : -1) > 0
        ? Math.abs(reply.mate)
        : undefined;
    const alreadyMating =
      line.mate !== undefined && line.mate * (opp === "w" ? 1 : -1) > 0;
    if (mate && !alreadyMating)
      return {
        intent:
          mate === 1
            ? `${head}: đang dọa ${t.san} chiếu hết!`
            : `${head}: đang dọa ${t.san}, dẫn tới chiếu hết sau ${mate} nước.`,
        solutions: answers(t),
        threat,
      };
    const fork = threatKinds(flipped, reply.pv[0], []).has("fork");
    const quiet = !t.captured && !fork;
    if (
      score(reply, opp) - score(line, opp) >= REAL_THREAT &&
      !(quiet && captured)
    ) {
      const aim = purpose(next.g, t);
      const what = fork
        ? `đang dọa đòn chĩa đôi ${t.san}`
        : t.captured
          ? `đang dọa ${t.san} (ăn ${PIECE_VI[t.captured]} ở ${t.to})`
          : `muốn đi tiếp ${t.san}${aim ? ` để ${aim}` : ""}`;
      return { intent: `${head}: ${what}.`, solutions: answers(t), threat };
    }
  }

  const why = purpose(g, m);
  const plan = enginePlan(fen, line.pv);
  if (captured)
    return takeBack || !plan ? captured : { ...captured, solutions: [plan] };
  return {
    intent: `${head}${why ? ` để ${why}` : ""}${passed ? ". Chưa dọa gì lớn, bạn cứ theo kế hoạch của mình" : ""}.`,
    solutions: plan ? [plan] : [],
  };
};
