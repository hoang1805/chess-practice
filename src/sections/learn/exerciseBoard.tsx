import { Alert, Button, Stack, Typography } from "@mui/material";
import { Chess, Square } from "chess.js";
import { useEffect, useState } from "react";
import MiniBoard from "@/components/miniBoard";
import { applyUciMove } from "@/lib/bot";
import { checkExerciseMove } from "@/lib/exercise";
import { PIECE_VI } from "@/lib/explain/labels";
import { Exercise } from "@/types/lesson";

export default function ExerciseBoard({
  exercise,
  onSolved,
  onWrong,
  highlight,
}: {
  exercise: Exercise;
  onSolved: () => void;
  /** A wrong move, or asking for a hint. */
  onWrong?: () => void;
  highlight?: string[];
}) {
  const [fen, setFen] = useState(exercise.fen);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<"idle" | "wrong" | "solved">("idle");
  // 0 none, 1 which piece, 2 the move itself; for the current step only.
  const [hint, setHint] = useState(0);
  const orientation =
    new Chess(exercise.fen).turn() === "w" ? "white" : "black";

  useEffect(() => {
    setFen(exercise.fen);
    setStep(0);
    setStatus("idle");
    setHint(0);
  }, [exercise]);

  const expected = status === "solved" ? undefined : exercise.solution[step];
  const piece = expected
    ? new Chess(fen).get(expected.slice(0, 2) as Square)
    : undefined;
  const from = expected?.slice(0, 2);

  const onMove = (uci: string): boolean => {
    if (status === "solved") return false;
    if (checkExerciseMove(exercise, step, fen, uci) === "wrong") {
      setStatus("wrong");
      onWrong?.();
      return false;
    }
    const g = new Chess(fen);
    try {
      applyUciMove(g, uci);
    } catch {
      return false;
    }
    const next = step + 1;
    setFen(g.fen());
    setStatus("idle");
    setHint(0);
    if (next >= exercise.solution.length) {
      setStep(next);
      setStatus("solved");
      onSolved();
      return true;
    }
    // Opponent's reply from the solution line.
    setTimeout(() => {
      applyUciMove(g, exercise.solution[next]);
      setFen(g.fen());
      setStep(next + 1);
    }, 400);
    return true;
  };

  return (
    <Stack gap={1} alignItems="center" width="100%">
      <Typography fontWeight={700}>{exercise.prompt}</Typography>
      <MiniBoard
        fen={fen}
        orientation={orientation}
        onMove={onMove}
        highlight={step === 0 && status !== "solved" ? highlight : undefined}
        arrows={
          hint === 2 && expected && piece
            ? [[expected.slice(0, 2), expected.slice(2, 4)]]
            : undefined
        }
      />
      {hint === 1 && piece && (
        <Alert severity="info">
          Quân cần đi: {PIECE_VI[piece.type]} ở {from}.
        </Alert>
      )}
      {status === "wrong" && (
        <Alert severity="warning">Chưa đúng, thử lại nhé.</Alert>
      )}
      {status === "solved" && <Alert severity="success">Chính xác!</Alert>}
      {status !== "solved" && hint < 2 && (
        <Button
          onClick={() => {
            setHint(hint + 1);
            onWrong?.();
          }}
          sx={{ minHeight: 44 }}
        >
          {hint ? "Xem đáp án" : "Gợi ý"}
        </Button>
      )}
      {status !== "idle" && (
        <Button
          size="small"
          onClick={() => {
            setFen(exercise.fen);
            setStep(0);
            setStatus("idle");
          }}
        >
          Làm lại từ đầu
        </Button>
      )}
    </Stack>
  );
}
