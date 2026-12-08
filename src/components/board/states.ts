import { PIECE_SETS } from "@/constants";
import { atomWithStorage } from "jotai/utils";

export const pieceSetAtom = atomWithStorage<(typeof PIECE_SETS)[number]>(
  "pieceSet",
  "maestro"
);
export const boardHueAtom = atomWithStorage("boardHue", 0);
// Settings dialog (chess.com style), stored on the device.
export const confirmMoveAtom = atomWithStorage("confirmMove", false);
export const drawArrowsAtom = atomWithStorage("drawArrows", true);
