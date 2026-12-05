import { readFileSync } from "node:fs";
import vm from "node:vm";
import { expect, test } from "vitest";

test("service worker precache bypasses the HTTP cache", async () => {
  const src = readFileSync("scripts/sw.template.js", "utf8")
    .replace("__CACHE__", "cp-test")
    .replace("__BASE__", "/chess-practice")
    .replace("__FILES__", JSON.stringify(["/chess-practice/index.html"]));
  const listeners: Record<string, (e: unknown) => void> = {};
  let added: { url: string; cache: string }[] = [];
  const sandbox = {
    self: {
      addEventListener: (t: string, f: (e: unknown) => void) =>
        (listeners[t] = f),
      skipWaiting: () => undefined,
    },
    caches: {
      open: async () => ({
        addAll: async (reqs: { url: string; cache: string }[]) =>
          void (added = reqs),
      }),
    },
    Request: class {
      constructor(
        public url: string,
        public init: { cache?: string } = {}
      ) {}
      get cache() {
        return this.init.cache ?? "default";
      }
    },
  };
  vm.runInNewContext(src, sandbox);
  let done: Promise<unknown> = Promise.resolve();
  listeners.install({ waitUntil: (p: Promise<unknown>) => (done = p) });
  await done;
  expect(added.map((r) => r.cache)).toEqual(["reload"]);
});
