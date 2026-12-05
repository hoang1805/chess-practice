// Copies the Maia model and ONNX Runtime wasm from node_modules into public/ (gitignored).
import { copyFileSync, mkdirSync } from "node:fs";

const copies = [
  ["node_modules/maia3-js/models/maia3_5m.onnx", "public/models/maia3_5m.onnx"],
  ["node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm", "public/ort/ort-wasm-simd-threaded.wasm"],
  ["node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs", "public/ort/ort-wasm-simd-threaded.mjs"],
];

for (const [from, to] of copies) {
  mkdirSync(to.slice(0, to.lastIndexOf("/")), { recursive: true });
  copyFileSync(from, to);
}
console.log(`copied ${copies.length} assets`);
