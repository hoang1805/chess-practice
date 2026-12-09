import { Button } from "@mui/material";
import { useEffect, useState } from "react";
import GameSettingsDialog from "./gameSettingsDialog";
import { gameAtom, pendingStartAtom } from "../states";
import { useAtom, useAtomValue } from "jotai";

export default function GameSettingsButton() {
  const [openDialog, setOpenDialog] = useState(false);
  const game = useAtomValue(gameAtom);
  const [pending, setPending] = useAtom(pendingStartAtom);
  useEffect(() => {
    if (pending) setOpenDialog(true);
  }, [pending]);

  return (
    <>
      <Button
        variant="contained"
        size="large"
        fullWidth
        onClick={() => setOpenDialog(true)}
      >
        {game.history().length ? "Ván mới" : "Bắt đầu chơi"}
      </Button>

      <GameSettingsDialog
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
          setPending(null);
        }}
        preset={pending}
      />
    </>
  );
}
