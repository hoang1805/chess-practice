import { Icon } from "@iconify/react";
import {
  LinearProgress,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import NextLink from "next/link";
import { useEffect, useState } from "react";
import { PageTitle } from "@/components/pageTitle";
import { COURSES, LESSONS } from "@/data/lessons";
import { isLessonDone } from "@/lib/progress";

export default function Learn() {
  const [done, setDone] = useState<Set<string>>(new Set());
  useEffect(
    () =>
      setDone(
        new Set(LESSONS.filter((l) => isLessonDone(l.id)).map((l) => l.id))
      ),
    []
  );

  return (
    <Stack alignItems="center" padding={2} gap={3}>
      <PageTitle title="Học cờ vua" />
      <Typography variant="h4" width="100%" maxWidth={560}>
        Học cờ vua
      </Typography>
      {COURSES.map((c) => (
        <Stack key={c.id} width="100%" maxWidth={560}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="baseline"
          >
            <Typography variant="h6" fontWeight={700}>
              {c.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {
                LESSONS.filter((l) => l.course === c.id && done.has(l.id))
                  .length
              }
              /{LESSONS.filter((l) => l.course === c.id).length}
            </Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {c.description}
          </Typography>
          <LinearProgress
            variant="determinate"
            aria-label={`Tiến độ ${c.title}`}
            value={
              (100 *
                LESSONS.filter((l) => l.course === c.id && done.has(l.id))
                  .length) /
              LESSONS.filter((l) => l.course === c.id).length
            }
            sx={{ mt: 1, height: 6, borderRadius: 3 }}
          />
          <List>
            {LESSONS.filter((l) => l.course === c.id).map((l) => (
              <ListItemButton
                key={l.id}
                component={NextLink}
                href={`/learn/${l.id}`}
              >
                <ListItemIcon>
                  <Icon
                    icon={
                      done.has(l.id) ? "mdi:check-circle" : "mdi:circle-outline"
                    }
                    width={22}
                  />
                </ListItemIcon>
                <ListItemText primary={l.title} />
              </ListItemButton>
            ))}
          </List>
        </Stack>
      ))}
    </Stack>
  );
}
