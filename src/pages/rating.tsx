import {
  Button,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import NextLink from "next/link";
import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageTitle } from "@/components/pageTitle";
import { BOTS, recommendBot } from "@/data/bots";
import { formatRating, lichessToChesscom } from "@/lib/rating";
import { loadProfile, Profile } from "@/lib/storage";

const chartValue = (lichess: number) =>
  Math.round(lichessToChesscom(Math.min(Math.max(lichess, 800), 2800)));

export default function Rating() {
  const [profile, setProfile] = useState<Profile | null>(null);
  useEffect(() => setProfile(loadProfile()), []);
  if (!profile) return null;

  const provisional = profile.ratedGames < 10;
  const next = recommendBot(profile.rating);
  const chart = [
    { n: 0, elo: chartValue(800) },
    ...profile.history.map((h, i) => ({ n: i + 1, elo: chartValue(h.rating) })),
  ];
  const estimates = profile.history
    .slice(-10)
    .flatMap((h) => (h.estimatedElo ? [h.estimatedElo] : []));
  const avgEstimate = estimates.length
    ? estimates.reduce((a, b) => a + b, 0) / estimates.length
    : null;

  const perBot = BOTS.map((b) => {
    const games = profile.history.filter((h) => h.botId === b.id);
    return {
      bot: b,
      w: games.filter((g) => g.result === 1).length,
      d: games.filter((g) => g.result === 0.5).length,
      l: games.filter((g) => g.result === 0).length,
    };
  }).filter((r) => r.w + r.d + r.l > 0);

  return (
    <Stack
      alignItems="center"
      gap={2}
      padding={2}
      maxWidth={640}
      marginX="auto"
    >
      <PageTitle title="Đánh giá elo" />
      <Typography variant="h4">Elo của bạn</Typography>
      <Typography variant="h2" fontWeight={700}>
        {formatRating(profile.rating)}
      </Typography>
      <Stack direction="row" gap={1}>
        <Chip label={`${profile.ratedGames} ván tính điểm`} />
        {provisional && <Chip color="warning" label="Tạm tính (dưới 10 ván)" />}
      </Stack>
      <Typography variant="body2" textAlign="center">
        Elo quy đổi xấp xỉ sang thang chess.com từ thang Lichess (thang mà bot
        Maia được huấn luyện).
      </Typography>

      {profile.history.length > 0 && (
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={chart} margin={{ left: 0, right: 16, top: 8 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="n"
              label={{
                value: "ván",
                position: "insideBottomRight",
                offset: -4,
              }}
            />
            <YAxis
              domain={["auto", "auto"]}
              label={{
                value: "~elo chess.com",
                angle: -90,
                position: "insideLeft",
              }}
            />
            <Tooltip
              formatter={(v) => [`~${v}`, "Elo"]}
              labelFormatter={(n) => `Sau ván ${n}`}
            />
            <Line
              type="monotone"
              dataKey="elo"
              stroke="#3B9AC6"
              dot={false}
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      )}

      <Typography>
        Bot nên đấu tiếp:{" "}
        <b>
          {next.label} · {next.name}
        </b>
        {next.approx ? " (elo xấp xỉ)" : ""}
      </Typography>
      <Button component={NextLink} href="/play" variant="contained">
        Chơi ván tính điểm
      </Button>

      {avgEstimate !== null && (
        <Typography variant="body2" textAlign="center">
          Elo ước lượng từ chất lượng nước đi ({estimates.length} ván gần nhất
          đã phân tích): {formatRating(avgEstimate)}. Chỉ để tham khảo.
        </Typography>
      )}

      {perBot.length > 0 && (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Bot</TableCell>
              <TableCell align="right">Thắng</TableCell>
              <TableCell align="right">Hòa</TableCell>
              <TableCell align="right">Thua</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {perBot.map((r) => (
              <TableRow key={r.bot.id}>
                <TableCell>
                  {r.bot.label} · {r.bot.name}
                </TableCell>
                <TableCell align="right">{r.w}</TableCell>
                <TableCell align="right">{r.d}</TableCell>
                <TableCell align="right">{r.l}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {profile.history.length === 0 && (
        <Typography textAlign="center">
          Chưa có ván tính điểm nào. Hãy đánh vài ván với bot để có elo chính
          xác hơn.
        </Typography>
      )}
    </Stack>
  );
}
