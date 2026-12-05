export const assetsReady = (cached: string[], required: string[]): boolean => {
  const have = new Set(cached);
  return required.every((r) => have.has(r));
};

export const firstLoadMessage = (
  online: boolean,
  ready: boolean
): string | null => {
  if (ready) return null;
  return online
    ? "Đang tải dữ liệu để dùng offline…"
    : "Cần kết nối mạng để tải dữ liệu lần đầu";
};

// The heavy files without which bots and analysis cannot run.
export const REQUIRED_ASSETS = [
  "/models/maia3_5m.onnx",
  "/ort/ort-wasm-simd-threaded.wasm",
  "/engines/stockfish-18/stockfish-18-lite-single.wasm",
];
