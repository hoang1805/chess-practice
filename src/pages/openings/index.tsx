import {
  Card,
  CardActionArea,
  CardContent,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import NextLink from "next/link";
import { useState } from "react";
import { PageTitle } from "@/components/pageTitle";
import { OPENING_COURSES } from "@/data/openingCourse";

export default function Openings() {
  const [side, setSide] = useState<"w" | "b">("w");
  const courses = OPENING_COURSES.filter((c) => c.side === side);
  const count = (s: "w" | "b") =>
    OPENING_COURSES.filter((c) => c.side === s).length;

  return (
    <Stack alignItems="center" padding={2} gap={2}>
      <PageTitle title="Khai cuộc" />
      <Stack width="100%" maxWidth={560} gap={1.5}>
        <Typography variant="h4">Khai cuộc</Typography>
        <Tabs
          value={side}
          onChange={(_, v) => setSide(v)}
          variant="fullWidth"
          aria-label="Chọn bên"
        >
          <Tab
            value="w"
            label={`Cầm Trắng (${count("w")})`}
            sx={{ minHeight: 48 }}
          />
          <Tab
            value="b"
            label={`Cầm Đen (${count("b")})`}
            sx={{ minHeight: 48 }}
          />
        </Tabs>
        <Stack gap={1} role="list">
          {courses.map((c) => (
            <Card key={c.id} variant="outlined" role="listitem">
              <CardActionArea component={NextLink} href={`/openings/${c.id}`}>
                <CardContent sx={{ py: 1.5 }}>
                  <Typography fontWeight={700}>{c.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {c.summary}
                  </Typography>
                  <Typography variant="caption" color="primary.main">
                    {c.moves.length} nửa nước
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
        </Stack>
      </Stack>
    </Stack>
  );
}
