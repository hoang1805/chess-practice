import { useAtomValue } from "jotai";
import {
  endReasonAtom,
  flaggedSideAtom,
  gameAtom,
  isGameInProgressAtom,
  modeAtom,
  playerColorAtom,
  ratingChangeAtom,
  selectedBotIdAtom,
} from "./states";
import { Button, Chip, Stack, Typography } from "@mui/material";
import { setGameHeaders } from "@/lib/chess";
import { useGameDatabase } from "@/hooks/useGameDatabase";
import { useRouter } from "next/router";
import { formatRating, toChesscom } from "@/lib/rating";
import { BOTS } from "@/data/bots";
import { Color } from "@/types/enums";
import { loadProfile, setPendingEstimate } from "@/lib/storage";

export default function GameRecap() {
  const game = useAtomValue(gameAtom);
  const playerColor = useAtomValue(playerColorAtom);
  const isGameInProgress = useAtomValue(isGameInProgressAtom);
  const endReason = useAtomValue(endReasonAtom);
  const flaggedSide = useAtomValue(flaggedSideAtom);
  const mode = useAtomValue(modeAtom);
  const ratingChange = useAtomValue(ratingChangeAtom);
  const botId = useAtomValue(selectedBotIdAtom);
  const { addGame } = useGameDatabase();
  const router = useRouter();

  if (isGameInProgress || !game.history().length) return null;

  const getResultLabel = () => {
    if (endReason === "error") {
      return "Không chạy được bot (cần mạng để tải dữ liệu lần đầu). Ván này không tính điểm.";
    }
    if (endReason === "resign") return "Bạn đã đầu hàng";
    if (endReason === "timeout") {
      return flaggedSide === playerColor
        ? "Bạn thua vì hết giờ"
        : "Bạn thắng vì bot hết giờ";
    }
    if (game.isCheckmate()) {
      return game.turn() === playerColor
        ? "Bot chiếu hết, bạn thua"
        : "Bạn chiếu hết, bạn thắng!";
    }
    if (game.isInsufficientMaterial()) return "Hòa vì không đủ quân chiếu hết";
    if (game.isStalemate()) return "Hòa vì hết nước đi (pat)";
    if (game.isThreefoldRepetition()) return "Hòa vì lặp lại thế cờ 3 lần";
    if (game.isDraw()) return "Hòa theo luật 50 nước";
    return "Ván đấu kết thúc";
  };

  const handleOpenGameAnalysis = async () => {
    // Ratings in the PGN (chess.com scale) anchor the per-game estimate and show on the review.
    const bot = BOTS.find((b) => b.id === botId) ?? BOTS[1];
    const me = {
      name: "Bạn",
      rating: toChesscom(ratingChange?.before ?? loadProfile().rating),
    };
    const them = { name: bot.name, rating: bot.rating };
    const gameToAnalysis = setGameHeaders(game, {
      white: playerColor === Color.White ? me : them,
      black: playerColor === Color.White ? them : me,
      resigned: endReason === "resign" ? playerColor : undefined,
    });
    const gameId = await addGame(gameToAnalysis);
    if (mode === "rated" && ratingChange) {
      setPendingEstimate({
        gameId,
        historyIndex: loadProfile().history.length - 1,
        color: playerColor,
      });
    }

    router.push({ pathname: "/analysis", query: { gameId } });
  };

  const delta = ratingChange ? ratingChange.after - ratingChange.before : 0;

  return (
    <Stack gap={2} width="100%" alignItems="center">
      <Typography variant="h6" fontWeight={700} textAlign="center">
        {getResultLabel()}
      </Typography>

      {mode === "rated" && ratingChange && (
        <Stack direction="row" gap={1} alignItems="center">
          <Typography>
            Elo: {formatRating(ratingChange.before)} →{" "}
            <b>{formatRating(ratingChange.after)}</b>
          </Typography>
          <Chip
            size="small"
            color={delta >= 0 ? "success" : "error"}
            label={`${delta >= 0 ? "+" : ""}${delta}`}
            aria-label={`Thay đổi ${delta} điểm nội bộ`}
          />
        </Stack>
      )}

      <Button
        variant="contained"
        color="secondary"
        fullWidth
        onClick={handleOpenGameAnalysis}
      >
        Xem lại ván (phân tích)
      </Button>
    </Stack>
  );
}
