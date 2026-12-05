import {
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useAtomValue } from "jotai";
import Image from "next/image";
import { useState } from "react";
import { CLASSIFICATION_COLORS } from "@/constants";
import { useCoach } from "@/hooks/useCoach";
import { asset } from "@/lib/asset";
import {
  gameAtom,
  isGameInProgressAtom,
  modeAtom,
  playerColorAtom,
} from "./states";

// Chess.com "Coach"-style bubble: classification icon + verdict, then the explanation.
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
    <Stack gap={1.5} width="100%">
      <Paper
        variant="outlined"
        sx={{ p: 1.5, minHeight: 72, bgcolor: "background.default" }}
        aria-live="polite"
      >
        {busy && !feedback && (
          <CircularProgress size={20} aria-label="Đang phân tích" />
        )}
        {!busy && !feedback && (
          <Typography color="text.secondary">
            Đi một nước, huấn luyện viên sẽ nhận xét.
          </Typography>
        )}
        {feedback && (
          <Stack gap={0.75}>
            <Stack direction="row" gap={1} alignItems="center">
              {feedback.classification && (
                <Image
                  src={asset(`/icons/${feedback.classification}.png`)}
                  alt=""
                  width={22}
                  height={22}
                />
              )}
              <Typography
                fontWeight={700}
                color={
                  feedback.classification
                    ? CLASSIFICATION_COLORS[feedback.classification]
                    : undefined
                }
              >
                {feedback.san} — {feedback.label}
              </Typography>
              {busy && (
                <CircularProgress
                  size={14}
                  sx={{ ml: "auto" }}
                  aria-label="Đang phân tích"
                />
              )}
            </Stack>
            {feedback.sentences.map((s) => (
              <Typography key={s} variant="body2">
                {s}
              </Typography>
            ))}
          </Stack>
        )}
      </Paper>
      <Button
        variant="contained"
        color="secondary"
        onClick={showHint}
        disabled={game.turn() !== playerColor}
      >
        {hintText?.fen === game.fen()
          ? hintText.san
            ? `Gợi ý: ${hintText.san}`
            : "Chưa có gợi ý"
          : "Gợi ý"}
      </Button>
    </Stack>
  );
}
