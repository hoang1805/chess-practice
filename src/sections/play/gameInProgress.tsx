import { Button, Stack, Typography } from "@mui/material";
import { useAtomValue, useSetAtom } from "jotai";
import { endReasonAtom, isGameInProgressAtom, modeAtom } from "./states";
import UndoMoveButton from "./undoMoveButton";
import CoachPanel from "./coachPanel";

export default function GameInProgress() {
  const isGameInProgress = useAtomValue(isGameInProgressAtom);
  const setIsGameInProgress = useSetAtom(isGameInProgressAtom);
  const setEndReason = useSetAtom(endReasonAtom);
  const mode = useAtomValue(modeAtom);

  if (!isGameInProgress) return null;

  const handleResign = () => {
    setEndReason("resign");
    setIsGameInProgress(false);
  };

  return (
    <Stack gap={2} width="100%">
      <Typography variant="overline" color="text.secondary" textAlign="center">
        {mode === "rated" ? "Ván tính điểm" : "Ván luyện tập"}
      </Typography>

      {mode === "practice" && <CoachPanel />}

      <Stack direction="row" gap={1} justifyContent="center">
        {mode === "practice" && <UndoMoveButton />}
        <Button
          variant="outlined"
          color="error"
          onClick={handleResign}
          sx={{ flex: 1, maxWidth: 200 }}
        >
          Đầu hàng
        </Button>
      </Stack>
    </Stack>
  );
}
