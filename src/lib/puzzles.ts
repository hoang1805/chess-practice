import { Chess } from "chess.js";
import data from "@/data/puzzles.json";
import { PuzzleTheme } from "@/data/puzzleThemes";
import { Exercise } from "@/types/lesson";
import { applyUciMove } from "./bot";
import { MAX_RD, updateRating } from "./rating";

export type Puzzle = {
  id: string;
  rating: number;
  themes: PuzzleTheme[];
  /** Starts after the opponent's move that created the chance. */
  exercise: Exercise;
  opponentMove: { san: string; from: string; to: string };
};

type Row = [string, string, string, number, string[]];
export const PUZZLE_ROWS = data as unknown as Row[];

const PHASES = new Set(["opening", "endgame"]);

export const toPuzzle = ([id, fen, moves, rating, themes]: Row): Puzzle => {
  const [first, ...solution] = moves.split(" ");
  const g = new Chess(fen);
  const m = applyUciMove(g, first);
  const mate = themes.some((t) => t.startsWith("mateIn"));
  const side = g.turn() === "w" ? "Trắng" : "Đen";
  return {
    id,
    rating,
    // The idea first, the phase of the game last.
    themes: [...themes].sort(
      (a, b) => Number(PHASES.has(a)) - Number(PHASES.has(b))
    ) as PuzzleTheme[],
    exercise: {
      fen: g.fen(),
      solution,
      goal: mate ? "mate" : undefined,
      prompt: `Đối thủ vừa đi ${m.san}. Bạn cầm ${side}: tìm nước tốt nhất.`,
    },
    opponentMove: { san: m.san, from: m.from, to: m.to },
  };
};

export type PuzzleProgress = {
  rating: number; // Lichess puzzle scale
  rd: number;
  solved: number;
  seen: string[];
  missed: string[]; // to come back to
};

const KEY = "cp:puzzles";
export const EMPTY_PROGRESS: PuzzleProgress = {
  rating: 800,
  rd: MAX_RD,
  solved: 0,
  seen: [],
  missed: [],
};

export const loadPuzzleProgress = (): PuzzleProgress => {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return p ? { ...EMPTY_PROGRESS, ...p } : EMPTY_PROGRESS;
  } catch {
    return EMPTY_PROGRESS;
  }
};

export const savePuzzleProgress = (p: PuzzleProgress) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // storage full or blocked: keep playing without saving
  }
};

export type PuzzleFilter = PuzzleTheme | "all" | "missed";

// A new puzzle close to the solver's level; once a theme runs out, its old ones come back.
export const nextPuzzle = (
  p: PuzzleProgress,
  filter: PuzzleFilter,
  currentId?: string,
  random = Math.random
): Puzzle | undefined => {
  const seen = new Set(p.seen);
  const match = PUZZLE_ROWS.filter(
    (r) =>
      r[0] !== currentId &&
      (filter === "all" ||
        (filter === "missed" ? p.missed.includes(r[0]) : r[4].includes(filter)))
  );
  const fresh = match.filter((r) => !seen.has(r[0]));
  const near = (fresh.length && filter !== "missed" ? fresh : match)
    .sort((a, b) => Math.abs(a[3] - p.rating) - Math.abs(b[3] - p.rating))
    .slice(0, 12);
  const row = near[Math.floor(random() * near.length)];
  return row && toPuzzle(row);
};

// Only the first try at a new puzzle moves the rating; reviews just clear the missed list.
export const recordPuzzle = (
  p: PuzzleProgress,
  puzzle: Puzzle,
  clean: boolean
): PuzzleProgress => {
  const missed = p.missed.filter((id) => id !== puzzle.id);
  const first = !p.seen.includes(puzzle.id);
  return {
    ...p,
    ...(first ? updateRating(p, puzzle.rating, clean ? 1 : 0) : {}),
    solved: p.solved + (clean ? 1 : 0),
    seen: first ? [...p.seen, puzzle.id] : p.seen,
    missed: clean ? missed : [...missed, puzzle.id],
  };
};
