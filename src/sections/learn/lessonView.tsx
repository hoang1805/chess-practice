import { Button, Divider, Stack, Typography } from "@mui/material";
import NextLink from "next/link";
import { useState } from "react";
import MiniBoard from "@/components/miniBoard";
import { PUZZLE_THEMES } from "@/data/puzzleThemes";
import { markLessonDone } from "@/lib/progress";
import { Lesson } from "@/types/lesson";
import ExerciseBoard from "./exerciseBoard";

export default function LessonView({
  lesson,
  nextId,
}: {
  lesson: Lesson;
  nextId?: string;
}) {
  const exercises = lesson.sections.filter((s) => s.exercise).length;
  const [solved, setSolved] = useState(0);

  const onSolved = () =>
    setSolved((n) => {
      if (n + 1 >= exercises) markLessonDone(lesson.id);
      return n + 1;
    });

  return (
    <Stack gap={3} maxWidth={560} width="100%" padding={2}>
      <Typography variant="h5">{lesson.title}</Typography>
      {lesson.sections.map((s, i) => (
        <Stack key={i} gap={1.5} alignItems="center">
          <Typography alignSelf="stretch">{s.text}</Typography>
          {s.fen && !s.exercise && <MiniBoard fen={s.fen} arrows={s.arrows} />}
          {s.exercise && (
            <ExerciseBoard exercise={s.exercise} onSolved={onSolved} />
          )}
          <Divider flexItem />
        </Stack>
      ))}
      {exercises > 0 && (
        <Typography textAlign="center">
          Đã làm đúng {Math.min(solved, exercises)}/{exercises} bài tập
        </Typography>
      )}
      {lesson.practice && (
        <Button
          component={NextLink}
          href={`/puzzles?theme=${lesson.practice}`}
          variant="outlined"
          sx={{ minHeight: 48 }}
        >
          Luyện thế cờ: {PUZZLE_THEMES[lesson.practice].label}
        </Button>
      )}
      <Stack direction="row" justifyContent="center" gap={2}>
        <Button component={NextLink} href="/learn" variant="outlined">
          Danh sách bài học
        </Button>
        {nextId && (
          <Button
            component={NextLink}
            href={`/learn/${nextId}`}
            variant="contained"
          >
            Bài tiếp theo
          </Button>
        )}
      </Stack>
    </Stack>
  );
}
