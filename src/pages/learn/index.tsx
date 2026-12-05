import { Icon } from "@iconify/react";
import {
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
    <Stack alignItems="center" padding={2} gap={2}>
      <PageTitle title="Học cờ vua" />
      <Typography variant="h4">Học cờ vua</Typography>
      {COURSES.map((c) => (
        <Stack key={c.id} width="100%" maxWidth={560}>
          <Typography variant="h6">{c.title}</Typography>
          <Typography variant="body2">{c.description}</Typography>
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
