import { Chess } from "chess.js";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DEFAULT_ENGINE, PRACTICE_DEPTH, THREAT_DEPTH } from "@/constants";
import { useEngine } from "@/hooks/useEngine";
import { getMovesClassification } from "@/lib/engine/helpers/moveClassification";
import { markTricky } from "@/lib/engine/helpers/trickyMove";
import { createEvalQueue } from "@/lib/evalQueue";
import { predictHuman } from "@/lib/maia/maiaClient";
import { loadProfile } from "@/lib/storage";
import { evalAfterMove } from "@/lib/evalAfterMove";
import { explainMove } from "@/lib/explain/explainMove";
import { Intent, opponentIntent, passFen } from "@/lib/explain/opponentIntent";
import { planAdvice } from "@/lib/explain/planAdvice";
import { CLASSIFICATION_VI } from "@/lib/explain/labels";
import { finishedEval, moveLineUciToSan } from "@/lib/chess";
import { MoveClassification } from "@/types/enums";
import { PositionEval } from "@/types/eval";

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
// "both": self practice, every move is the player's and the position is analysed as it stands.
export const useCoach = (
  game: Chess,
  playerColor: "w" | "b" | "both",
  enabled: boolean
) => {
  const engine = useEngine(enabled ? DEFAULT_ENGINE : undefined);
  const [feedback, setFeedback] = useState<CoachFeedback | undefined>();
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState<
    { fen: string; eval: PositionEval } | undefined
  >();
  const [intent, setIntent] = useState<
    { fen: string; value?: Intent } | undefined
  >();
  const both = playerColor === "both";

  // Positions asked only to see the opponent's threat ("what if I passed?").
  const [passFens] = useState(() => new Set<string>());
  const queue = useMemo(
    () =>
      engine
        ? createEvalQueue(
            async (fen) =>
              finishedEval(fen) ??
              engine.evaluatePositionWithUpdate({
                fen,
                depth: passFens.has(fen) ? THREAT_DEPTH : PRACTICE_DEPTH,
                multiPv: 2,
                setPartialEval: both
                  ? (e) => setLive({ fen, eval: e })
                  : undefined,
              })
          )
        : null,
    [engine, both, passFens]
  );

  // The player's latest move, even after the bot has replied (the reply must not cancel it).
  const history = game.history({ verbose: true });
  const idx = both
    ? history.length - 1
    : history.map((m) => m.color).lastIndexOf(playerColor);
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
      // Another move came meanwhile: asking again would cancel the search for that one.
      if (!alive) throw new Error("stale");
      // Playing a move the engine itself suggested (e.g. the hint) needs no new search.
      const after =
        evalAfterMove(before, uci) ??
        (await queue.request([target.before, target.after]))[1];
      const fens = [target.before, target.after];
      const { rating } = loadProfile();
      const [, classified] = await markTricky(
        getMovesClassification([before, after], [uci], fens),
        [uci],
        fens,
        predictHuman,
        { white: rating, black: rating }
      );
      return { before, after, classified };
    };
    evaluate()
      .then(({ before, after, classified }) => {
        if (!alive) return;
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

  // What the opponent's move is after. Waits for the verdict on your own move, which comes first.
  const reply = history.at(-1);
  useEffect(() => {
    if (!enabled || !queue || busy || !reply) return;
    if (game.turn() !== playerColor || game.isGameOver()) return;
    let alive = true;
    const pass = passFen(fen);
    if (pass) passFens.add(pass);
    const read = async (tries = 3): Promise<void> => {
      try {
        const [now, passed] = await queue.request(pass ? [fen, pass] : [fen]);
        if (!alive) return;
        const uci = reply.from + reply.to + (reply.promotion ?? "");
        const value = opponentIntent(reply.before, uci, now, passed);
        setIntent({ fen, value });
      } catch {
        // A hint asked meanwhile dropped the search: ask again.
        if (alive && tries > 1) return read(tries - 1);
        if (alive) setIntent({ fen });
      }
    };
    read();
    return () => {
      alive = false;
    };
  }, [fen, queue, enabled, busy]); // eslint-disable-line react-hooks/exhaustive-deps

  const evaluateCurrent = useCallback(async () => {
    if (!queue) return undefined;
    const keep = target ? [target.before, target.after] : [];
    return (await queue.request([...keep, fen])).at(-1);
  }, [queue, key, fen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Self practice: always analyse the position on the board.
  useEffect(() => {
    if (!enabled || !both) return;
    let alive = true;
    evaluateCurrent()
      .then((e) => alive && e && setLive({ fen, eval: e }))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [evaluateCurrent, enabled, both, fen]);

  const hint = async (): Promise<string | undefined> => {
    if (game.turn() !== playerColor) return undefined;
    const best = (await evaluateCurrent())?.bestMove;
    return best ? moveLineUciToSan(fen)(best) : undefined;
  };

  // "Nên làm gì?": the checklist always works from chess.js; the engine adds the concrete plan.
  const plan = async (): Promise<string[]> => {
    try {
      return planAdvice(fen, await evaluateCurrent());
    } catch {
      return planAdvice(fen);
    }
  };

  return {
    feedback,
    hint,
    plan,
    busy,
    // undefined: still reading; value undefined: nothing to say.
    intent: intent?.fen === fen ? intent : undefined,
    live: live?.fen === fen ? live.eval : undefined,
  };
};
