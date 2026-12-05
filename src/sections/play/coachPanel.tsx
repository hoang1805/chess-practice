import { Button, CircularProgress, Stack, Typography } from "@mui/material";
import { useAtomValue } from "jotai";
import { useState } from "react";
import { CLASSIFICATION_COLORS } from "@/constants";
import { useCoach } from "@/hooks/useCoach";
import {
  gameAtom,
  isGameInProgressAtom,
  modeAtom,
  playerColorAtom,
} from "./states";

export default function CoachPanel() {
  const game = useAtomValue(gameAtom);
  const playerColor = useAtomValue(playerColorAtom);
  const mode = useAtomValue(modeAtom);
  const inProgress = useAtomValue(isGameInProgressAtom);
  const enabled = mode === "practice" && inProgress;
  const { feedback, hint, busy } = useCoach(game, playerColor, enabled);
  const [hintText, setHintText] = useState<{
    fen: string;
    san?: string;
  } | null>(null);

  if (!enabled) return null;

  const showHint = async () => {
    const fen = game.fen();
    setHintText({ fen, san: await hint() });
  };

  return (
    <Stack gap={1} width="100%" alignItems="center">
      {busy && <CircularProgress size={18} />}
      {feedback && (
        <Stack gap={0.5} width="100%">
          <Typography
            fontWeight={700}
            color={
              feedback.classification
                ? CLASSIFICATION_COLORS[feedback.classification]
                : undefined
            }
          >
            {feedback.san}: {feedback.label}
          </Typography>
          {feedback.sentences.map((s) => (
            <Typography key={s} variant="body2">
              {s}
            </Typography>
          ))}
        </Stack>
      )}
      <Button
        variant="outlined"
        size="small"
        onClick={showHint}
        disabled={game.turn() !== playerColor}
      >
        Gợi ý
      </Button>
      {hintText?.fen === game.fen() && (
        <Typography variant="body2">
          {hintText.san ? `Thử nước: ${hintText.san}` : "Chưa có gợi ý"}
        </Typography>
      )}
    </Stack>
  );
}
