import { useAtomValue } from "jotai";
import {
  endReasonAtom,
  flaggedSideAtom,
  gameAtom,
  isGameInProgressAtom,
  modeAtom,
  playerColorAtom,
  ratingChangeAtom,
} from "./states";
import { Button, Grid2 as Grid, Typography } from "@mui/material";
import { setGameHeaders } from "@/lib/chess";
import { useGameDatabase } from "@/hooks/useGameDatabase";
import { useRouter } from "next/router";
import { formatRating } from "@/lib/rating";
import { loadProfile, setPendingEstimate } from "@/lib/storage";

export default function GameRecap() {
  const game = useAtomValue(gameAtom);
  const playerColor = useAtomValue(playerColorAtom);
  const isGameInProgress = useAtomValue(isGameInProgressAtom);
  const endReason = useAtomValue(endReasonAtom);
  const flaggedSide = useAtomValue(flaggedSideAtom);
  const mode = useAtomValue(modeAtom);
  const ratingChange = useAtomValue(ratingChangeAtom);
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
    const gameToAnalysis = setGameHeaders(game, {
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

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      gap={2}
      size={12}
    >
      <Grid container justifyContent="center" size={12}>
        <Typography variant="h6">{getResultLabel()}</Typography>
      </Grid>

      {mode === "rated" && ratingChange && (
        <Grid container justifyContent="center" size={12}>
          <Typography>
            Elo: {formatRating(ratingChange.before)} →{" "}
            {formatRating(ratingChange.after)} (
            {ratingChange.after >= ratingChange.before ? "+" : ""}
            {ratingChange.after - ratingChange.before} điểm nội bộ)
          </Typography>
        </Grid>
      )}

      <Button variant="outlined" onClick={handleOpenGameAnalysis}>
        Xem phân tích ván đấu
      </Button>
    </Grid>
  );
}
