// Bundles every Iconify icon used in src/ into src/data/icons.json, so icons render offline
// (@iconify/react otherwise fetches them from api.iconify.design at runtime).
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".tsx") ? [p] : [];
  });

const sets = readdirSync("node_modules/@iconify-json");
const used = new Map();
for (const f of walk("src")) {
  // Any "set:name" literal of an installed icon set (also catches ternaries).
  for (const m of readFileSync(f, "utf8").matchAll(/"([a-z0-9-]+):([a-z0-9-]+)"/g)) {
    if (!sets.includes(m[1])) continue;
    if (!used.has(m[1])) used.set(m[1], new Set());
    used.get(m[1]).add(m[2]);
  }
}

const collections = [...used].sort().map(([prefix, names]) => {
  const full = JSON.parse(readFileSync(`node_modules/@iconify-json/${prefix}/icons.json`, "utf8"));
  const icons = {};
  for (const n of [...names].sort()) {
    const name = full.aliases?.[n]?.parent ?? n;
    if (!full.icons[name]) throw new Error(`Unknown icon ${prefix}:${n}`);
    icons[n] = full.icons[name];
  }
  return { prefix, width: full.width, height: full.height, icons };
});

writeFileSync("src/data/icons.json", JSON.stringify(collections) + "\n");
console.log(`icons.json: ${collections.reduce((a, c) => a + Object.keys(c.icons).length, 0)} icons`);
