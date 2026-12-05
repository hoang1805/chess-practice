import { Box } from "@mui/material";
import { Chess, Square } from "chess.js";
import { useAtomValue } from "jotai";
import { useMemo, useState } from "react";
import { Chessboard } from "react-chessboard";
import { Arrow, CustomPieces } from "react-chessboard/dist/chessboard/types";
import { asset } from "@/lib/asset";
import { useScreenSize } from "@/hooks/useScreenSize";
import { PIECE_CODES } from "./board";
import { pieceSetAtom } from "./board/states";

type Props = {
  fen: string;
  orientation?: "white" | "black";
  arrows?: [string, string][];
  /** Return true to accept the move. Promotions auto-queen. */
  onMove?: (uci: string) => boolean;
};

// Lightweight board for lessons and the opening trainer: drag or tap-tap to move.
export default function MiniBoard({
  fen,
  orientation = "white",
  arrows,
  onMove,
}: Props) {
  const pieceSet = useAtomValue(pieceSetAtom);
  const screen = useScreenSize();
  const [from, setFrom] = useState<Square | null>(null);
  const width = Math.min(screen.width - 32, 480);

  const customPieces = useMemo(
    () =>
      PIECE_CODES.reduce<CustomPieces>((acc, piece) => {
        acc[piece] = ({ squareWidth }) => (
          <Box
            width={squareWidth}
            height={squareWidth}
            sx={{
              backgroundImage: `url(${asset(`/piece/${pieceSet}/${piece}.svg`)})`,
              backgroundSize: "contain",
            }}
          />
        );
        return acc;
      }, {}),
    [pieceSet]
  );

  const tryMove = (a: Square, b: Square) => {
    if (!onMove) return false;
    const piece = new Chess(fen).get(a);
    const promo =
      piece?.type === "p" && (b[1] === "8" || b[1] === "1") ? "q" : "";
    return onMove(a + b + promo);
  };

  const onSquareClick = (sq: Square) => {
    if (!onMove) return;
    const g = new Chess(fen);
    if (from && from !== sq) {
      setFrom(null);
      if (tryMove(from, sq)) return;
    }
    const p = g.get(sq);
    setFrom(p && p.color === g.turn() ? sq : null);
  };

  return (
    <Chessboard
      position={fen}
      boardWidth={width}
      boardOrientation={orientation}
      customPieces={customPieces}
      customArrows={(arrows ?? []) as Arrow[]}
      arePiecesDraggable={!!onMove}
      autoPromoteToQueen
      onPieceDrop={(a, b) => tryMove(a, b)}
      onSquareClick={onSquareClick}
      customSquareStyles={
        from ? { [from]: { background: "rgba(255, 255, 0, 0.4)" } } : {}
      }
    />
  );
}
