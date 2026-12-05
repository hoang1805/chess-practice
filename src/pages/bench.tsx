import { Button, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { PageTitle } from "@/components/pageTitle";
import { MaiaClient } from "@/lib/maia/maiaClient";
import { Stockfish18 } from "@/lib/engine/stockfish18";

// Benchmark page for the phone: decides PRACTICE_DEPTH (see plan Task 4).
const FENS = [
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  "r1bq1rk1/pp2bppp/2n1pn2/3p4/2PP4/2N2N2/PP2BPPP/R2QKB1R w KQ - 0 9",
  "r2q1rk1/1b2bppp/p2ppn2/1p6/3NP3/1BN1B3/PPP2PPP/R2Q1RK1 w - - 0 12",
];

const median = (xs: number[]) =>
  [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

export default function Bench() {
  const [lines, setLines] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const log = (l: string) => setLines((prev) => [...prev, l]);

  const run = async () => {
    setRunning(true);
    setLines([]);
    try {
      let t = performance.now();
      const maia = await MaiaClient.create();
      log(
        `Maia: tải model + lần chạy đầu ${Math.round(performance.now() - t)} ms`
      );

      const maiaTimes: number[] = [];
      for (let i = 0; i < 10; i++) {
        for (const fen of FENS) {
          t = performance.now();
          await maia.predict(fen, 1500);
          maiaTimes.push(performance.now() - t);
        }
      }
      log(`Maia: mỗi nước (trung vị) ${Math.round(median(maiaTimes))} ms`);
      maia.shutdown();

      t = performance.now();
      const sf = await Stockfish18.create();
      log(`Stockfish: khởi động ${Math.round(performance.now() - t)} ms`);
      for (const depth of [10, 12, 14, 16, 18]) {
        const times: number[] = [];
        for (const fen of FENS) {
          t = performance.now();
          await sf.evaluatePositionWithUpdate({ fen, depth, multiPv: 2 });
          times.push(performance.now() - t);
        }
        log(
          `Stockfish độ sâu ${depth}: trung vị ${Math.round(median(times))} ms`
        );
      }
      sf.shutdown();
      log("Xong. Gửi các con số này cho Claude.");
    } catch (e) {
      log(`Lỗi: ${String(e)}`);
    }
    setRunning(false);
  };

  return (
    <Stack padding={2} gap={2} alignItems="center">
      <PageTitle title="Đo tốc độ" />
      <Typography variant="h5">Đo tốc độ trên máy này</Typography>
      <Button variant="contained" onClick={run} disabled={running}>
        {running ? "Đang đo…" : "Bắt đầu đo"}
      </Button>
      {lines.map((l) => (
        <Typography key={l}>{l}</Typography>
      ))}
    </Stack>
  );
}
