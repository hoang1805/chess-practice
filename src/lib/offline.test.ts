import { expect, test } from "vitest";
import { assetsReady, firstLoadMessage } from "./offline";

test("first-load banner text", () => {
  expect(firstLoadMessage(false, false)).toBe(
    "Cần kết nối mạng để tải dữ liệu lần đầu"
  );
  expect(firstLoadMessage(true, false)).toBe(
    "Đang tải dữ liệu để dùng offline…"
  );
  expect(firstLoadMessage(false, true)).toBeNull();
  expect(firstLoadMessage(true, true)).toBeNull();
});

test("assets are ready only when every required file is cached", () => {
  const req = [
    "/chess-practice/models/maia3_5m.onnx",
    "/chess-practice/ort/ort-wasm-simd-threaded.wasm",
  ];
  expect(assetsReady(["/chess-practice/models/maia3_5m.onnx"], req)).toBe(
    false
  );
  expect(assetsReady([...req, "/chess-practice/index.html"], req)).toBe(true);
});
