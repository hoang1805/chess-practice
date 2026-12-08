import {
  Alert,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { useAtomValue, useSetAtom } from "jotai";
import { Chess } from "chess.js";
import Image from "next/image";
import { useMemo, useState } from "react";
import { CLASSIFICATION_COLORS } from "@/constants";
import { useCoach } from "@/hooks/useCoach";
import { asset } from "@/lib/asset";
import { openingStatus } from "@/lib/explain/openingStatus";
import {
  gameAtom,
  hintArrowAtom,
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
  const setHintArrow = useSetAtom(hintArrowAtom);
  const { feedback, hint, plan, busy } = useCoach(game, playerColor, enabled);
  const [hintText, setHintText] = useState<{
    fen: string;
    san?: string;
  } | null>(null);

  const [planText, setPlanText] = useState<{
    fen: string;
    lines?: string[];
  } | null>(null);
  const sans = game.history().join(" ");
  const opening = useMemo(
    () => openingStatus(sans ? sans.split(" ") : [], playerColor),
    [sans, playerColor]
  );

  if (!enabled) return null;

  const showPlan = async () => {
    const fen = game.fen();
    setPlanText({ fen });
    const lines = await plan();
    setPlanText((p) => (p?.fen === fen ? { fen, lines } : p));
  };
  const planShown = planText?.fen === game.fen() ? planText : null;

  const showHint = async () => {
    const fen = game.fen();
    const san = await hint();
    setHintText({ fen, san });
    if (!san) return;
    const m = new Chess(fen).move(san);
    setHintArrow({ fen, from: m.from, to: m.to });
  };

  return (
    <Stack gap={1.5} width="100%">
      {opening.name && (
        <Typography variant="caption" color="text.secondary">
          Khai cuộc: {opening.name}
        </Typography>
      )}
      {opening.offCourse && (
        <Alert severity="info" sx={{ py: 0 }}>
          {opening.offCourse}
        </Alert>
      )}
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
      <Stack direction="row" gap={1}>
        <Button
          variant="contained"
          color="secondary"
          onClick={showHint}
          disabled={game.turn() !== playerColor}
          sx={{ flex: 1 }}
        >
          {hintText?.fen === game.fen()
            ? hintText.san
              ? `Gợi ý: ${hintText.san}`
              : "Chưa có gợi ý"
            : "Gợi ý"}
        </Button>
        <Button
          variant="outlined"
          color="secondary"
          onClick={showPlan}
          disabled={game.turn() !== playerColor || !!planShown}
          sx={{ flex: 1 }}
        >
          Nên làm gì?
        </Button>
      </Stack>
      {planShown && (
        <Paper variant="outlined" sx={{ p: 1.5 }} aria-live="polite">
          {planShown.lines ? (
            <Stack gap={0.75}>
              {planShown.lines.map((l) => (
                <Typography
                  key={l}
                  variant="body2"
                  fontWeight={l.startsWith("Kế hoạch") ? 700 : undefined}
                >
                  {l}
                </Typography>
              ))}
            </Stack>
          ) : (
            <CircularProgress size={20} aria-label="Đang tìm kế hoạch" />
          )}
        </Paper>
      )}
    </Stack>
  );
}
