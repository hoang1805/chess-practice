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
    const anchor = own ?? opponent;
    // Without any known rating, only undecided moves are trusted (else a weak opponent's early
    // blunder inflates everything). With one, fall back to all moves and stay near that rating.
    if (anchor === undefined) {
      const c = cpl[side].undecided;
      return c === undefined ? undefined : getEloFromRatingAndCpl(c, undefined);
    }
    const c = cpl[side].undecided ?? cpl[side].all;
    if (c === undefined) return undefined;
    return Math.round(
      ceilsNumber(
        getEloFromRatingAndCpl(c, anchor),
        anchor - MAX_SWING,
        anchor + MAX_SWING
      )
    );
  };

  return {
    white: estimate("w", whiteElo, blackElo),
    black: estimate("b", blackElo, whiteElo),
  };
};

// One game says only so much: an anchored estimate stays within this distance of the rating.
const MAX_SWING = 400;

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

// Source: https://lichess.org/forum/general-chess-discussion/how-to-estimate-your-elo-for-a-game-using-acpl-and-what-it-realistically-means
const getEloFromAverageCpl = (averageCpl: number) =>
  3100 * Math.exp(-0.01 * averageCpl);

const getAverageCplFromElo = (elo: number) =>
  -100 * Math.log(Math.min(elo, 3100) / 3100);

const getEloFromRatingAndCpl = (
  gameCpl: number,
  rating: number | undefined
): number => {
  const eloFromCpl = getEloFromAverageCpl(gameCpl);
  if (!rating) return eloFromCpl;

  const expectedCpl = getAverageCplFromElo(rating);
  const cplDiff = gameCpl - expectedCpl;
  if (cplDiff === 0) return eloFromCpl;

  if (cplDiff > 0) {
    return rating * Math.exp(-0.005 * cplDiff);
  } else {
    return rating / Math.exp(-0.005 * -cplDiff);
  }
};
