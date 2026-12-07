import { Bot } from "@/data/bots";
import { ClockState, Side, TimeControl } from "./clock";
import { updateRating } from "./rating";

export type GameResult = 0 | 0.5 | 1;

export type Profile = {
  rating: number; // Lichess scale
  ratedGames: number;
  history: {
    date: string;
    rating: number;
    botId: string;
    result: GameResult;
    /** Per-game rating from move quality, chess.com scale (older `estimatedElo` values were inflated and are ignored). */
    gameRating?: number;
  }[];
};

export type ActiveGame = {
  botId: string;
  playerColor: Side;
  pgn: string;
  clock: ClockState;
  tc: TimeControl;
  mode: "rated" | "practice";
};

const PROFILE_KEY = "cp:profile";
const ACTIVE_KEY = "cp:active-game";

const read = <T>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

export const loadProfile = (): Profile =>
  read<Profile>(PROFILE_KEY) ?? { rating: 800, ratedGames: 0, history: [] };

export const saveProfile = (p: Profile) =>
  localStorage.setItem(PROFILE_KEY, JSON.stringify(p));

export const recordRatedResult = (
  p: Profile,
  bot: Bot,
  result: GameResult,
  gameRating?: number
): Profile => {
  const rating = updateRating(p.rating, bot.elo, result, p.ratedGames);
  return {
    rating,
    ratedGames: p.ratedGames + 1,
    history: [
      ...p.history,
      {
        date: new Date().toISOString(),
        rating,
        botId: bot.id,
        result,
        gameRating,
      },
    ],
  };
};

export const saveActiveGame = (g: ActiveGame | null) =>
  g
    ? localStorage.setItem(ACTIVE_KEY, JSON.stringify(g))
    : localStorage.removeItem(ACTIVE_KEY);

export const loadActiveGame = (): ActiveGame | null =>
  read<ActiveGame>(ACTIVE_KEY);

// Links the next review of a rated game to its history entry, so the per-game estimate is kept.
type PendingEstimate = { gameId: number; historyIndex: number; color: Side };
const PENDING_KEY = "cp:pending-estimate";

export const setPendingEstimate = (p: PendingEstimate) =>
  localStorage.setItem(PENDING_KEY, JSON.stringify(p));

export const applyEstimate = (
  gameId: number,
  estimate: { white?: number; black?: number }
) => {
  const pending = read<PendingEstimate>(PENDING_KEY);
  if (!pending || pending.gameId !== gameId) return;
  const profile = loadProfile();
  const entry = profile.history[pending.historyIndex];
  const value = pending.color === "w" ? estimate.white : estimate.black;
  if (entry && value !== undefined) {
    entry.gameRating = Math.round(value);
    saveProfile(profile);
  }
  localStorage.removeItem(PENDING_KEY);
};
