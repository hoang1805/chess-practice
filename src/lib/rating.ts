// Rapid-rating conversion polynomials (x^7 … x^0) from lucb3,
// "Converting Chess.com to Lichess ratings: a new data-driven method" (Lichess blog).
const LICHESS_TO_CHESSCOM = [
  -1.5643446939104476e-19, 1.9181728962123964e-15, -9.604852714700698e-12,
  2.5310705975897389e-8, -3.7767766830985903e-5, 3.2037977111173628e-2,
  -1.3370078341728121e1, 2.2500120508668001e3,
];
const CHESSCOM_TO_LICHESS = [
  2.188199697721715e-19, -2.1952738887873693e-15, 8.877826440835283e-12,
  -1.8514468258153255e-8, 2.12073811916615e-5, -1.3266256211169091e-2,
  5.1118584788758685, -8.776270106321587e1,
];

const poly = (coeffs: number[], x: number) =>
  coeffs.reduce((acc, c) => acc * x + c, 0);

export const lichessToChesscom = (x: number): number =>
  poly(LICHESS_TO_CHESSCOM, x);

export const chesscomToLichess = (x: number): number =>
  poly(CHESSCOM_TO_LICHESS, x);

// The fitted curve only covers Lichess 800–2800; outside it, continue one-for-one from its ends.
const MIN_FIT = 800;
const MAX_FIT = 2800;

export const toChesscom = (lichess: number): number => {
  const x = Number.isFinite(lichess) ? lichess : MIN_FIT;
  if (x < MIN_FIT)
    return Math.round(lichessToChesscom(MIN_FIT) - (MIN_FIT - x));
  if (x > MAX_FIT)
    return Math.round(lichessToChesscom(MAX_FIT) + (x - MAX_FIT));
  return Math.round(lichessToChesscom(x));
};

export const formatRating = (lichess: number): string =>
  String(toChesscom(lichess));

export const updateRating = (
  rating: number,
  opponent: number,
  score: 0 | 0.5 | 1,
  ratedGamesPlayed: number
): number => {
  const k = ratedGamesPlayed < 10 ? 40 : 20;
  const expected = 1 / (1 + 10 ** ((opponent - rating) / 400));
  return Math.max(100, Math.round(rating + k * (score - expected)));
};
