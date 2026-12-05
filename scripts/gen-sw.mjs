// Writes out/sw.js listing every exported file, so the app works offline after one visit.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const BASE = "/chess-practice";
const OUT = "out";

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const files = walk(OUT)
  .map((p) => `${BASE}/${path.relative(OUT, p).split(path.sep).join("/")}`)
  .filter((f) => !f.endsWith("/sw.js") && !f.endsWith("/.nojekyll"))
  .sort();

const hash = createHash("sha256");
for (const f of files) hash.update(f).update(readFileSync(path.join(OUT, f.slice(BASE.length + 1))));
const cache = `cp-${hash.digest("hex").slice(0, 12)}`;

const sw = readFileSync("scripts/sw.template.js", "utf8")
  .replace("__CACHE__", cache)
  .replace("__BASE__", BASE)
  .replace("__FILES__", JSON.stringify(files));
writeFileSync(path.join(OUT, "sw.js"), sw);
console.log(`sw.js: ${files.length} files, cache ${cache}`);
