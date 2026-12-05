import { getDefaultStore, useAtom, useAtomValue, useSetAtom } from "jotai";
import { useEffect, useRef } from "react";
import { Chess } from "chess.js";
import { BOTS } from "@/data/bots";
import { flagged, pauseClock, resumeClock } from "@/lib/clock";
import { playerResult, shouldRecordRating } from "@/lib/result";
import {
  loadActiveGame,
  loadProfile,
  recordRatedResult,
  saveActiveGame,
  saveProfile,
} from "@/lib/storage";
import { Color } from "@/types/enums";
import {
  clockAtom,
  endReasonAtom,
  flaggedSideAtom,
  gameAtom,
  isGameInProgressAtom,
  modeAtom,
  playerColorAtom,
  ratingChangeAtom,
  selectedBotIdAtom,
  timeControlAtom,
} from "./states";

// Clock ticking, pause-on-hide, autosave, resume-on-open and rating update.
export const useGameLifecycle = () => {
  const [game, setGame] = useAtom(gameAtom);
  const [clock, setClock] = useAtom(clockAtom);
  const [inProgress, setInProgress] = useAtom(isGameInProgressAtom);
  const [mode, setMode] = useAtom(modeAtom);
  const [playerColor, setPlayerColor] = useAtom(playerColorAtom);
  const [botId, setBotId] = useAtom(selectedBotIdAtom);
  const [tc, setTc] = useAtom(timeControlAtom);
  const endReason = useAtomValue(endReasonAtom);
  const setEndReason = useSetAtom(endReasonAtom);
  const [flaggedSide, setFlaggedSide] = useAtom(flaggedSideAtom);
  const setRatingChange = useSetAtom(ratingChangeAtom);

  // Resume an unfinished game once, on mount.
  useEffect(() => {
    const saved = loadActiveGame();
    if (!saved || getDefaultStore().get(isGameInProgressAtom)) return;
    const g = new Chess();
    try {
      g.loadPgn(saved.pgn);
    } catch {
      saveActiveGame(null);
      return;
    }
    setGame(g);
    setBotId(saved.botId);
    setPlayerColor(saved.playerColor === "w" ? Color.White : Color.Black);
    setMode(saved.mode);
    setTc(saved.tc);
    setClock(
      saved.mode === "rated"
        ? resumeClock(saved.clock, Date.now(), g.turn())
        : null
    );
    setEndReason(null);
    setFlaggedSide(null);
    setRatingChange(null);
    setInProgress(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Flag check + periodic autosave (saved clock is a paused snapshot, so closed-app time never counts).
  useEffect(() => {
    if (!inProgress) return;
    const save = () => {
      const store = getDefaultStore();
      const c = store.get(clockAtom);
      saveActiveGame({
        botId,
        playerColor,
        pgn: store.get(gameAtom).pgn(),
        clock: c
          ? pauseClock(c, Date.now())
          : { white: 0, black: 0, running: null, since: null },
        tc,
        mode,
      });
    };
    save();
    const id = setInterval(() => {
      const c = getDefaultStore().get(clockAtom);
      const side = c && flagged(c, Date.now());
      if (side) {
        setFlaggedSide(side);
        setEndReason("timeout");
        setInProgress(false);
        return;
      }
      save();
    }, 250);
    return () => clearInterval(id);
  }, [inProgress, game, botId, playerColor, tc, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  // The clock only runs while /play is open: pause when leaving, resume on return.
  useEffect(() => {
    const store = getDefaultStore();
    const c = store.get(clockAtom);
    if (c && !c.running && store.get(isGameInProgressAtom)) {
      setClock(resumeClock(c, Date.now(), store.get(gameAtom).turn()));
    }
    return () => {
      const cur = store.get(clockAtom);
      if (cur?.running) store.set(clockAtom, pauseClock(cur, Date.now()));
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Pause the clock while the app is hidden.
  useEffect(() => {
    const onVisibility = () => {
      const store = getDefaultStore();
      const c = store.get(clockAtom);
      if (!c || !store.get(isGameInProgressAtom)) return;
      setClock(
        document.hidden
          ? pauseClock(c, Date.now())
          : resumeClock(c, Date.now(), store.get(gameAtom).turn())
      );
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [setClock]);

  // Game over by checkmate/draw.
  useEffect(() => {
    if (inProgress && game.isGameOver()) setInProgress(false);
  }, [game, inProgress, setInProgress]);

  // On the transition in-progress → finished: stop the clock, record the result once.
  const wasInProgress = useRef(inProgress);
  useEffect(() => {
    if (wasInProgress.current && !inProgress) {
      saveActiveGame(null);
      if (clock) setClock(pauseClock(clock, Date.now()));
      const bot = BOTS.find((b) => b.id === botId);
      if (bot && shouldRecordRating(mode, endReason, game.history().length)) {
        const before = loadProfile();
        const result = playerResult(game, playerColor, endReason, flaggedSide);
        const after = recordRatedResult(before, bot, result);
        saveProfile(after);
        setRatingChange({ before: before.rating, after: after.rating });
      }
    }
    wasInProgress.current = inProgress;
  }, [inProgress]); // eslint-disable-line react-hooks/exhaustive-deps
};
