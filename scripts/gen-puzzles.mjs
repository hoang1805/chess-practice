// One-off: picks beginner-friendly puzzles from Lichess CSV exports (public domain, database.lichess.org).
// usage: node scripts/gen-puzzles.mjs a.csv b.csv ...  writes src/data/puzzles.json
import { Chess } from "chess.js";
import { readFileSync, writeFileSync } from "fs";

// theme -> how many puzzles to take; a puzzle keeps every listed theme it has.
const QUOTA = {
  mateIn1: 160,
  mateIn2: 160,
  mateIn3: 60,
  backRankMate: 60,
  hangingPiece: 110,
  fork: 140,
  pin: 90,
  skewer: 70,
  discoveredAttack: 80,
  trappedPiece: 60,
  deflection: 60,
  sacrifice: 80,
  defensiveMove: 70,
  promotion: 60,
  opening: 80,
  endgame: 120,
};
const seen = new Set();
const pool = [];
for (const file of process.argv.slice(2)) {
  const [head, ...rows] = readFileSync(file, "utf8").trim().split(/\r?\n/);
  const col = Object.fromEntries(head.split(",").map((h, i) => [h, i]));
  for (const row of rows) {
    const c = row.split(",");
    const id = c[col.PuzzleId];
    const rating = +c[col.Rating];
    if (seen.has(id) || !(rating >= 399 && rating <= 2000)) continue;
    // Settled rating, liked by players, played enough.
    if (+c[col.RatingDeviation] > 110 || +c[col.Popularity] < 80) continue;
    if (+c[col.NbPlays] < 100) continue;
    const moves = c[col.Moves].split(" ");
    if (moves.length > 6) continue;
    // The lesson board always promotes to a queen.
    if (moves.some((m, i) => i % 2 && m[4] && m[4] !== "q")) continue;
    const themes = c[col.Themes].split(" ").filter((t) => t in QUOTA);
    if (!themes.length) continue;
    const g = new Chess(c[col.FEN]);
    try {
      for (const m of moves)
        g.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
    } catch {
      continue;
    }
    if (c[col.Themes].includes("mateIn") && !g.isCheckmate()) continue;
    seen.add(id);
    pool.push({ id, fen: c[col.FEN], moves: moves.join(" "), rating, themes });
  }
}
const picked = new Map();
const spread = (list, n) =>
  // evenly over the rating range, so every level has something to solve
  list.length <= n
    ? list
    : Array.from({ length: n }, (_, i) => list[Math.floor((i * list.length) / n)]);
for (const [theme, n] of Object.entries(QUOTA)) {
  const list = pool
    .filter((p) => p.themes.includes(theme))
    .sort((a, b) => a.rating - b.rating);
  // two thirds from the easier half: the app is for beginners
  const half = list.filter((p) => p.rating < 1200);
  const rest = list.filter((p) => p.rating >= 1200);
  for (const p of [...spread(half, Math.ceil((n * 2) / 3)), ...spread(rest, Math.floor(n / 3))])
    picked.set(p.id, p);
}
const out = [...picked.values()].sort((a, b) => a.rating - b.rating);
writeFileSync(
  "src/data/puzzles.json",
  "[\n" + out.map((p) => JSON.stringify([p.id, p.fen, p.moves, p.rating, p.themes])).join(",\n") + "\n]\n"
);
const n = {};
for (const p of out) for (const t of p.themes) n[t] = (n[t] ?? 0) + 1;
console.log(pool.length, "usable,", out.length, "picked", n);
