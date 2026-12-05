import { Maia3 } from "maia3-js/web";

type Request = { id: number; fen: string; selfElo: number };

let maia: Maia3 | null = null;
let loading: Promise<void> | null = null;

const load = (base: string) => {
  maia ??= new Maia3({
    variant: "5m",
    url: `${base}/models/maia3_5m.onnx`,
    wasmPaths: `${base}/ort/`,
    numThreads: 1, // GitHub Pages can't send COOP/COEP, so no SharedArrayBuffer
  });
  loading ??= maia.load();
  return loading;
};

self.onmessage = async (e: MessageEvent<Request & { base: string }>) => {
  const { id, fen, selfElo, base } = e.data;
  try {
    await load(base);
    const r = await maia!.predict({ fen, selfElo, topK: 0 });
    self.postMessage({ id, moves: [...r.moves.entries()] });
  } catch (error) {
    self.postMessage({ id, error: String(error) });
  }
};
