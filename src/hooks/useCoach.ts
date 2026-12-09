import { Chess } from "chess.js";
import { useEffect, useMemo, useState } from "react";
import { DEFAULT_ENGINE, PRACTICE_DEPTH } from "@/constants";
import { useEngine } from "@/hooks/useEngine";
import { getMovesClassification } from "@/lib/engine/helpers/moveClassification";
import { createEvalQueue } from "@/lib/evalQueue";
import { evalAfterMove } from "@/lib/evalAfterMove";
import { explainMove } from "@/lib/explain/explainMove";
import { planAdvice } from "@/lib/explain/planAdvice";
import { CLASSIFICATION_VI } from "@/lib/explain/labels";
import { moveLineUciToSan } from "@/lib/chess";
import { MoveClassification } from "@/types/enums";

export type CoachFeedback = {
  san: string;
  // Where the move landed and the position after it, to badge the square on the board.
  to: string;
  after: string;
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

  const queue = useMemo(
    () =>
      engine
        ? createEvalQueue((fen) =>
            engine.evaluatePositionWithUpdate({
              fen,
              depth: PRACTICE_DEPTH,
              multiPv: 2,
            })
          )
        : null,
    [engine]
  );

  // The player's latest move, even after the bot has replied (the reply must not cancel it).
  const history = game.history({ verbose: true });
  const idx = history.map((m) => m.color).lastIndexOf(playerColor);
  const target = idx >= 0 ? history[idx] : undefined;
  const key = target ? `${idx}:${target.after}` : "";
  const fen = game.fen();

  useEffect(() => {
    if (!enabled || !queue) return;
    if (!target) {
      setFeedback(undefined);
      return;
    }
    let alive = true;
    setBusy(true);
    const uci = target.from + target.to + (target.promotion ?? "");
    const evaluate = async () => {
      const [before] = await queue.request([target.before]); // usually prefetched already
      // Playing a move the engine itself suggested (e.g. the hint) needs no new search.
      const after =
        evalAfterMove(before, uci) ??
        (await queue.request([target.before, target.after]))[1];
      return [before, after];
    };
    evaluate()
      .then(([before, after]) => {
        if (!alive) return;
        const classified = getMovesClassification(
          [before, after],
          [uci],
          [target.before, target.after]
        )[1];
        const classification = classified.moveClassification;
        const sentences = explainMove({
          fenBefore: target.before,
          uci,
          before,
          after,
          classification,
          opening: classified.opening,
        });
        setFeedback({
          san: target.san,
          to: target.to,
          after: target.after,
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
  }, [key, queue, enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pre-evaluate the position the player is about to move in, so their next feedback needs one job.
  useEffect(() => {
    if (enabled && queue && game.turn() === playerColor && !game.isGameOver())
      queue.prefetch(fen);
  }, [fen, queue, enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  const hint = async (): Promise<string | undefined> => {
    if (!queue || game.turn() !== playerColor) return undefined;
    const keep = target ? [target.before, target.after] : [];
    const evals = await queue.request([...keep, fen]);
    const best = evals[evals.length - 1].bestMove;
    return best ? moveLineUciToSan(fen)(best) : undefined;
  };

  // "Nên làm gì?": the checklist always works from chess.js; the engine adds the concrete plan.
  const plan = async (): Promise<string[]> => {
    if (!queue) return planAdvice(fen);
    const keep = target ? [target.before, target.after] : [];
    try {
      const evals = await queue.request([...keep, fen]);
      return planAdvice(fen, evals[evals.length - 1]);
    } catch {
      return planAdvice(fen);
    }
  };

  return { feedback, hint, plan, busy };
};
