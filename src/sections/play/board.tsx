import { getDefaultStore, useAtom, useAtomValue } from "jotai";
import {
  gameAtom,
  playerColorAtom,
  isGameInProgressAtom,
  gameDataAtom,
  selectedBotIdAtom,
  modeAtom,
  clockAtom,
  timeControlAtom,
} from "./states";
import { useChessActions } from "@/hooks/useChessActions";
import { useEffect, useMemo } from "react";
import { useScreenSize } from "@/hooks/useScreenSize";
import { useEngine } from "@/hooks/useEngine";
import { useMaia } from "@/hooks/useMaia";
import { uciMoveParams } from "@/lib/chess";
import Board from "@/components/board";
import { useGameData } from "@/hooks/useGameData";
import { usePlayersData } from "@/hooks/usePlayersData";
import { sleep } from "@/lib/helpers";
import { DEFAULT_ENGINE } from "@/constants";
import { BOTS } from "@/data/bots";
import { getBotMove } from "@/lib/bot";
import { syncClockToTurn } from "@/lib/clock";

const humanDelayMs = () => 500 + Math.random() * 1500;

export default function BoardContainer() {
  const screenSize = useScreenSize();
  const stockfish = useEngine(DEFAULT_ENGINE);
  const maia = useMaia();
  const game = useAtomValue(gameAtom);
  const { white, black } = usePlayersData(gameAtom);
  const playerColor = useAtomValue(playerColorAtom);
  const { playMove } = useChessActions(gameAtom);
  const botId = useAtomValue(selectedBotIdAtom);
  const mode = useAtomValue(modeAtom);
  const tc = useAtomValue(timeControlAtom);
  const [clock, setClock] = useAtom(clockAtom);
  const isGameInProgress = useAtomValue(isGameInProgressAtom);

  const gameFen = game.fen();
  const bot = BOTS.find((b) => b.id === botId) ?? BOTS[1];

  // Every move (player's or bot's) presses the clock in rated games.
  useEffect(() => {
    if (mode === "rated" && clock && isGameInProgress) {
      const next = syncClockToTurn(clock, game.turn(), Date.now(), tc);
      if (next !== clock) setClock(next);
    }
  }, [gameFen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let cancelled = false;
    const playBotMove = async () => {
      if (
        !maia ||
        !stockfish?.getIsReady() ||
        game.turn() === playerColor ||
        game.isGameOver() ||
        !isGameInProgress
      ) {
        return;
      }

      const delay = sleep(humanDelayMs());
      const move = await getBotMove(bot, gameFen, { maia, stockfish });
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
  }, [gameFen, isGameInProgress, maia, stockfish]); // eslint-disable-line react-hooks/exhaustive-deps

  const boardSize = useMemo(() => {
    const width = screenSize.width;
    const height = screenSize.height;

    // 900 is the md layout breakpoint
    if (window?.innerWidth < 900) {
      return Math.min(width, height - 150);
    }

    return Math.min(width - 300, height * 0.83);
  }, [screenSize]);

  useGameData(gameAtom, gameDataAtom);

  return (
    <Board
      id="PlayBoard"
      canPlay={isGameInProgress ? playerColor : false}
      gameAtom={gameAtom}
      boardSize={boardSize}
      whitePlayer={white}
      blackPlayer={black}
      boardOrientation={playerColor}
      currentPositionAtom={gameDataAtom}
    />
  );
}
