import { ceilsNumber } from "@/lib/math";
import { EstimatedElo, PositionEval } from "@/types/eval";

export const computeEstimatedElo = (
  positions: PositionEval[],
  whiteElo?: number,
  blackElo?: number
): EstimatedElo | undefined => {
  if (positions.length < 2) {
    return undefined;
  }

  const cpl = getPlayersAverageCpl(positions);
  const estimate = (side: "w" | "b", own?: number, opponent?: number) => {
    // Without any known rating, only undecided moves are trusted (else a weak opponent's early
    // blunder inflates everything). With one, fall back to all moves and stay near that rating.
    if (own === undefined && opponent === undefined) {
      const c = cpl[side].undecided;
      return c === undefined ? undefined : Math.round(eloFromCpl(c));
    }
    const c = cpl[side].undecided ?? cpl[side].all;
    if (c === undefined) return undefined;
    const mine = own ?? opponent!;
    const theirs = opponent ?? own!;
    const anchor = (1 - OPPONENT_WEIGHT) * mine + OPPONENT_WEIGHT * theirs;
    return Math.round(
      ceilsNumber(
        (anchor + eloFromCpl(c)) / 2,
        Math.max(100, mine - MAX_SWING),
        mine + MAX_SWING
      )
    );
  };

  return {
    white: estimate("w", whiteElo || undefined, blackElo || undefined),
    black: estimate("b", blackElo || undefined, whiteElo || undefined),
  };
};

// chess.com publishes no formula. What it says or players measured, and this follows:
// - it averages out near your real rating (support article);
// - moving both players' ratings by 1000 moves the estimate about 500, and the opponent's rating
//   counts about three times as much as your own (forum measurements).
const OPPONENT_WEIGHT = 0.75;
// One game says only so much: an anchored estimate stays within this distance of the rating.
const MAX_SWING = 400;

// Measured, not guessed: 410 equal-rated games between Maia at 200–2000 (chess.com scale),
// scored by Stockfish; fitted on the average log centipawn loss per level.
const FIT_SCALE = 1868;
const FIT_CPL = 112.7;
const eloFromCpl = (averageCpl: number) =>
  ceilsNumber(
    FIT_SCALE * Math.log(FIT_CPL / Math.max(averageCpl, 10)),
    100,
    3200
  );

const getPositionCp = (position: PositionEval): number => {
  const line = position.lines[0];

  if (line.cp !== undefined) {
    return ceilsNumber(line.cp, -1000, 1000);
  }

  if (line.mate !== undefined) {
    return ceilsNumber(line.mate * Infinity, -1000, 1000);
  }

  throw new Error("No cp or mate in line");
};

// Only moves played while the game was still undecided say something about skill: once one side
// is clearly winning (e.g. a weak bot hung its queen), scores sit at the ±1000 cap and errors vanish.
const DECIDED_CP = 300;
const MIN_COUNTED_MOVES = 10;
// Fewer moves than this say nothing about a player, whatever the anchor.
const MIN_MOVES_ANCHORED = 5;

type SideCpl = { undecided?: number; all?: number };

const getPlayersAverageCpl = (
  positions: PositionEval[]
): { w: SideCpl; b: SideCpl } => {
  let previousCp = getPositionCp(positions[0]);
  const loss = { w: 0, b: 0 };
  const count = { w: 0, b: 0 };
  const lossAll = { w: 0, b: 0 };
  const countAll = { w: 0, b: 0 };

  positions.slice(1).forEach((position, index) => {
    const cp = getPositionCp(position);
    const side = index % 2 === 0 ? "w" : "b";
    const drop = Math.min(
      Math.max(side === "w" ? previousCp - cp : cp - previousCp, 0),
      1000
    );
    lossAll[side] += drop;
    countAll[side]++;
    if (Math.abs(previousCp) < DECIDED_CP) {
      loss[side] += drop;
      count[side]++;
    }
    previousCp = cp;
  });

  const side = (k: "w" | "b"): SideCpl => ({
    undecided: count[k] >= MIN_COUNTED_MOVES ? loss[k] / count[k] : undefined,
    all:
      countAll[k] >= MIN_MOVES_ANCHORED ? lossAll[k] / countAll[k] : undefined,
  });
  return { w: side("w"), b: side("b") };
};
