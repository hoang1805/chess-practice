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

  const { whiteCpl, blackCpl } = getPlayersAverageCpl(positions);

  return {
    white:
      whiteCpl === undefined
        ? undefined
        : getEloFromRatingAndCpl(whiteCpl, whiteElo ?? blackElo),
    black:
      blackCpl === undefined
        ? undefined
        : getEloFromRatingAndCpl(blackCpl, blackElo ?? whiteElo),
  };
};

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

const getPlayersAverageCpl = (
  positions: PositionEval[]
): { whiteCpl?: number; blackCpl?: number } => {
  let previousCp = getPositionCp(positions[0]);
  const loss = { w: 0, b: 0 };
  const count = { w: 0, b: 0 };

  positions.slice(1).forEach((position, index) => {
    const cp = getPositionCp(position);
    if (Math.abs(previousCp) < DECIDED_CP) {
      const side = index % 2 === 0 ? "w" : "b";
      const drop = side === "w" ? previousCp - cp : cp - previousCp;
      loss[side] += Math.min(Math.max(drop, 0), 1000);
      count[side]++;
    }
    previousCp = cp;
  });

  const avg = (side: "w" | "b") =>
    count[side] >= MIN_COUNTED_MOVES ? loss[side] / count[side] : undefined;
  return { whiteCpl: avg("w"), blackCpl: avg("b") };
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
