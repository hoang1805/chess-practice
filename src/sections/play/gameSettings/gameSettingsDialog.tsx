import { Color } from "@/types/enums";
import {
  MenuItem,
  Select,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  FormControl,
  InputLabel,
  DialogActions,
  Typography,
  Grid2 as Grid,
  FormGroup,
  FormControlLabel,
  Switch,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import { useAtom, useSetAtom } from "jotai";
import {
  playerColorAtom,
  isGameInProgressAtom,
  gameAtom,
  selectedBotIdAtom,
  modeAtom,
  timeControlAtom,
  clockAtom,
  endReasonAtom,
  flaggedSideAtom,
  ratingChangeAtom,
  PlayMode,
} from "../states";
import { useChessActions } from "@/hooks/useChessActions";
import { useState } from "react";
import { getGameFromPgn } from "@/lib/chess";
import { BOTS } from "@/data/bots";
import { resumeClock, startClock } from "@/lib/clock";
import { formatRating } from "@/lib/rating";
import { loadProfile } from "@/lib/storage";

const MINUTES = [3, 5, 10, 15, 30];
const INCREMENTS = [0, 2, 5, 10];

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function GameSettingsDialog({ open, onClose }: Props) {
  const [botId, setBotId] = useAtom(selectedBotIdAtom);
  const [mode, setMode] = useAtom(modeAtom);
  const [tc, setTc] = useAtom(timeControlAtom);
  const [playerColor, setPlayerColor] = useAtom(playerColorAtom);
  const setIsGameInProgress = useSetAtom(isGameInProgressAtom);
  const setClock = useSetAtom(clockAtom);
  const setEndReason = useSetAtom(endReasonAtom);
  const setFlaggedSide = useSetAtom(flaggedSideAtom);
  const setRatingChange = useSetAtom(ratingChangeAtom);
  const { reset: resetGame } = useChessActions(gameAtom);
  const [startingPositionInput, setStartingPositionInput] = useState("");
  const [parsingError, setParsingError] = useState("");

  const bot = BOTS.find((b) => b.id === botId) ?? BOTS[1];
  const botName = `${bot.name} (${bot.label}${bot.approx ? ", elo xấp xỉ" : ""})`;

  const handleGameStart = () => {
    setParsingError("");

    try {
      const input = mode === "practice" ? startingPositionInput.trim() : "";
      const startingFen = input.startsWith("[")
        ? getGameFromPgn(input).fen()
        : input || undefined;

      resetGame({
        white: { name: playerColor === Color.White ? "Bạn" : botName },
        black: { name: playerColor === Color.Black ? "Bạn" : botName },
        fen: startingFen,
      });
    } catch (error) {
      console.error(error);
      setParsingError("Thế cờ (FEN/PGN) không hợp lệ");
      return;
    }

    setEndReason(null);
    setFlaggedSide(null);
    setRatingChange(null);
    setClock(
      mode === "rated" ? resumeClock(startClock(tc), Date.now(), "w") : null
    );
    setIsGameInProgress(true);
    handleClose();
  };

  const handleClose = () => {
    onClose();
    setStartingPositionInput("");
    setParsingError("");
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle marginY={1} variant="h5">
        Ván mới
      </DialogTitle>
      <DialogContent sx={{ paddingBottom: 0 }}>
        <Grid
          container
          justifyContent="center"
          alignItems="center"
          rowGap={3}
          size={12}
        >
          <ToggleButtonGroup
            exclusive
            value={mode}
            onChange={(_, v: PlayMode | null) => v && setMode(v)}
          >
            <ToggleButton value="rated">Tính điểm</ToggleButton>
            <ToggleButton value="practice">Luyện tập</ToggleButton>
          </ToggleButtonGroup>

          <Typography variant="body2" textAlign="center" width="100%">
            {mode === "rated"
              ? `Có đồng hồ, không gợi ý, không đi lại. Elo hiện tại của bạn: ${formatRating(loadProfile().rating)}.`
              : "Không tính giờ. Có nhận xét sau mỗi nước, gợi ý và đi lại."}
          </Typography>

          <FormControl fullWidth>
            <InputLabel id="bot-select-label">Đối thủ</InputLabel>
            <Select
              labelId="bot-select-label"
              label="Đối thủ"
              value={bot.id}
              onChange={(e) => setBotId(e.target.value)}
            >
              {BOTS.map((b) => (
                <MenuItem key={b.id} value={b.id}>
                  {b.label} · {b.name}
                  {b.approx ? " (elo xấp xỉ)" : ""}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {mode === "rated" && (
            <Grid container gap={2} size={12} justifyContent="center">
              <FormControl sx={{ minWidth: 120 }}>
                <InputLabel id="minutes-label">Thời gian</InputLabel>
                <Select
                  labelId="minutes-label"
                  label="Thời gian"
                  value={tc.minutes}
                  onChange={(e) =>
                    setTc({ ...tc, minutes: Number(e.target.value) })
                  }
                >
                  {MINUTES.map((m) => (
                    <MenuItem key={m} value={m}>
                      {m} phút
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl sx={{ minWidth: 120 }}>
                <InputLabel id="inc-label">Cộng mỗi nước</InputLabel>
                <Select
                  labelId="inc-label"
                  label="Cộng mỗi nước"
                  value={tc.increment}
                  onChange={(e) =>
                    setTc({ ...tc, increment: Number(e.target.value) })
                  }
                >
                  {INCREMENTS.map((s) => (
                    <MenuItem key={s} value={s}>
                      +{s} giây
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          )}

          <FormGroup>
            <FormControlLabel
              control={
                <Switch
                  color="default"
                  checked={playerColor === Color.White}
                  onChange={(e) =>
                    setPlayerColor(e.target.checked ? Color.White : Color.Black)
                  }
                />
              }
              label={
                playerColor === Color.White
                  ? "Bạn cầm quân Trắng"
                  : "Bạn cầm quân Đen"
              }
            />
          </FormGroup>

          {mode === "practice" && (
            <FormControl fullWidth>
              <TextField
                label="Thế cờ bắt đầu (FEN hoặc PGN, không bắt buộc)"
                variant="outlined"
                multiline
                value={startingPositionInput}
                onChange={(e) => setStartingPositionInput(e.target.value)}
              />
            </FormControl>
          )}

          {parsingError && (
            <Typography color="salmon" textAlign="center" width="100%">
              {parsingError}
            </Typography>
          )}
        </Grid>
      </DialogContent>
      <DialogActions sx={{ m: 2 }}>
        <Button
          variant="outlined"
          sx={{ marginRight: 2 }}
          onClick={handleClose}
        >
          Hủy
        </Button>
        <Button variant="contained" onClick={handleGameStart}>
          Bắt đầu
        </Button>
      </DialogActions>
    </Dialog>
  );
}
