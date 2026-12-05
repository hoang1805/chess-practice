// Test-only: Stockfish (npm "stockfish", lite single-thread) driven from Node.
import { createRequire } from "node:module";

type Analysis = { bestmove: string; cp?: number; mate?: number }; // side-to-move POV

const require = createRequire(import.meta.url);
let engine: { processCommand(cmd: string): void; terminate(): void } | null =
  null;
let listener: ((line: string) => void) | null = null;
let queue: Promise<unknown> = Promise.resolve();

const getEngine = () => {
  engine ??= require("stockfish")("lite-single", (line: string) =>
    listener?.(line)
  );
  return engine!;
};

export const analyse = (fen: string, depth = 18): Promise<Analysis> => {
  const run = () =>
    new Promise<Analysis>((resolve) => {
      let last: Omit<Analysis, "bestmove"> = {};
      listener = (line) => {
        const cp = line.match(/ score cp (-?\d+)/);
        const mate = line.match(/ score mate (-?\d+)/);
        if (line.startsWith("info") && (cp || mate)) {
          last = cp ? { cp: Number(cp[1]) } : { mate: Number(mate![1]) };
        }
        if (line.startsWith("bestmove"))
          resolve({ bestmove: line.split(" ")[1], ...last });
      };
      const e = getEngine();
      e.processCommand("ucinewgame");
      e.processCommand(`position fen ${fen}`);
      e.processCommand(`go depth ${depth}`);
    });
  const p = queue.then(run);
  queue = p.catch(() => undefined);
  return p;
};

export const stopEngine = () => {
  engine?.terminate();
  engine = null;
};
