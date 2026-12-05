import { Chess, Move } from "chess.js";
import { Bot } from "@/data/bots";
import { UciEngine } from "@/lib/engine/uciEngine";
import { MaiaLike, PolicyEntry } from "@/lib/maia/maiaClient";

export const toPolicy = (moves: Map<string, number>): PolicyEntry[] =>
  [...moves.entries()]
    .map(([uci, probability]) => ({ uci, probability }))
    .sort((a, b) => b.probability - a.probability);

export const sampleMove = (
  policy: PolicyEntry[],
  temperature: number,
  rand: () => number = Math.random,
  topP = 0.9
): string => {
  if (temperature === 0) {
    return policy.reduce((a, b) => (b.probability > a.probability ? b : a)).uci;
  }
  // Nucleus sampling: drop the long tail of <1% moves that adds up to random blunders.
  const sorted = [...policy].sort((a, b) => b.probability - a.probability);
  const total = sorted.reduce((a, p) => a + p.probability, 0);
  const nucleus: PolicyEntry[] = [];
  let mass = 0;
  for (const p of sorted) {
    nucleus.push(p);
    mass += p.probability;
    if (mass >= topP * total - 1e-9) break; // tolerance: 0.6 + 0.3 < 0.9 in floating point
  }
  policy = nucleus;
  const weights = policy.map((p) => p.probability ** (1 / temperature));
  let r = rand() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < policy.length; i++) {
    r -= weights[i];
    if (r < 0) return policy[i].uci;
  }
  return policy[policy.length - 1].uci;
};

export const applyUciMove = (game: Chess, uci: string): Move =>
  game.move({
    from: uci.slice(0, 2),
    to: uci.slice(2, 4),
    promotion: uci[4],
  });

export const getBotMove = async (
  bot: Bot,
  fen: string,
  deps: { maia: MaiaLike; stockfish: UciEngine }
): Promise<string | undefined> => {
  if (new Chess(fen).isGameOver()) return undefined;
  if (bot.engine === "stockfish") {
    return deps.stockfish.getEngineNextMove(fen, bot.elo, 12);
  }
  return sampleMove(await deps.maia.predict(fen, bot.elo), 1);
};
