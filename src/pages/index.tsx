import {
  Button,
  Card,
  CardActionArea,
  CardContent,
  Grid2 as Grid,
  Stack,
  Typography,
} from "@mui/material";
import { Icon } from "@iconify/react";
import NextLink from "next/link";
import { useEffect, useState } from "react";
import { PageTitle } from "@/components/pageTitle";
import { formatRating } from "@/lib/rating";
import { loadActiveGame, loadProfile } from "@/lib/storage";

const SECTIONS = [
  {
    href: "/learn",
    icon: "mdi:school",
    title: "Học",
    text: "Luật chơi, chiến thuật, tư duy và tàn cuộc",
  },
  {
    href: "/openings",
    icon: "mdi:book-open-variant",
    title: "Khai cuộc",
    text: "Học và luyện các khai cuộc phổ biến",
  },
  {
    href: "/play",
    icon: "streamline:chess-pawn",
    title: "Chơi với bot",
    text: "Ván tính điểm có đồng hồ, hoặc luyện tập có nhận xét",
  },
  {
    href: "/rating",
    icon: "mdi:chart-line",
    title: "Đánh giá",
    text: "Elo của bạn và tiến bộ theo thời gian",
  },
];

export default function Home() {
  const [rating, setRating] = useState<string | null>(null);
  const [hasActiveGame, setHasActiveGame] = useState(false);

  useEffect(() => {
    setRating(formatRating(loadProfile().rating));
    setHasActiveGame(!!loadActiveGame());
  }, []);

  return (
    <Stack alignItems="center" gap={3} padding={2}>
      <PageTitle title="Luyện Cờ Vua" />
      <Typography variant="h4" textAlign="center">
        Luyện Cờ Vua
      </Typography>
      {rating && (
        <Typography>Elo hiện tại (thang chess.com): {rating}</Typography>
      )}
      {hasActiveGame && (
        <Button component={NextLink} href="/play" variant="contained">
          Tiếp tục ván đang dở
        </Button>
      )}
      <Grid container spacing={2} justifyContent="center" maxWidth={800}>
        {SECTIONS.map((s) => (
          <Grid key={s.href} size={{ xs: 12, sm: 6 }}>
            <Card>
              <CardActionArea component={NextLink} href={s.href}>
                <CardContent>
                  <Stack direction="row" gap={2} alignItems="center">
                    <Icon icon={s.icon} width={36} />
                    <Stack>
                      <Typography variant="h6">{s.title}</Typography>
                      <Typography variant="body2">{s.text}</Typography>
                    </Stack>
                  </Stack>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
}
