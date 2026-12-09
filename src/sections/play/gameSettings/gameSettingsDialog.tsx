import { Color } from "@/types/enums";
import {
  Avatar,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
  useTheme,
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
import { useEffect, useState } from "react";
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
  // From an opening course: practice game starting from that line, as that side.
  preset?: { pgn: string; color: "w" | "b" } | null;
}

export default function GameSettingsDialog({ open, onClose, preset }: Props) {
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
  useEffect(() => {
    if (!open || !preset) return;
    setMode("practice");
    setPlayerColor(preset.color === "w" ? Color.White : Color.Black);
    setStartingPositionInput(preset.pgn);
  }, [open, preset]); // eslint-disable-line react-hooks/exhaustive-deps
  const [parsingError, setParsingError] = useState("");
  const fullScreen = useMediaQuery(useTheme().breakpoints.down("sm"));

  const bot = BOTS.find((b) => b.id === botId) ?? BOTS[1];
  const botName = bot.name;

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

  const hueOf = (elo: number) =>
    Math.round(120 - ((elo - 550) / (2500 - 550)) * 120); // green → red as bots get stronger

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      fullScreen={fullScreen}
    >
      <DialogTitle variant="h5" fontWeight={700}>
        Ván mới
      </DialogTitle>
      <DialogContent sx={{ pb: 0 }}>
        <Stack gap={2.5}>
          <ToggleButtonGroup
            exclusive
            fullWidth
            color="primary"
            value={mode}
            onChange={(_, v: PlayMode | null) => v && setMode(v)}
          >
            <ToggleButton value="rated">Tính điểm</ToggleButton>
            <ToggleButton value="practice">Luyện tập</ToggleButton>
          </ToggleButtonGroup>

          <Typography variant="body2" color="text.secondary">
            {mode === "rated"
              ? `Có đồng hồ, không gợi ý, không đi lại. Elo của bạn: ${formatRating(loadProfile().rating)}.`
              : "Không tính giờ. Có nhận xét sau mỗi nước, gợi ý và đi lại."}
          </Typography>

          <Stack gap={1}>
            <Typography fontWeight={700}>Chọn bot</Typography>
            <List
              disablePadding
              sx={{ maxHeight: { xs: "none", sm: 320 }, overflow: "auto" }}
              aria-label="Danh sách bot"
            >
              {BOTS.map((b) => (
                <ListItemButton
                  key={b.id}
                  selected={b.id === bot.id}
                  onClick={() => setBotId(b.id)}
                  sx={{
                    borderRadius: 1,
                    mb: 0.5,
                    border: 2,
                    borderColor:
                      b.id === bot.id ? "primary.main" : "transparent",
                  }}
                >
                  <ListItemAvatar>
                    <Avatar
                      sx={{
                        bgcolor: `hsl(${hueOf(b.elo)}, 45%, 38%)`,
                        color: "#fff",
                        fontWeight: 700,
                      }}
                    >
                      {b.name[0]}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={b.name}
                    secondary={
                      b.engine === "stockfish"
                        ? "Stockfish"
                        : "Maia · đánh giống người"
                    }
                  />
                  <Typography fontWeight={700}>{b.label}</Typography>
                </ListItemButton>
              ))}
            </List>
          </Stack>

          {mode === "rated" && (
            <Stack gap={1}>
              <Typography fontWeight={700}>Thời gian</Typography>
              <Stack
                direction="row"
                gap={1}
                flexWrap="wrap"
                role="radiogroup"
                aria-label="Thời gian mỗi bên"
              >
                {MINUTES.map((m) => (
                  <Chip
                    key={m}
                    role="radio"
                    aria-checked={tc.minutes === m}
                    label={`${m} phút`}
                    color={tc.minutes === m ? "primary" : "default"}
                    variant={tc.minutes === m ? "filled" : "outlined"}
                    onClick={() => setTc({ ...tc, minutes: m })}
                    sx={{ minHeight: 44, minWidth: 72, fontWeight: 700 }}
                  />
                ))}
              </Stack>
              <Stack
                direction="row"
                gap={1}
                flexWrap="wrap"
                role="radiogroup"
                aria-label="Cộng thêm mỗi nước"
              >
                {INCREMENTS.map((inc) => (
                  <Chip
                    key={inc}
                    role="radio"
                    aria-checked={tc.increment === inc}
                    label={inc ? `+${inc} giây` : "Không cộng"}
                    color={tc.increment === inc ? "primary" : "default"}
                    variant={tc.increment === inc ? "filled" : "outlined"}
                    onClick={() => setTc({ ...tc, increment: inc })}
                    sx={{ minHeight: 44, fontWeight: 700 }}
                  />
                ))}
              </Stack>
            </Stack>
          )}

          <Stack gap={1}>
            <Typography fontWeight={700}>Bạn cầm quân</Typography>
            <ToggleButtonGroup
              exclusive
              fullWidth
              value={playerColor}
              onChange={(_, v: Color | null) => v && setPlayerColor(v)}
            >
              <ToggleButton value={Color.White}>Trắng</ToggleButton>
              <ToggleButton value={Color.Black}>Đen</ToggleButton>
            </ToggleButtonGroup>
          </Stack>

          {mode === "practice" && (
            <TextField
              label="Thế cờ bắt đầu (FEN hoặc PGN, không bắt buộc)"
              variant="outlined"
              multiline
              value={startingPositionInput}
              onChange={(e) => setStartingPositionInput(e.target.value)}
              error={!!parsingError}
              helperText={parsingError || " "}
            />
          )}
        </Stack>
      </DialogContent>
      <DialogActions
        sx={{ p: 2, pb: "calc(16px + env(safe-area-inset-bottom))", gap: 1 }}
      >
        <Button color="inherit" onClick={handleClose}>
          Hủy
        </Button>
        <Button
          variant="contained"
          size="large"
          onClick={handleGameStart}
          sx={{ flex: 1 }}
        >
          Chơi với {bot.name} ({bot.label})
        </Button>
      </DialogActions>
    </Dialog>
  );
}
