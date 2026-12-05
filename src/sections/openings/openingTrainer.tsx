import { Alert, Button, Stack, Typography } from "@mui/material";
import { Chess } from "chess.js";
import { useEffect, useState } from "react";
import MiniBoard from "@/components/miniBoard";
import { applyUciMove } from "@/lib/bot";
import { OpeningCourse } from "@/types/openingCourse";

export default function OpeningTrainer({ course }: { course: OpeningCourse }) {
  const [ply, setPly] = useState(0);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const fenAt = (n: number) => {
    const g = new Chess();
    course.moves.slice(0, n).forEach((m) => g.move(m.san));
    return g.fen();
  };
  const fen = fenAt(ply);
  const done = ply >= course.moves.length;
  const playerToMove = !done && new Chess(fen).turn() === course.side;

  // Play the opponent's book moves automatically.
  useEffect(() => {
    if (done || playerToMove) return;
    const id = setTimeout(() => setPly((p) => p + 1), 500);
    return () => clearTimeout(id);
  }, [ply, done, playerToMove]);

  const onMove = (uci: string): boolean => {
    if (!playerToMove) return false;
    const expected = course.moves[ply];
    const g = new Chess(fen);
    let san: string;
    try {
      san = applyUciMove(g, uci).san;
    } catch {
      return false;
    }
    if (san !== expected.san) {
      setMessage({
        ok: false,
        text: `Trong khai cuộc này, nước chính là ${expected.san}: ${expected.why}`,
      });
      return false;
    }
    setMessage({ ok: true, text: `${san}: ${expected.why}` });
    setPly(ply + 1);
    return true;
  };

  const last = ply > 0 ? course.moves[ply - 1] : null;

  return (
    <Stack gap={2} alignItems="center" maxWidth={520} width="100%" padding={2}>
      <Typography variant="h5" textAlign="center">
        {course.name}
      </Typography>
      <Typography variant="body2">{course.summary}</Typography>
      <Typography>
        Bạn cầm quân {course.side === "w" ? "Trắng" : "Đen"} · nước{" "}
        {Math.min(ply, course.moves.length)}/{course.moves.length}
      </Typography>
      <MiniBoard
        fen={fen}
        orientation={course.side === "w" ? "white" : "black"}
        onMove={onMove}
      />
      {message && (
        <Alert severity={message.ok ? "success" : "warning"}>
          {message.text}
        </Alert>
      )}
      {!message?.ok && last && new Chess(fen).turn() === course.side && (
        <Typography variant="body2">
          Đối thủ vừa đi {last.san}: {last.why}
        </Typography>
      )}
      {done && (
        <Alert severity="info">
          Hoàn thành biến chính! Hãy làm lại vài lần cho thuộc.
        </Alert>
      )}
      <Button
        variant="outlined"
        onClick={() => {
          setPly(0);
          setMessage(null);
        }}
      >
        Làm lại từ đầu
      </Button>
    </Stack>
  );
}
