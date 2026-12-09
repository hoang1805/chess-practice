import { Box, Button, Grid2 as Grid, Stack } from "@mui/material";
import { Icon } from "@iconify/react";
import { Chessboard } from "react-chessboard";
import { PrimitiveAtom, atom, useAtomValue, useSetAtom } from "jotai";
import {
  Arrow,
  CustomPieces,
  CustomSquareRenderer,
  Piece,
  PromotionPieceOption,
  Square,
} from "react-chessboard/dist/chessboard/types";
import { useChessActions } from "@/hooks/useChessActions";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Color, MoveClassification } from "@/types/enums";
import { Chess } from "chess.js";
import { getSquareRenderer } from "./squareRenderer";
import { CurrentPosition } from "@/types/eval";
import EvaluationBar from "./evaluationBar";
import { CLASSIFICATION_COLORS } from "@/constants";
import { Player } from "@/types/game";
import PlayerHeader from "./playerHeader";
import { boardHueAtom, drawArrowsAtom, pieceSetAtom } from "./states";
import { Drawing, EMPTY_DRAWING, drawTap } from "@/lib/drawing";

const DRAWN_ARROW = "#f39c12";
import { BOARD_DARK, BOARD_LIGHT } from "@/sections/layout/theme";
import { ClockState } from "@/lib/clock";
import { castlingTarget } from "@/lib/chess";
import tinycolor from "tinycolor2";
import { asset } from "@/lib/asset";

export interface Props {
  id: string;
  canPlay?: Color | boolean;
  gameAtom: PrimitiveAtom<Chess>;
  boardSize?: number;
  whitePlayer: Player;
  blackPlayer: Player;
  boardOrientation?: Color;
  currentPositionAtom?: PrimitiveAtom<CurrentPosition>;
  showBestMoveArrow?: boolean;
  showPlayerMoveIconAtom?: PrimitiveAtom<boolean>;
  showEvaluationBar?: boolean;
  liveClock?: ClockState;
  // /play only: hold each move until the player confirms it.
  confirmMoves?: boolean;
  // /play only: pencil mode, taps draw arrows.
  drawing?: boolean;
  extraArrows?: Arrow[];
  // /play coach: classification icon in the corner of a square.
  badge?: { square: string; classification: MoveClassification };
}

export default function Board({
  id: boardId,
  canPlay,
  gameAtom,
  boardSize,
  whitePlayer,
  blackPlayer,
  boardOrientation = Color.White,
  currentPositionAtom = atom({}),
  showBestMoveArrow = false,
  showPlayerMoveIconAtom,
  showEvaluationBar = false,
  liveClock,
  confirmMoves = false,
  drawing = false,
  extraArrows,
  badge,
}: Props) {
  const boardRef = useRef<HTMLDivElement>(null);
  const game = useAtomValue(gameAtom);
  const { playMove } = useChessActions(gameAtom);
  const clickedSquaresAtom = useMemo(() => atom<Square[]>([]), []);
  const setClickedSquares = useSetAtom(clickedSquaresAtom);
  const playableSquaresAtom = useMemo(() => atom<Square[]>([]), []);
  const setPlayableSquares = useSetAtom(playableSquaresAtom);
  const position = useAtomValue(currentPositionAtom);
  const [showPromotionDialog, setShowPromotionDialog] = useState(false);
  const [moveClickFrom, setMoveClickFrom] = useState<Square | null>(null);
  const [moveClickTo, setMoveClickTo] = useState<Square | null>(null);
  const pieceSet = useAtomValue(pieceSetAtom);
  const boardHue = useAtomValue(boardHueAtom);
  const drawArrows = useAtomValue(drawArrowsAtom);
  const [pending, setPending] = useState<{
    params: { from: string; to: string; promotion?: string };
    san: string;
    fen: string;
  } | null>(null);
  const [drawn, setDrawn] = useState<Drawing>(EMPTY_DRAWING);

  const gameFen = game.fen();

  useEffect(() => {
    setClickedSquares([]);
    setPending(null);
    setDrawn(EMPTY_DRAWING);
  }, [gameFen, setClickedSquares]);

  useEffect(() => {
    if (!canPlay) setPending(null);
  }, [canPlay]);

  useEffect(() => {
    setDrawn((d) => ({ arrows: d.arrows, marks: d.marks }));
  }, [drawing]);

  // With confirmation on, a legal move is only previewed until ✓; the real game is untouched.
  const submitMove = useCallback(
    (params: { from: string; to: string; promotion?: string }) => {
      if (!confirmMoves) return playMove(params);
      const preview = new Chess(game.fen());
      try {
        const m = preview.move(params);
        setPending({ params, san: m.san, fen: preview.fen() });
        return m;
      } catch {
        return null;
      }
    },
    [confirmMoves, playMove, game]
  );

  const isPiecePlayable = useCallback(
    ({ piece }: { piece: string }): boolean => {
      if (game.isGameOver() || !canPlay || pending || drawing) return false;
      if (canPlay === true || canPlay === piece[0]) return true;
      return false;
    },
    [canPlay, game, pending, drawing]
  );

  const onPieceDrop = useCallback(
    (source: Square, target: Square, piece: string): boolean => {
      if (!isPiecePlayable({ piece })) return false;

      const result = submitMove({
        from: source,
        to: castlingTarget(game.fen(), source, target),
        promotion: piece[1]?.toLowerCase() ?? "q",
      });

      return !!result;
    },
    [isPiecePlayable, submitMove, game]
  );

  const resetMoveClick = useCallback(
    (square?: Square | null) => {
      setMoveClickFrom(square ?? null);
      setMoveClickTo(null);
      setShowPromotionDialog(false);
      if (square) {
        const moves = game.moves({ square, verbose: true });
        setPlayableSquares(moves.map((m) => m.to));
      } else {
        setPlayableSquares([]);
      }
    },
    [setMoveClickFrom, setMoveClickTo, setPlayableSquares, game]
  );

  const handleSquareLeftClick = useCallback(
    (square: Square, piece?: string) => {
      if (drawing) {
        const next = drawTap(drawn, square);
        setDrawn(next);
        setClickedSquares(next.marks);
        return;
      }
      setClickedSquares([]);

      if (!moveClickFrom) {
        if (piece && !isPiecePlayable({ piece })) return;
        resetMoveClick(square);
        return;
      }

      const validMoves = game.moves({ square: moveClickFrom, verbose: true });
      const to = castlingTarget(game.fen(), moveClickFrom, square) as Square;
      const move = validMoves.find((m) => m.to === to);

      if (!move) {
        resetMoveClick(square);
        return;
      }

      setMoveClickTo(to);

      if (
        move.piece === "p" &&
        ((move.color === "w" && to[1] === "8") ||
          (move.color === "b" && to[1] === "1"))
      ) {
        setShowPromotionDialog(true);
        return;
      }

      const result = submitMove({
        from: moveClickFrom,
        to,
      });

      resetMoveClick(result ? undefined : square);
    },
    [
      game,
      isPiecePlayable,
      moveClickFrom,
      submitMove,
      resetMoveClick,
      setClickedSquares,
      drawing,
      drawn,
    ]
  );

  const handleSquareRightClick = useCallback(
    (square: Square) => {
      setClickedSquares((prev) =>
        prev.includes(square)
          ? prev.filter((s) => s !== square)
          : [...prev, square]
      );
    },
    [setClickedSquares]
  );

  const handlePieceDragBegin = useCallback(
    (_: string, square: Square) => {
      resetMoveClick(square);
    },
    [resetMoveClick]
  );

  const handlePieceDragEnd = useCallback(() => {
    resetMoveClick();
  }, [resetMoveClick]);

  const onPromotionPieceSelect = useCallback(
    (piece?: PromotionPieceOption, from?: Square, to?: Square) => {
      if (!piece) return false;
      const promotionPiece = piece[1]?.toLowerCase() ?? "q";

      if (moveClickFrom && moveClickTo) {
        const result = submitMove({
          from: moveClickFrom,
          to: moveClickTo,
          promotion: promotionPiece,
        });
        resetMoveClick();
        return !!result;
      }

      if (from && to) {
        const result = submitMove({
          from,
          to,
          promotion: promotionPiece,
        });
        resetMoveClick();
        return !!result;
      }

      resetMoveClick(moveClickFrom);
      return false;
    },
    [moveClickFrom, moveClickTo, submitMove, resetMoveClick]
  );

  const bestMoveArrows: Arrow[] = useMemo(() => {
    const bestMove = position?.lastEval?.bestMove;
    const moveClassification = position?.eval?.moveClassification;

    if (
      bestMove &&
      showBestMoveArrow &&
      moveClassification !== MoveClassification.Best &&
      moveClassification !== MoveClassification.Opening &&
      moveClassification !== MoveClassification.Forced &&
      moveClassification !== MoveClassification.Perfect
    ) {
      const bestMoveArrow = [
        bestMove.slice(0, 2),
        bestMove.slice(2, 4),
        tinycolor(CLASSIFICATION_COLORS[MoveClassification.Best])
          .spin(-boardHue)
          .toHexString(),
      ] as Arrow;

      return [bestMoveArrow];
    }

    return [];
  }, [position, showBestMoveArrow, boardHue]);

  const customArrows: Arrow[] = useMemo(
    () => [
      ...bestMoveArrows,
      ...(extraArrows ?? []),
      ...drawn.arrows.map(([a, b]) => [a, b, DRAWN_ARROW] as Arrow),
    ],
    [bestMoveArrows, extraArrows, drawn]
  );

  const SquareRenderer: CustomSquareRenderer = useMemo(() => {
    return getSquareRenderer({
      currentPositionAtom: currentPositionAtom,
      clickedSquaresAtom,
      playableSquaresAtom,
      showPlayerMoveIconAtom,
      boardSize: boardSize || 400,
    });
  }, [
    currentPositionAtom,
    clickedSquaresAtom,
    playableSquaresAtom,
    showPlayerMoveIconAtom,
    boardSize,
  ]);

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

  const customBoardStyle = useMemo(() => {
    const commonBoardStyle = {
      borderRadius: "4px",
    };

    if (boardHue) {
      return {
        ...commonBoardStyle,
        filter: `hue-rotate(${boardHue}deg)`,
      };
    }

    return commonBoardStyle;
  }, [boardHue]);

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      wrap="nowrap"
      width={boardSize}
    >
      {showEvaluationBar && (
        <EvaluationBar
          height={boardRef?.current?.offsetHeight || boardSize || 400}
          boardOrientation={boardOrientation}
          currentPositionAtom={currentPositionAtom}
        />
      )}

      <Grid
        container
        rowGap={1.5}
        justifyContent="center"
        alignItems="center"
        paddingLeft={{ xs: 0.5, sm: showEvaluationBar ? 2 : 0 }}
        size="grow"
      >
        <PlayerHeader
          color={boardOrientation === Color.White ? Color.Black : Color.White}
          gameAtom={gameAtom}
          liveClock={liveClock}
          player={boardOrientation === Color.White ? blackPlayer : whitePlayer}
        />

        <Grid
          container
          justifyContent="center"
          alignItems="center"
          ref={boardRef}
          size={12}
        >
          <Chessboard
            id={`${boardId}-${canPlay}`}
            position={pending?.fen ?? gameFen}
            areArrowsAllowed={drawArrows}
            customSquareStyles={{
              ...(badge && {
                [badge.square]: {
                  backgroundImage: `url(${asset(`/icons/${badge.classification}.png`)})`,
                  backgroundSize: "38%",
                  backgroundPosition: "top 2px right 2px",
                  backgroundRepeat: "no-repeat",
                },
              }),
              ...(drawn.from && {
                [drawn.from]: { boxShadow: `inset 0 0 0 4px ${DRAWN_ARROW}` },
              }),
            }}
            onPieceDrop={onPieceDrop}
            boardOrientation={
              boardOrientation === Color.White ? "white" : "black"
            }
            customBoardStyle={customBoardStyle}
            customArrows={customArrows}
            isDraggablePiece={isPiecePlayable}
            customSquare={SquareRenderer}
            onSquareClick={handleSquareLeftClick}
            onSquareRightClick={handleSquareRightClick}
            onPieceDragBegin={handlePieceDragBegin}
            onPieceDragEnd={handlePieceDragEnd}
            onPromotionPieceSelect={onPromotionPieceSelect}
            showPromotionDialog={showPromotionDialog}
            promotionToSquare={moveClickTo}
            animationDuration={200}
            customPieces={customPieces}
            customNotationStyle={{ fontSize: "10px", fontWeight: 700 }}
            customDarkSquareStyle={{ backgroundColor: BOARD_DARK }}
            customLightSquareStyle={{ backgroundColor: BOARD_LIGHT }}
          />
          {pending && (
            <Stack
              direction="row"
              gap={1}
              justifyContent="center"
              sx={{ width: "100%", pt: 1 }}
            >
              <Button
                variant="contained"
                color="inherit"
                onClick={() => setPending(null)}
                startIcon={<Icon icon="mdi:close" />}
                sx={{
                  minHeight: 48,
                  flex: 1,
                  maxWidth: 160,
                  bgcolor: "grey.800",
                  color: "common.white",
                }}
              >
                Hủy
              </Button>
              <Button
                variant="contained"
                color="success"
                onClick={() => {
                  const p = pending;
                  setPending(null);
                  playMove(p.params);
                }}
                startIcon={<Icon icon="mdi:check" />}
                sx={{ minHeight: 48, flex: 1, maxWidth: 160 }}
              >
                Đi {pending.san}
              </Button>
            </Stack>
          )}
        </Grid>

        <PlayerHeader
          color={boardOrientation}
          gameAtom={gameAtom}
          liveClock={liveClock}
          player={boardOrientation === Color.White ? whitePlayer : blackPlayer}
        />
      </Grid>
    </Grid>
  );
}

export const PIECE_CODES = [
  "wP",
  "wB",
  "wN",
  "wR",
  "wQ",
  "wK",
  "bP",
  "bB",
  "bN",
  "bR",
  "bQ",
  "bK",
] as const satisfies Piece[];
