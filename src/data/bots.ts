export type Bot = {
  id: string;
  name: string;
  label: string; // chess.com rating, as shown to the user
  rating: number; // same, as a number; the opponent rating when a rated game is scored
  engine: "maia" | "stockfish";
  elo: number; // Maia selfElo / Stockfish UCI_Elo (Lichess scale)
};

const maia = (label: string, name: string, elo: number): Bot => ({
  id: `maia-${elo}`,
  name,
  label,
  rating: Number(label),
  engine: "maia",
  elo,
});

const stockfish = (label: string, name: string, elo: number): Bot => ({
  id: `sf-${elo}`,
  name,
  label,
  rating: Number(label),
  engine: "stockfish",
  elo,
});

export const BOTS: Bot[] = [
  maia("200", "Bé Na", 550),
  maia("400", "Tí", 800),
  maia("600", "Tèo", 979),
  maia("800", "Bin", 1165),
  maia("1000", "Lan", 1352),
  maia("1200", "Minh", 1518),
  maia("1400", "Hùng", 1659),
  maia("1600", "Thảo", 1793),
  maia("1800", "Quân", 1938),
  maia("2000", "Thầy Sơn", 2100),
  stockfish("2200", "Kiện tướng", 2200),
  stockfish("2500", "Đại kiện tướng", 2500),
];

export const recommendBot = (rating: number): Bot =>
  BOTS.reduce((best, bot) => {
    const d = Math.abs(bot.rating - rating);
    const bestD = Math.abs(best.rating - rating);
    return d < bestD || (d === bestD && bot.rating > best.rating) ? bot : best;
  });
