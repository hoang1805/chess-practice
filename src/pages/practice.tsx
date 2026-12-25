import { Grid2 as Grid, Stack, Typography } from "@mui/material";
import { atom, useAtomValue, useSetAtom } from "jotai";
import { Chess } from "chess.js";
import { useEffect, useMemo, useState } from "react";
import { Arrow } from "react-chessboard/dist/chessboard/types";
import Board from "@/components/board";
import { confirmMoveAtom } from "@/components/board/states";
import { PageTitle } from "@/components/pageTitle";
import { CLASSIFICATION_COLORS } from "@/constants";
import { useChessActions } from "@/hooks/useChessActions";
import { useCoach } from "@/hooks/useCoach";
import { useScreenSize } from "@/hooks/useScreenSize";
import { getEvaluationBarValue, moveLineUciToSan } from "@/lib/chess";
import { openingStatus } from "@/lib/explain/openingStatus";
import ActionButton from "@/sections/play/actionButton";
import { CoachStrip } from "@/sections/play/coachPanel";
import { Color, MoveClassification } from "@/types/enums";
import { CurrentPosition } from "@/types/eval";

const gameAtom = atom(new Chess());
const positionAtom = atom<CurrentPosition>({});

const resultLabel = (game: Chess): string | null => {
  if (game.isCheckmate())
    return `Chiếu hết, ${game.turn() === "w" ? "Đen" : "Trắng"} thắng.`;
  return game.isGameOver() ? "Ván cờ hòa." : null;
};

// Play both sides yourself: every move is reviewed and the best next move is always shown.
export default function Practice() {
  const game = useAtomValue(gameAtom);
  const setPosition = useSetAtom(positionAtom);
  const { undoMove, reset } = useChessActions(gameAtom);
  const { feedback, busy, live } = useCoach(game, "both", true);
  const confirmMoves = useAtomValue(confirmMoveAtom);
  const [orientation, setOrientation] = useState(Color.White);
  const { width, height } = useScreenSize();

  const fen = game.fen();
  const history = game.history({ verbose: true });
  const last = history.at(-1);
  useEffect(
    () => setPosition({ lastMove: last, eval: live }),
    [fen, live, setPosition] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const sans = history.map((m) => m.san).join(" ");
  const opening = useMemo(
    () => ({ name: openingStatus(sans ? sans.split(" ") : [], "w").name }),
    [sans]
  );

  const best = game.isGameOver() ? undefined : live?.lines[0]?.pv[0];
  const arrows = useMemo(
    () =>
      best
        ? [
            [
              best.slice(0, 2),
              best.slice(2, 4),
              CLASSIFICATION_COLORS[MoveClassification.Best],
            ] as Arrow,
          ]
        : undefined,
    [best]
  );

  const over = resultLabel(game);
  const mover = game.turn() === "w" ? "Trắng" : "Đen";
  const current = feedback && last?.after === feedback.after;

  // Same sizes as /play: full width on a phone held upright, limited by height otherwise.
  const boardSize =
    width < 900
      ? height > width
        ? width - 8
        : Math.min(width - 8, height)
      : Math.min(width - 300, height * 0.83 - 72);

  return (
    <Grid
      container
      gap={{ xs: 1, md: 4 }}
      justifyContent="space-evenly"
      alignItems="start"
    >
      <PageTitle title="Tự luyện" />

      <Grid size={{ xs: 12, md: "auto" }} container direction="column">
        <CoachStrip
          coach={{
            enabled: true,
            feedback: current ? feedback : undefined,
            busy,
            opening,
            planShown: null,
          }}
        />
        <Board
          id="PracticeBoard"
          canPlay
          gameAtom={gameAtom}
          boardSize={boardSize}
          whitePlayer={{ name: "Trắng" }}
          blackPlayer={{ name: "Đen" }}
          boardOrientation={orientation}
          currentPositionAtom={positionAtom}
          showEvaluationBar
          confirmMoves={confirmMoves}
          extraArrows={arrows}
          badge={
            current && feedback.classification
              ? {
                  square: feedback.to,
                  classification: feedback.classification,
                }
              : undefined
          }
        />
      </Grid>

      <Stack
        gap={1.5}
        padding={{ xs: 1.5, md: 3 }}
        width="100%"
        maxWidth={{ md: 420 }}
        marginTop={{ md: "2.5em" }}
        sx={{ bgcolor: "background.paper", borderRadius: { md: 2 } }}
      >
        <Typography aria-live="polite" minHeight="3em">
          {over ? (
            <>
              <b>{over}</b> Bấm «Đi lại» để thử nước khác.
            </>
          ) : best && live ? (
            <>
              {mover} nên đi <b>{moveLineUciToSan(fen)(best)}</b> ·{" "}
              {describeScore(live)}
            </>
          ) : (
            "Đang phân tích…"
          )}
        </Typography>
        <Stack direction="row" gap={1}>
          <ActionButton
            icon="mdi:swap-vertical"
            label="Xoay bàn"
            onClick={() =>
              setOrientation((o) =>
                o === Color.White ? Color.Black : Color.White
              )
            }
          />
          <ActionButton
            icon="mdi:undo"
            label="Đi lại"
            onClick={undoMove}
            disabled={!last}
          />
          <ActionButton
            icon="mdi:refresh"
            label="Ván mới"
            onClick={() => reset({ noHeaders: true })}
            disabled={!last}
          />
        </Stack>
      </Stack>
    </Grid>
  );
}

const describeScore = (e: NonNullable<CurrentPosition["eval"]>): string => {
  const line = e.lines[0];
  const { label, whiteBarPercentage } = getEvaluationBarValue(e);
  if (label === "0.0") return "thế cờ cân bằng";
  const side = whiteBarPercentage > 50 ? "Trắng" : "Đen";
  return line.mate
    ? `${side} chiếu hết sau ${Math.abs(line.mate)} nước`
    : `${side} hơn ${label} điểm`;
};
