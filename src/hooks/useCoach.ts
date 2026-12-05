import { Chess } from "chess.js";
import { useEffect, useRef, useState } from "react";
import { DEFAULT_ENGINE, PRACTICE_DEPTH } from "@/constants";
import { useEngine } from "@/hooks/useEngine";
import { getMovesClassification } from "@/lib/engine/helpers/moveClassification";
import { explainMove } from "@/lib/explain/explainMove";
import { CLASSIFICATION_VI } from "@/lib/explain/labels";
import { moveLineUciToSan } from "@/lib/chess";
import { MoveClassification } from "@/types/enums";
import { PositionEval } from "@/types/eval";

export type CoachFeedback = {
  san: string;
  classification?: MoveClassification;
  label: string;
  sentences: string[];
};

// Practice-mode coach: evaluates before/after each player move with its own Stockfish worker.
export const useCoach = (
  game: Chess,
  playerColor: "w" | "b",
  enabled: boolean
) => {
  const engine = useEngine(enabled ? DEFAULT_ENGINE : undefined);
  const [feedback, setFeedback] = useState<CoachFeedback | undefined>();
  const [busy, setBusy] = useState(false);
  const cache = useRef(new Map<string, Promise<PositionEval>>());
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  // One engine, one job at a time: a new evaluation would stop the running one.
  const evaluate = (fen: string): Promise<PositionEval> => {
    if (!engine) return Promise.reject(new Error("engine not ready"));
    let p = cache.current.get(fen);
    if (!p) {
      p = queue.current.then(() =>
        engine.evaluatePositionWithUpdate({
          fen,
          depth: PRACTICE_DEPTH,
          multiPv: 2,
        })
      );
      queue.current = p.catch(() => undefined);
      cache.current.set(fen, p);
    }
    return p;
  };

  const history = game.history({ verbose: true });
  const last = history.at(-1);
  const plies = history.length;

  useEffect(() => {
    if (!enabled || !engine) return;
    // Pre-evaluate the position the player is about to move in.
    if (game.turn() === playerColor && !game.isGameOver()) evaluate(game.fen());

    if (!last || last.color !== playerColor) {
      if (!last) setFeedback(undefined);
      return;
    }
    let alive = true;
    setBusy(true);
    const uci = last.from + last.to + (last.promotion ?? "");
    Promise.all([evaluate(last.before), evaluate(last.after)])
      .then(([before, after]) => {
        if (!alive) return;
        const classified = getMovesClassification(
          [before, after],
          [uci],
          [last.before, last.after]
        )[1];
        const classification = classified.moveClassification;
        const sentences = explainMove({
          fenBefore: last.before,
          uci,
          before,
          after,
          classification,
          opening: classified.opening,
        });
        setFeedback({
          san: last.san,
          classification,
          label: classification ? CLASSIFICATION_VI[classification] : "",
          sentences: classification ? sentences.slice(1) : sentences,
        });
      })
      .catch(() => undefined)
      .finally(() => alive && setBusy(false));
    return () => {
      alive = false;
    };
  }, [plies, engine, enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  const hint = async (): Promise<string | undefined> => {
    if (game.turn() !== playerColor) return undefined;
    const ev = await evaluate(game.fen());
    return ev.bestMove ? moveLineUciToSan(game.fen())(ev.bestMove) : undefined;
  };

  return { feedback, hint, busy };
};
