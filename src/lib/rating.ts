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

// The reverse, for models that think in Lichess ratings.
export const toLichess = (chesscom: number): number => {
  const lo = lichessToChesscom(MIN_FIT);
  if (chesscom < lo) return Math.round(MIN_FIT - (lo - chesscom));
  return Math.round(Math.min(chesscomToLichess(chesscom), MAX_FIT));
};

// chess.com rates with Glicko: how far a result moves you depends on how sure the system is (RD).
const Q = Math.LN10 / 400;
export const MAX_RD = 350; // brand-new player
// RD of a settled player: chosen so a win or loss against an equal is worth 8, as on chess.com.
export const MIN_RD = Math.sqrt(16 / Q);
export const MIN_RATING = 100;

const g = (rd: number) => 1 / Math.sqrt(1 + (3 * (Q * rd) ** 2) / Math.PI ** 2);

// Bots have a fixed strength, so their rating counts as settled.
export const updateRating = (
  player: { rating: number; rd: number },
  opponent: number,
  score: 0 | 0.5 | 1,
  opponentRd = MIN_RD
): { rating: number; rd: number } => {
  const gOpp = g(opponentRd);
  const expected = 1 / (1 + 10 ** ((-gOpp * (player.rating - opponent)) / 400));
  const variance =
    1 / (1 / player.rd ** 2 + (Q * gOpp) ** 2 * expected * (1 - expected));
  return {
    rating: Math.max(
      MIN_RATING,
      Math.round(player.rating + Q * variance * gOpp * (score - expected))
    ),
    rd: Math.max(MIN_RD, Math.sqrt(variance)),
  };
};

// Confidence fades while you don't play: RD² grows 0.04 a minute (constant quoted from chess.com's forum, 2009).
export const rdAfterIdle = (rd: number, idleMs: number): number =>
  Math.min(
    MAX_RD,
    Math.sqrt(rd ** 2 + 0.04 * (Math.max(0, idleMs || 0) / 60_000))
  );
