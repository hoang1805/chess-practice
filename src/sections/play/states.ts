import { BOTS } from "@/data/bots";
import { ClockState, Side, TimeControl } from "@/lib/clock";
import { Color } from "@/types/enums";
import { CurrentPosition } from "@/types/eval";
import { Chess, Square } from "chess.js";
import { atom } from "jotai";

export type PlayMode = "rated" | "practice";
export type EndReason = "resign" | "timeout" | "error" | null;

export const gameAtom = atom(new Chess());
export const gameDataAtom = atom<CurrentPosition>({});
export const playerColorAtom = atom<Color>(Color.White);
export const selectedBotIdAtom = atom<string>(BOTS[1].id);
export const modeAtom = atom<PlayMode>("rated");
export const timeControlAtom = atom<TimeControl>({ minutes: 10, increment: 0 });
export const isGameInProgressAtom = atom(false);
export const clockAtom = atom<ClockState | null>(null);
export const endReasonAtom = atom<EndReason>(null);
export const flaggedSideAtom = atom<Side | null>(null);
export const ratingChangeAtom = atom<{ before: number; after: number } | null>(
  null
);

// Browsing earlier moves of the current game: null = live position.
export const viewPlyAtom = atom<number | null>(null);
export const viewGameAtom = atom(new Chess());

// "Đánh tiếp với bot" from an opening course: the practice dialog opens with this position.
export const pendingStartAtom = atom<{ pgn: string; color: "w" | "b" } | null>(
  null
);

// Pencil mode: taps on the board draw arrows instead of moving pieces.
export const drawingAtom = atom(false);
// The practice hint, drawn as an arrow while its position is on the board.
export const hintArrowAtom = atom<{
  color?: string;
  fen: string;
  from: Square;
  to: Square;
} | null>(null);
