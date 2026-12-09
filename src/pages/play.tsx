import { PageTitle } from "@/components/pageTitle";
import Board from "@/sections/play/board";
import GameInProgress from "@/sections/play/gameInProgress";
import GameRecap from "@/sections/play/gameRecap";
import MoveNavigator from "@/sections/play/moveNavigator";
import GameSettingsButton from "@/sections/play/gameSettings/gameSettingsButton";
import { isGameInProgressAtom } from "@/sections/play/states";
import { Grid2 as Grid } from "@mui/material";
import { useAtomValue } from "jotai";
import { useGameLifecycle } from "@/sections/play/useGameLifecycle";
import { CoachStrip, useCoachPanel } from "@/sections/play/coachPanel";

export default function Play() {
  const isGameInProgress = useAtomValue(isGameInProgressAtom);
  useGameLifecycle();
  const coach = useCoachPanel();

  return (
    <Grid
      container
      gap={{ xs: 1, md: 4 }}
      justifyContent="space-evenly"
      alignItems="start"
    >
      <PageTitle title="Chơi với bot" />

      <Grid size={{ xs: 12, md: "auto" }} container direction="column">
        <CoachStrip coach={coach} />
        <Board badge={coach.badge} />
      </Grid>

      <Grid
        container
        justifyContent="center"
        alignItems="center"
        size={{ xs: 12, md: "grow" }}
        marginTop={{ xs: 0, md: "2.5em" }}
        padding={{ xs: 1.5, md: 3 }}
        rowGap={1.5}
        sx={{
          bgcolor: "background.paper",
          borderRadius: { md: 2 },
          maxWidth: { md: 420 },
        }}
      >
        <MoveNavigator />
        <GameInProgress coach={coach} />
        <GameRecap />
        {!isGameInProgress && <GameSettingsButton />}
      </Grid>
    </Grid>
  );
}
