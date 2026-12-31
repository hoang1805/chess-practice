import { getDefaultStore, useAtom, useAtomValue, useSetAtom } from "jotai";
import {
  gameAtom,
  playerColorAtom,
  isGameInProgressAtom,
  gameDataAtom,
  selectedBotIdAtom,
  modeAtom,
  clockAtom,
  timeControlAtom,
  endReasonAtom,
  viewPlyAtom,
  viewGameAtom,
  drawingAtom,
  hintArrowAtom,
} from "./states";
import { confirmMoveAtom, drawArrowsAtom } from "@/components/board/states";
import { useChessActions } from "@/hooks/useChessActions";
import { useEffect, useMemo } from "react";
import { useScreenSize } from "@/hooks/useScreenSize";
import { useEngine } from "@/hooks/useEngine";
import { useMaia } from "@/hooks/useMaia";
import { uciMoveParams } from "@/lib/chess";
import Board from "@/components/board";
import { Color, MoveClassification } from "@/types/enums";
import { useGameData } from "@/hooks/useGameData";
import { usePlayersData } from "@/hooks/usePlayersData";
import { sleep } from "@/lib/helpers";
import { DEFAULT_ENGINE } from "@/constants";
import { BOTS } from "@/data/bots";
import { getBotMove } from "@/lib/bot";
import { syncClockToTurn } from "@/lib/clock";
import { Arrow } from "react-chessboard/dist/chessboard/types";

const humanDelayMs = () => 500 + Math.random() * 1500;

export default function BoardContainer({
  badge,
}: {
  badge?: { square: string; classification: MoveClassification };
}) {
  const screenSize = useScreenSize();
  const stockfish = useEngine(DEFAULT_ENGINE);
  const { maia, failed: maiaFailed } = useMaia();
  const game = useAtomValue(gameAtom);
  const { white, black } = usePlayersData(gameAtom);
  const playerColor = useAtomValue(playerColorAtom);
  const { playMove } = useChessActions(gameAtom);
  const botId = useAtomValue(selectedBotIdAtom);
  const mode = useAtomValue(modeAtom);
  const tc = useAtomValue(timeControlAtom);
  const [clock, setClock] = useAtom(clockAtom);
  const [isGameInProgress, setInProgress] = useAtom(isGameInProgressAtom);
  const setEndReason = useSetAtom(endReasonAtom);

  const gameFen = game.fen();
  const bot = BOTS.find((b) => b.id === botId) ?? BOTS[1];

  // Every move (player's or bot's) presses the clock in rated games.
  useEffect(() => {
    if (mode === "rated" && clock && isGameInProgress) {
      const next = syncClockToTurn(clock, game.turn(), Date.now(), tc);
      if (next !== clock) setClock(next);
    }
  }, [gameFen]); // eslint-disable-line react-hooks/exhaustive-deps

  const failGame = () => {
    setEndReason("error");
    setInProgress(false);
  };

  useEffect(() => {
    let cancelled = false;
    const playBotMove = async () => {
      if (game.turn() === playerColor || game.isGameOver() || !isGameInProgress)
        return;
      // Wait only for the engine this bot uses; a failed Maia load ends the game unrated.
      if (bot.engine === "maia" && maiaFailed) return failGame();
      if (bot.engine === "maia" ? !maia : !stockfish?.getIsReady()) return;

      const delay = sleep(humanDelayMs());
      let move: string | undefined;
      try {
        move = await getBotMove(bot, gameFen, {
          maia: maia!,
          stockfish: stockfish!,
        });
      } catch {
        if (!cancelled) failGame();
        return;
      }
      await delay;

      const store = getDefaultStore();
      if (
        cancelled ||
        !store.get(isGameInProgressAtom) ||
        store.get(gameAtom).fen() !== gameFen
      )
        return;
      if (move) playMove(uciMoveParams(move));
    };
    playBotMove();

    return () => {
      cancelled = true;
      stockfish?.stopAllCurrentJobs();
    };
  }, [gameFen, isGameInProgress, maia, maiaFailed, stockfish]); // eslint-disable-line react-hooks/exhaustive-deps

  const stripShown = isGameInProgress && mode === "practice";
  const boardSize = useMemo(() => {
    const width = screenSize.width;
    const height = screenSize.height;

    // 900 is the md layout breakpoint. Phones in portrait get a full-width board
    // (chess.com style) and the page scrolls; in landscape the height limits it.
    if (window?.innerWidth < 900) {
      return height > width ? width - 8 : Math.min(width - 8, height);
    }

    // Practice games have the 88px coach strip above the board.
    return Math.min(width - 300, height * 0.83 - (stripShown ? 96 : 0));
  }, [screenSize, stripShown]);

  const [viewPly, setViewPly] = useAtom(viewPlyAtom);
  const plies = game.history().length;
  // A new move (yours or the bot's) brings the board back to the live position.
  useEffect(() => setViewPly(null), [plies, setViewPly]);
  const viewing = viewPly !== null;
  const shownAtom = viewing ? viewGameAtom : gameAtom;

  useGameData(shownAtom, gameDataAtom);

  const confirmMoves = useAtomValue(confirmMoveAtom);
  const pencil = useAtomValue(drawingAtom);
  const drawArrows = useAtomValue(drawArrowsAtom);
  const drawing = pencil && drawArrows;
  const hintArrow = useAtomValue(hintArrowAtom);
  const extraArrows = useMemo(
    () =>
      hintArrow && hintArrow.fen === gameFen && !viewing
        ? [
            [
              hintArrow.from,
              hintArrow.to,
              hintArrow.color ?? "#81b64c",
            ] as Arrow,
          ]
        : undefined,
    [hintArrow, gameFen, viewing]
  );

  // Before a game starts the headers are empty: name the sides from the player's view.
  const name = (p: typeof white, isPlayer: boolean) =>
    p.name === "White" || p.name === "Black"
      ? { ...p, name: isPlayer ? "Bạn" : "Đối thủ" }
      : p;

  return (
    <Board
      id="PlayBoard"
      canPlay={isGameInProgress && !viewing ? playerColor : false}
      gameAtom={shownAtom}
      boardSize={boardSize}
      whitePlayer={name(white, playerColor === Color.White)}
      blackPlayer={name(black, playerColor === Color.Black)}
      boardOrientation={playerColor}
      currentPositionAtom={gameDataAtom}
      liveClock={mode === "rated" && clock ? clock : undefined}
      confirmMoves={confirmMoves}
      drawing={drawing}
      extraArrows={extraArrows}
      badge={viewing ? undefined : badge}
    />
  );
}
