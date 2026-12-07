import { beforeEach, expect, test, vi } from "vitest";
import { BOTS } from "@/data/bots";
import { updateRating } from "./rating";
import { startClock } from "./clock";
import {
  ActiveGame,
  applyEstimate,
  setPendingEstimate,
  loadActiveGame,
  loadProfile,
  recordRatedResult,
  saveActiveGame,
  saveProfile,
} from "./storage";

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  });
});

test("default profile starts at Lichess 800", () => {
  expect(loadProfile()).toEqual({ rating: 800, ratedGames: 0, history: [] });
});

test("active game round-trips including the clock", () => {
  const g: ActiveGame = {
    botId: BOTS[1].id,
    playerColor: "b",
    pgn: "1. e4 e5",
    clock: { ...startClock({ minutes: 10, increment: 0 }), white: 590123 },
    tc: { minutes: 10, increment: 0 },
    mode: "rated",
  };
  saveActiveGame(g);
  expect(loadActiveGame()).toEqual(g);
  saveActiveGame(null);
  expect(loadActiveGame()).toBeNull();
});

test("recordRatedResult updates rating, count and history", () => {
  const p = recordRatedResult(loadProfile(), BOTS[2], 1, 1234);
  expect(p.rating).toBe(updateRating(800, 979, 1, 0));
  expect(p.ratedGames).toBe(1);
  expect(p.history[0]).toMatchObject({
    rating: p.rating,
    botId: BOTS[2].id,
    result: 1,
    gameRating: 1234,
  });
  saveProfile(p);
  expect(loadProfile()).toEqual(p);
});

test("corrupt storage falls back to defaults", () => {
  localStorage.setItem("cp:profile", "{not json");
  localStorage.setItem("cp:active-game", "[1,2");
  expect(loadProfile().rating).toBe(800);
  expect(loadActiveGame()).toBeNull();
});

test("a reviewed rated game stores its per-game estimate once", () => {
  saveProfile(recordRatedResult(loadProfile(), BOTS[1], 1));
  setPendingEstimate({ gameId: 7, historyIndex: 0, color: "b" });
  applyEstimate(8, { white: 1000, black: 1500 }); // other game: ignored
  expect(loadProfile().history[0].gameRating).toBeUndefined();
  applyEstimate(7, { white: 1000, black: 1500.4 });
  expect(loadProfile().history[0].gameRating).toBe(1500);
  applyEstimate(7, { white: 1000, black: 900 }); // pending cleared: no overwrite
  expect(loadProfile().history[0].gameRating).toBe(1500);
});

test("an unknown per-game estimate is not stored", () => {
  saveProfile(recordRatedResult(loadProfile(), BOTS[1], 1));
  setPendingEstimate({ gameId: 9, historyIndex: 0, color: "w" });
  applyEstimate(9, { black: 1500 });
  expect(loadProfile().history[0].gameRating).toBeUndefined();
});

test("old inflated estimates (stored as estimatedElo) are ignored", () => {
  localStorage.setItem(
    "cp:profile",
    JSON.stringify({
      rating: 800,
      ratedGames: 1,
      history: [
        {
          date: "x",
          rating: 800,
          botId: "maia-800",
          result: 1,
          estimatedElo: 1900,
        },
      ],
    })
  );
  expect(loadProfile().history[0].gameRating).toBeUndefined();
});
