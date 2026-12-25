import { toPolicy } from "@/lib/bot";

export type PolicyEntry = { uci: string; probability: number };

export interface MaiaLike {
  predict(fen: string, selfElo: number): Promise<PolicyEntry[]>;
}

type Pending = {
  resolve: (p: PolicyEntry[]) => void;
  reject: (e: Error) => void;
};

export class MaiaClient implements MaiaLike {
  private nextId = 0;
  private pending = new Map<number, Pending>();

  private constructor(private worker: Worker) {
    worker.onmessage = (e) => {
      const { id, moves, error } = e.data;
      const p = this.pending.get(id);
      if (!p) return;
      this.pending.delete(id);
      if (error) p.reject(new Error(error));
      else p.resolve(toPolicy(new Map(moves)));
    };
  }

  static async create(): Promise<MaiaClient> {
    const worker = new Worker(new URL("./maia.worker.ts", import.meta.url), {
      type: "module",
    });
    const client = new MaiaClient(worker);
    // Warm up: loads the model so the first bot move isn't slow.
    await client.predict(
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      1500
    );
    return client;
  }

  predict(fen: string, selfElo: number): Promise<PolicyEntry[]> {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.worker.postMessage({
        id,
        fen,
        selfElo,
        base: `${self.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}`,
      });
    });
  }

  shutdown() {
    this.worker.terminate();
  }
}

// One Maia worker for the whole app: loading the model is the slow part.
let shared: Promise<MaiaClient> | null = null;
export const getMaia = (): Promise<MaiaClient> => {
  shared ??= MaiaClient.create().catch((e) => {
    shared = null; // retry on the next request
    throw e;
  });
  return shared;
};

export const predictHuman = async (fen: string, elo: number) =>
  (await getMaia()).predict(fen, elo);
