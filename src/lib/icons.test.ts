import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import { ICON_COLLECTIONS } from "./icons";

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".tsx") ? [p] : [];
  });

test("every icon used in the app is bundled (icons must work offline)", () => {
  const sets = readdirSync("node_modules/@iconify-json");
  // Any "set:name" string literal counts, including ternaries like done ? "mdi:a" : "mdi:b".
  const used = new Set(
    walk("src")
      .flatMap((f) => [
        ...readFileSync(f, "utf8").matchAll(/"([a-z0-9-]+):([a-z0-9-]+)"/g),
      ])
      .filter((m) => sets.includes(m[1]))
      .map((m) => `${m[1]}:${m[2]}`)
  );
  const bundled = new Set(
    ICON_COLLECTIONS.flatMap((c) =>
      Object.keys(c.icons).map((n) => `${c.prefix}:${n}`)
    )
  );
  const missing = [...used].filter((i) => !bundled.has(i));
  expect(missing).toEqual([]);
  expect(used.size).toBeGreaterThan(10);
});
