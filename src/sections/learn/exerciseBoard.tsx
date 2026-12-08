import { Alert, Button, Stack, Typography } from "@mui/material";
import { Chess } from "chess.js";
import { useEffect, useState } from "react";
import MiniBoard from "@/components/miniBoard";
import { applyUciMove } from "@/lib/bot";
import { checkExerciseMove } from "@/lib/exercise";
import { Exercise } from "@/types/lesson";

export default function ExerciseBoard({
  exercise,
  onSolved,
}: {
  exercise: Exercise;
  onSolved: () => void;
}) {
  const [fen, setFen] = useState(exercise.fen);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<"idle" | "wrong" | "solved">("idle");
  const orientation =
    new Chess(exercise.fen).turn() === "w" ? "white" : "black";

  useEffect(() => {
    setFen(exercise.fen);
    setStep(0);
    setStatus("idle");
  }, [exercise]);

  const onMove = (uci: string): boolean => {
    if (status === "solved") return false;
    if (checkExerciseMove(exercise, step, fen, uci) === "wrong") {
      setStatus("wrong");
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
      <MiniBoard fen={fen} orientation={orientation} onMove={onMove} />
      {status === "wrong" && (
        <Alert severity="warning">Chưa đúng, thử lại nhé.</Alert>
      )}
      {status === "solved" && <Alert severity="success">Chính xác!</Alert>}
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
