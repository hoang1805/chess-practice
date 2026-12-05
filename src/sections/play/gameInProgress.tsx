import { Button, Grid2 as Grid, Typography } from "@mui/material";
import { useAtomValue, useSetAtom } from "jotai";
import { endReasonAtom, isGameInProgressAtom, modeAtom } from "./states";
import UndoMoveButton from "./undoMoveButton";
import ClockDisplay from "./clockDisplay";
import CoachPanel from "./coachPanel";

export default function GameInProgress() {
  const isGameInProgress = useAtomValue(isGameInProgressAtom);
  const setIsGameInProgress = useSetAtom(isGameInProgressAtom);
  const setEndReason = useSetAtom(endReasonAtom);
  const mode = useAtomValue(modeAtom);

  const handleResign = () => {
    setEndReason("resign");
    setIsGameInProgress(false);
  };

  if (!isGameInProgress) return null;

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      gap={2}
      size={12}
    >
      <Grid container justifyContent="center" size={12}>
        <Typography>
          {mode === "rated" ? "Ván tính điểm đang diễn ra" : "Ván luyện tập"}
        </Typography>
      </Grid>

      <Grid container justifyContent="center" size={12}>
        <ClockDisplay />
      </Grid>

      {mode === "practice" && (
        <Grid container justifyContent="center" size={12}>
          <CoachPanel />
        </Grid>
      )}

      {mode === "practice" && (
        <Grid container justifyContent="center" size={12}>
          <UndoMoveButton />
        </Grid>
      )}

      <Grid container justifyContent="center" size={12}>
        <Button variant="outlined" onClick={handleResign}>
          Đầu hàng
        </Button>
      </Grid>
    </Grid>
  );
}
