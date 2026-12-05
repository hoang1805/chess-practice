import { expect, test } from "vitest";
import { asset } from "./asset";

test("asset prefixes the base path", () => {
  process.env.NEXT_PUBLIC_BASE_PATH = "/chess-practice";
  expect(asset("/icons/best.png")).toBe("/chess-practice/icons/best.png");
});
