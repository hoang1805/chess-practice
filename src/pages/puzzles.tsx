import { Alert, Button, Chip, Paper, Stack, Typography } from "@mui/material";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { PageTitle } from "@/components/pageTitle";
import { PUZZLE_THEMES, PuzzleTheme } from "@/data/puzzleThemes";
import {
  loadPuzzleProgress,
  nextPuzzle,
  Puzzle,
  PuzzleFilter,
  PuzzleProgress,
  recordPuzzle,
  savePuzzleProgress,
} from "@/lib/puzzles";
import ExerciseBoard from "@/sections/learn/exerciseBoard";

const THEMES = Object.keys(PUZZLE_THEMES) as PuzzleTheme[];

export default function Puzzles() {
  const router = useRouter();
  const [progress, setProgress] = useState<PuzzleProgress | null>(null);
  const [filter, setFilter] = useState<PuzzleFilter>("all");
  const [puzzle, setPuzzle] = useState<Puzzle | undefined>();
  const [failed, setFailed] = useState(false);
  const [solved, setSolved] = useState(false);
  const [change, setChange] = useState(0);

  const load = (p: PuzzleProgress, f: PuzzleFilter) => {
    setFilter(f);
    setPuzzle(nextPuzzle(p, f, puzzle?.id));
    setFailed(false);
    setSolved(false);
    setChange(0);
  };

  // Lessons link here with ?theme=…
  useEffect(() => {
    if (!router.isReady) return;
    const p = loadPuzzleProgress();
    setProgress(p);
    const theme = THEMES.find((t) => t === router.query.theme);
    load(p, theme ?? "all");
  }, [router.isReady, router.query.theme]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!progress) return <PageTitle title="Giải thế cờ" />;

  // Scored once: at the first mistake or hint, or at a clean solve.
  const record = (clean: boolean) => {
    if (!puzzle || failed || solved) return;
    const next = recordPuzzle(progress, puzzle, clean);
    setChange(next.rating - progress.rating);
    setProgress(next);
    savePuzzleProgress(next);
  };

  const filters: { id: PuzzleFilter; label: string }[] = [
    { id: "all", label: "Tất cả" },
    ...(progress.missed.length || filter === "missed"
      ? [
          {
            id: "missed" as const,
            label: `Làm lại bài sai (${progress.missed.length})`,
          },
        ]
      : []),
    ...THEMES.map((t) => ({ id: t, label: PUZZLE_THEMES[t].label })),
  ];

  return (
    <Stack gap={1.5} px={2} py={1} maxWidth={520} mx="auto">
      <PageTitle title="Giải thế cờ" />
      <Stack direction="row" justifyContent="space-between" alignItems="end">
        <Typography variant="h5" component="h1" noWrap>
          Giải thế cờ
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Điểm <b>{progress.rating}</b>
          {change !== 0 && ` (${change > 0 ? "+" : ""}${change})`} · đúng{" "}
          {progress.solved}
        </Typography>
      </Stack>

      <Stack
        direction="row"
        gap={1}
        sx={{ overflowX: "auto", pb: 0.5 }}
        role="radiogroup"
        aria-label="Chủ đề"
      >
        {filters.map((f) => (
          <Chip
            key={f.id}
            role="radio"
            aria-checked={filter === f.id}
            label={f.label}
            color={filter === f.id ? "primary" : "default"}
            variant={filter === f.id ? "filled" : "outlined"}
            onClick={() => load(progress, f.id)}
            sx={{ minHeight: 40, flexShrink: 0 }}
          />
        ))}
      </Stack>

      {puzzle ? (
        <ExerciseBoard
          key={puzzle.id}
          exercise={puzzle.exercise}
          highlight={[puzzle.opponentMove.from, puzzle.opponentMove.to]}
          onWrong={() => {
            record(false);
            setFailed(true);
          }}
          onSolved={() => {
            record(true);
            setSolved(true);
          }}
        />
      ) : (
        <Alert severity="success">Không còn bài nào cần làm lại.</Alert>
      )}

      {puzzle && (
        <Button
          variant={solved ? "contained" : "text"}
          onClick={() => load(progress, filter)}
          sx={{ minHeight: 48 }}
        >
          {solved ? "Bài tiếp theo" : "Bỏ qua, bài khác"}
        </Button>
      )}
      {puzzle && solved && (
        <Paper variant="outlined" sx={{ p: 1.5 }}>
          <Typography fontWeight={700}>
            {puzzle.themes.map((t) => PUZZLE_THEMES[t].label).join(" · ")} (độ
            khó {puzzle.rating})
          </Typography>
          <Typography variant="body2">
            {PUZZLE_THEMES[puzzle.themes[0]].idea}
          </Typography>
        </Paper>
      )}
      <Typography variant="caption" color="text.secondary">
        Thế cờ lấy từ ván thật trên Lichess (dữ liệu công cộng).
      </Typography>
    </Stack>
  );
}
