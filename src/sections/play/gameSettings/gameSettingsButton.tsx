import { Button } from "@mui/material";
import { useState } from "react";
import GameSettingsDialog from "./gameSettingsDialog";
import { gameAtom } from "../states";
import { useAtomValue } from "jotai";

export default function GameSettingsButton() {
  const [openDialog, setOpenDialog] = useState(false);
  const game = useAtomValue(gameAtom);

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
        onClose={() => setOpenDialog(false)}
      />
    </>
  );
}
