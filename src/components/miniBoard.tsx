import { Box } from "@mui/material";
import { Chess, Square } from "chess.js";
import { useAtomValue } from "jotai";
import { useEffect, useMemo, useRef, useState } from "react";
import { Chessboard } from "react-chessboard";
import { Arrow, CustomPieces } from "react-chessboard/dist/chessboard/types";
import { asset } from "@/lib/asset";
import { castlingTarget } from "@/lib/chess";
import { PIECE_CODES } from "./board";
import { pieceSetAtom } from "./board/states";
import { BOARD_DARK, BOARD_LIGHT } from "@/sections/layout/theme";

type Props = {
  fen: string;
  orientation?: "white" | "black";
  arrows?: [string, string][];
  /** Squares to tint, e.g. the opponent's last move. */
  highlight?: string[];
  /** Return true to accept the move. Promotions auto-queen. */
  onMove?: (uci: string) => boolean;
};

// Lightweight board for lessons and the opening trainer: drag or tap-tap to move.
export default function MiniBoard({
  fen,
  orientation = "white",
  arrows,
  highlight,
  onMove,
}: Props) {
  const pieceSet = useAtomValue(pieceSetAtom);
  const [from, setFrom] = useState<Square | null>(null);
  // Size to the parent's width (never wider than the screen): no horizontal scroll on phones.
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(320);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) =>
      setWidth(Math.floor(Math.min(e.contentRect.width, 480)))
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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
    const to = castlingTarget(fen, a, b);
    const promo =
      piece?.type === "p" && (to[1] === "8" || to[1] === "1") ? "q" : "";
    return onMove(a + to + promo);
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
    <Box ref={wrapRef} width="100%" maxWidth={480} mx="auto">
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
        customNotationStyle={{ fontSize: "10px", fontWeight: 700 }}
        customDarkSquareStyle={{ backgroundColor: BOARD_DARK }}
        customLightSquareStyle={{ backgroundColor: BOARD_LIGHT }}
        customBoardStyle={{ borderRadius: "4px" }}
        customSquareStyles={Object.fromEntries(
          [...(highlight ?? []), ...(from ? [from] : [])].map((sq) => [
            sq,
            { background: "rgba(255, 255, 0, 0.4)" },
          ])
        )}
      />
    </Box>
  );
}
