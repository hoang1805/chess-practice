import {
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import NextLink from "next/link";
import { PageTitle } from "@/components/pageTitle";
import { OPENING_COURSES } from "@/data/openingCourse";

export default function Openings() {
  return (
    <Stack alignItems="center" padding={2} gap={2}>
      <PageTitle title="Khai cuộc" />
      <Typography variant="h4">Khai cuộc</Typography>
      {(["w", "b"] as const).map((side) => (
        <Stack key={side} width="100%" maxWidth={560}>
          <Typography variant="h6">
            {side === "w" ? "Cho bên Trắng" : "Cho bên Đen"}
          </Typography>
          <List>
            {OPENING_COURSES.filter((c) => c.side === side).map((c) => (
              <ListItemButton
                key={c.id}
                component={NextLink}
                href={`/openings/${c.id}`}
              >
                <ListItemText primary={c.name} secondary={c.summary} />
              </ListItemButton>
            ))}
          </List>
        </Stack>
      ))}
    </Stack>
  );
}
