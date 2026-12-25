import { PositionEval } from "@/types/eval";

type Waiter = {
  resolve: (e: PositionEval) => void;
  reject: (e: Error) => void;
};

// One engine, one job at a time. `request` says which positions matter now: queued work for
// anything else (e.g. a prefetch made before an undo) is dropped instead of making you wait.
export const createEvalQueue = (
  run: (fen: string) => Promise<PositionEval>
) => {
  const cache = new Map<string, PositionEval>();
  const waiters = new Map<string, Waiter[]>();
  let queue: string[] = [];
  let running: string | null = null;

  const settle = (fen: string, result: PositionEval | Error) => {
    const ws = waiters.get(fen) ?? [];
    waiters.delete(fen);
    ws.forEach((w) =>
      result instanceof Error ? w.reject(result) : w.resolve(result)
    );
  };

  const pump = () => {
    if (running || !queue.length) return;
    const fen = queue.shift()!;
    running = fen;
    run(fen)
      .then((e) => {
        // An evaluation stopped early comes back empty: report it, but never cache it.
        if (!e.lines.length) throw new Error("evaluation aborted");
        cache.set(fen, e);
        settle(fen, e);
      })
      .catch((err) =>
        settle(fen, err instanceof Error ? err : new Error(String(err)))
      )
      .finally(() => {
        running = null;
        pump();
      });
  };

  const get = (fen: string, front: boolean): Promise<PositionEval> => {
    const hit = cache.get(fen);
    if (hit) return Promise.resolve(hit);
    const p = new Promise<PositionEval>((resolve, reject) => {
      waiters.set(fen, [...(waiters.get(fen) ?? []), { resolve, reject }]);
    });
    if (fen !== running && !queue.includes(fen)) {
      if (front) queue.unshift(fen);
      else queue.push(fen);
    }
    pump();
    return p;
  };

  return {
    request(fens: string[]): Promise<PositionEval[]> {
      const dropped = queue.filter((f) => !fens.includes(f));
      queue = queue.filter((f) => fens.includes(f));
      dropped.forEach((f) => settle(f, new Error("stale")));
      // Requested positions go first, in order.
      const missing = [...new Set(fens)].filter(
        (f) => !cache.has(f) && f !== running && !queue.includes(f)
      );
      queue = [...missing, ...queue];
      return Promise.all(fens.map((f) => get(f, true)));
    },
    prefetch(fen: string) {
      get(fen, false).catch(() => undefined);
    },
  };
};
