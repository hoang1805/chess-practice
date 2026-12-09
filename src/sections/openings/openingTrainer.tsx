import { Alert, Button, Chip, Stack, Typography } from "@mui/material";
import { Chess } from "chess.js";
import { useSetAtom } from "jotai";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import MiniBoard from "@/components/miniBoard";
import { applyUciMove } from "@/lib/bot";
import { candidates, courseLines } from "@/lib/openingLines";
import { pendingStartAtom } from "@/sections/play/states";
import { OpeningCourse } from "@/types/openingCourse";

type Pick = "random" | number;

export default function OpeningTrainer({ course }: { course: OpeningCourse }) {
  const router = useRouter();
  const setPendingStart = useSetAtom(pendingStartAtom);
  const lines = useMemo(() => courseLines(course), [course]);
  const [pick, setPick] = useState<Pick>("random");
  const [played, setPlayed] = useState<string[]>([]);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const pool = pick === "random" ? lines : [lines[pick]];
  const open = candidates(pool, played);
  const game = useMemo(() => {
    const g = new Chess();
    played.forEach((san) => g.move(san));
    return g;
  }, [played]);
  const finished = open.find((l) => l.moves.length === played.length);
  const done =
    !!finished && open.every((l) => l.moves.length === played.length);
  const playerToMove = !done && game.turn() === course.side;
  const total = Math.max(...open.map((l) => l.moves.length));

  const restart = (next: Pick = pick) => {
    setPick(next);
    setPlayed([]);
    setMessage(null);
  };

  // The opponent replies from the book; in random mode any line still open may be chosen.
  useEffect(() => {
    if (done || playerToMove) return;
    const next = open.filter((l) => l.moves.length > played.length);
    if (!next.length) return;
    const line = next[Math.floor(Math.random() * next.length)];
    const id = setTimeout(
      () => setPlayed((p) => [...p, line.moves[p.length].san]),
      500
    );
    return () => clearTimeout(id);
  }, [played, done, playerToMove]); // eslint-disable-line react-hooks/exhaustive-deps

  const onMove = (uci: string): boolean => {
    if (!playerToMove) return false;
    const expected = open.find((l) => l.moves.length > played.length)!.moves[
      played.length
    ];
    let san: string;
    try {
      san = applyUciMove(new Chess(game.fen()), uci).san;
    } catch {
      return false;
    }
    if (san !== expected.san) {
      setMessage({
        ok: false,
        text: `Trong khai cuộc này, nước đúng là ${expected.san}: ${expected.why}`,
      });
      return false;
    }
    setMessage({ ok: true, text: `${san}: ${expected.why}` });
    setPlayed([...played, san]);
    return true;
  };

  const last = played.length ? open[0].moves[played.length - 1] : null;

  const playOn = () => {
    const g = new Chess();
    played.forEach((san) => g.move(san));
    g.setHeader("Event", `Luyện khai cuộc: ${course.name}`);
    setPendingStart({ pgn: g.pgn(), color: course.side });
    router.push("/play");
  };

  return (
    <Stack
      gap={1.5}
      alignItems="center"
      maxWidth={520}
      width="100%"
      padding={2}
    >
      <Typography variant="h5" width="100%">
        {course.name}
      </Typography>
      <Typography variant="body2" width="100%">
        {course.summary}
      </Typography>

      {lines.length > 1 && (
        <Stack
          direction="row"
          gap={1}
          width="100%"
          sx={{ overflowX: "auto", pb: 0.5 }}
          role="radiogroup"
          aria-label="Chọn biến để luyện"
        >
          {(["random", ...lines.map((_, i) => i)] as Pick[]).map((p) => (
            <Chip
              key={String(p)}
              role="radio"
              aria-checked={pick === p}
              label={p === "random" ? "🎲 Ngẫu nhiên" : lines[p].name}
              color={pick === p ? "primary" : "default"}
              variant={pick === p ? "filled" : "outlined"}
              onClick={() => restart(p)}
              sx={{ minHeight: 36, flexShrink: 0 }}
            />
          ))}
        </Stack>
      )}

      <Typography width="100%" color="text.secondary" variant="body2">
        Bạn cầm quân {course.side === "w" ? "Trắng" : "Đen"} · nước{" "}
        {played.length}/{total}
      </Typography>
      <MiniBoard
        fen={game.fen()}
        orientation={course.side === "w" ? "white" : "black"}
        onMove={onMove}
      />
      {message && (
        <Alert
          severity={message.ok ? "success" : "warning"}
          sx={{ width: "100%" }}
        >
          {message.text}
        </Alert>
      )}
      {!message?.ok && last && game.turn() === course.side && !done && (
        <Typography variant="body2" width="100%">
          Đối thủ vừa đi {last.san}: {last.why}
        </Typography>
      )}

      {done && finished && (
        <Stack gap={1} width="100%">
          <Alert severity="success">
            Hoàn thành biến{" "}
            {finished.name === "Chính" ? "chính" : `«${finished.name}»`}!
          </Alert>
          <Typography fontWeight={700}>Mindset đánh tiếp</Typography>
          <Stack component="ul" gap={0.5} sx={{ m: 0, pl: 2.5 }}>
            {finished.plan.map((p) => (
              <Typography component="li" key={p} variant="body2">
                {p}
              </Typography>
            ))}
          </Stack>
          <Stack direction="row" gap={1}>
            <Button
              variant="contained"
              onClick={playOn}
              sx={{ flex: 1, minHeight: 48 }}
            >
              Đánh tiếp với bot
            </Button>
            <Button
              variant="outlined"
              onClick={() => restart()}
              sx={{ flex: 1, minHeight: 48 }}
            >
              Luyện lại
            </Button>
          </Stack>
        </Stack>
      )}

      {!done && (
        <Button variant="text" onClick={() => restart()} sx={{ minHeight: 44 }}>
          Làm lại từ đầu
        </Button>
      )}
    </Stack>
  );
}
