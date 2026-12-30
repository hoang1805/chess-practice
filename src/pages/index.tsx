import { Icon } from "@iconify/react";
import { OPENING_COURSES } from "@/data/openingCourse";
import {
  Button,
  Card,
  CardActionArea,
  Grid2 as Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import NextLink from "next/link";
import { useEffect, useState } from "react";
import { PageTitle } from "@/components/pageTitle";
import { LESSONS } from "@/data/lessons";
import { isLessonDone } from "@/lib/progress";
import { loadActiveGame, loadProfile } from "@/lib/storage";

const SECTIONS = [
  {
    href: "/learn",
    icon: "mdi:school",
    title: "Học",
    text: "Luật chơi, chiến thuật, tư duy, tàn cuộc",
  },
  {
    href: "/puzzles",
    icon: "mdi:puzzle",
    title: "Giải thế cờ",
    text: "Hơn 1.000 bài theo chủ đề và trình độ",
  },
  {
    href: "/practice",
    icon: "mdi:swap-horizontal",
    title: "Tự luyện",
    text: "Tự đi hai bên, không cần bot",
  },
  {
    href: "/openings",
    icon: "mdi:book-open-variant",
    title: "Khai cuộc",
    text: `Luyện ${OPENING_COURSES.length} khai cuộc phổ biến`,
  },
  {
    href: "/rating",
    icon: "mdi:chart-line",
    title: "Đánh giá",
    text: "Elo và tiến bộ của bạn",
  },
  {
    href: "/analysis",
    icon: "streamline:magnifying-glass-solid",
    title: "Phân tích",
    text: "Xem lại ván đấu với engine",
  },
];

export default function Home() {
  const [rating, setRating] = useState<number | null>(null);
  const [hasActiveGame, setHasActiveGame] = useState(false);
  const [nextLesson, setNextLesson] = useState<{
    id: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    setRating(loadProfile().rating);
    setHasActiveGame(!!loadActiveGame());
    setNextLesson(LESSONS.find((l) => !isLessonDone(l.id)) ?? null);
  }, []);

  return (
    <Stack alignItems="center" gap={2.5} px={2} py={1} maxWidth={640} mx="auto">
      <PageTitle title="Luyện Cờ Vua" />

      <Paper sx={{ p: 2, width: "100%" }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Stack>
            <Typography variant="body2" color="text.secondary">
              Elo của bạn (thang chess.com)
            </Typography>
            <Typography variant="h4" fontWeight={700}>
              {rating ?? "…"}
            </Typography>
          </Stack>
          <Icon icon="streamline:chess-pawn" width={40} aria-hidden />
        </Stack>
      </Paper>

      <Button
        component={NextLink}
        href="/play"
        variant="contained"
        size="large"
        fullWidth
      >
        {hasActiveGame ? "Tiếp tục ván đang dở" : "Chơi với bot"}
      </Button>

      {nextLesson && (
        <Button
          component={NextLink}
          href={`/learn/${nextLesson.id}`}
          variant="outlined"
          color="primary"
          fullWidth
          endIcon={<Icon icon="mdi:arrow-right" aria-hidden />}
          sx={{ justifyContent: "space-between", textAlign: "left", py: 1.25 }}
        >
          Bài học tiếp theo: {nextLesson.title}
        </Button>
      )}

      <Grid container spacing={1.5} width="100%">
        {SECTIONS.map((s) => (
          <Grid key={s.href} size={6}>
            <Card sx={{ height: "100%" }}>
              <CardActionArea
                component={NextLink}
                href={s.href}
                sx={{ p: 2, height: "100%" }}
              >
                <Stack gap={1}>
                  <Icon icon={s.icon} width={28} aria-hidden />
                  <Typography fontWeight={700}>{s.title}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {s.text}
                  </Typography>
                </Stack>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
}
