import { Chess, Color, Square } from "chess.js";
import { getIsPieceSacrifice, isSimplePieceRecapture } from "@/lib/chess";
import { VALUE } from "@/lib/explain/explainMove";
import { PolicyEntry } from "@/lib/maia/maiaClient";
import { toLichess } from "@/lib/rating";
import { MoveClassification } from "@/types/enums";
import { PositionEval } from "@/types/eval";
import { getLineWinPercentage } from "./winPercentage";

type Threat = "sacrifice" | "mate" | "fork";

const other = (c: Color): Color => (c === "w" ? "b" : "w");

// Would the mover mate next move if the opponent did nothing?
const threatensMate = (g: Chess): boolean => {
  if (g.inCheck()) return false; // a check must be answered, so there is nothing to ignore
  const f = g.fen().split(" ");
  f[1] = other(g.turn());
  f[3] = "-";
  try {
    return new Chess(f.join(" ")).moves().some((san) => san.endsWith("#"));
  } catch {
    return false;
  }
};

// Pieces the one on `from` really attacks: the king, anything worth more, or an undefended piece.
const targets = (g: Chess, mover: Color, from: Square, value: number) =>
  g
    .board()
    .flat()
    .filter(
      (p) =>
        p &&
        p.color !== mover &&
        p.type !== "p" &&
        g.attackers(p.square, mover).includes(from) &&
        (p.type === "k" ||
          VALUE[p.type] > value ||
          !g.attackers(p.square, other(mover)).length)
    ).length;

export const threatKinds = (
  fen: string,
  uci: string,
  replyPv: string[]
): Set<Threat> => {
  const kinds = new Set<Threat>();
  const before = new Chess(fen);
  const g = new Chess(fen);
  const m = g.move({
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci[4],
  });
  if (getIsPieceSacrifice(fen, uci, replyPv)) kinds.add("sacrifice");
  if (threatensMate(g)) kinds.add("mate");

  const value = VALUE[g.get(m.to)!.type];
  const takers = g.attackers(m.to, other(m.color));
  const safe =
    !takers.length ||
    (g.attackers(m.to, m.color).length > 0 &&
      takers.every(
        (s) => g.get(s)!.type === "k" || VALUE[g.get(s)!.type] >= value
      ));
  if (
    safe &&
    targets(g, m.color, m.to, value) >= 2 &&
    targets(before, m.color, m.from, value) < 2
  )
    kinds.add("fork");
  return kinds;
};

const isRetreat = (uci: string, mover: Color) =>
  (Number(uci[3]) - Number(uci[1])) * (mover === "w" ? 1 : -1) < 0;

// Below this chance the mover is lost and a threat hardly troubles the opponent (our addition).
const LOST = 10;
// A sacrifice is only a trap if the opponent has one good answer: the next best costs this much (our addition).
const NARROW = 10;

/**
 * chess.com's Tricky (Dec 2026): a Good move or Inaccuracy that puts the opponent in a hard spot. It is a
 * sacrifice or tactical threat most players at that rating wouldn't play, the best move is not the same
 * kind of threat, and it is neither a retreat nor a simple recapture.
 * `predict` is a human-move model (Maia); if it fails, the normal grade stays.
 */
export const markTricky = async (
  positions: PositionEval[],
  uciMoves: string[],
  fens: string[],
  predict: (fen: string, elo: number) => Promise<PolicyEntry[]>,
  ratings: { white?: number; black?: number }
): Promise<PositionEval[]> => {
  const out = [...positions];
  for (let i = 1; i < positions.length; i++) {
    const c = positions[i].moveClassification;
    if (c !== MoveClassification.Okay && c !== MoveClassification.Inaccuracy)
      continue;
    const fen = fens[i - 1];
    const uci = uciMoves[i - 1];
    const mover = fen.split(" ")[1] as Color;
    const win = (w: number) => (mover === "w" ? w : 100 - w);
    const [reply, second] = positions[i].lines;
    const best = positions[i - 1].lines[0];
    if (!best?.pv.length || win(getLineWinPercentage(reply)) < LOST) continue;
    if (isRetreat(uci, mover)) continue;
    if (i > 1 && isSimplePieceRecapture(fens[i - 2], [uciMoves[i - 2], uci]))
      continue;

    const kinds = threatKinds(fen, uci, reply.pv);
    if (
      !second ||
      win(getLineWinPercentage(second)) - win(getLineWinPercentage(reply)) <
        NARROW
    )
      kinds.delete("sacrifice");
    if (!kinds.size) continue;
    const bestKinds = threatKinds(fen, best.pv[0], best.pv.slice(1));
    if ([...kinds].every((k) => bestKinds.has(k))) continue;

    const rating = mover === "w" ? ratings.white : ratings.black;
    try {
      const policy = await predict(fen, toLichess(rating ?? 800));
      const p = policy.find((e) => e.uci === uci)?.probability ?? 0;
      if (p >= 0.5) continue; // "most players at your rating" would play it
    } catch {
      return out; // no player model: keep the normal grades
    }
    out[i] = { ...positions[i], moveClassification: MoveClassification.Tricky };
  }
  return out;
};
