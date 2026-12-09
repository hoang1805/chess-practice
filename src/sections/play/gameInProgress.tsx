import { Stack, Typography } from "@mui/material";
import { useAtomValue, useSetAtom } from "jotai";
import { endReasonAtom, isGameInProgressAtom, modeAtom } from "./states";
import UndoMoveButton from "./undoMoveButton";
import ActionButton from "./actionButton";
import { CoachActions, CoachPanelState } from "./coachPanel";

export default function GameInProgress({ coach }: { coach: CoachPanelState }) {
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
    <Stack gap={1} width="100%">
      <Stack direction="row" gap={1}>
        <CoachActions coach={coach} />
        {mode === "practice" && <UndoMoveButton />}
        <ActionButton
          icon="mdi:flag-outline"
          label="Đầu hàng"
          color="error"
          onClick={handleResign}
        />
      </Stack>
      <Typography variant="caption" color="text.secondary" textAlign="center">
        {mode === "rated" ? "Ván tính điểm" : "Ván luyện tập"}
      </Typography>
    </Stack>
  );
}
