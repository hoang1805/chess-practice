import { Color } from "@/types/enums";
import { Player } from "@/types/game";
import { Avatar, Grid2 as Grid, Stack, Typography } from "@mui/material";
import CapturedPieces from "./capturedPieces";
import { PrimitiveAtom, useAtomValue } from "jotai";
import { Chess } from "chess.js";
import { getPaddedNumber } from "@/lib/helpers";
import { ClockState, remaining } from "@/lib/clock";
import { useEffect, useMemo, useState } from "react";

export interface Props {
  player: Player;
  color: Color;
  gameAtom: PrimitiveAtom<Chess>;
  /** Running game clock (play mode). Takes precedence over PGN clock comments. */
  liveClock?: ClockState;
}

export default function PlayerHeader({
  color,
  player,
  gameAtom,
  liveClock,
}: Props) {
  const game = useAtomValue(gameAtom);
  const now = useNow(liveClock?.running === color ? 200 : null);

  const gameFen = game.fen();

  const clock = useMemo(() => {
    const turn = game.turn();

    if (turn === color) {
      const history = game.history({ verbose: true });
      const previousFen = history.at(-1)?.before;

      const comment = game
        .getComments()
        .find(({ fen }) => fen === previousFen)?.comment;

      return getClock(comment);
    }

    const comment = game.getComment();
    return getClock(comment);
  }, [game, color]);

  return (
    <Grid
      container
      justifyContent="space-between"
      alignItems="center"
      size={12}
    >
      <Stack direction="row">
        <Avatar
          src={player.avatarUrl}
          alt={player.name}
          variant="circular"
          sx={{
            width: 40,
            height: 40,
            backgroundColor: color === Color.White ? "white" : "black",
            color: color === Color.White ? "black" : "white",
            border: "1px solid black",
          }}
        >
          {player.name[0].toUpperCase()}
        </Avatar>

        <Stack marginLeft={1}>
          <Stack direction="row">
            <Typography fontSize="0.9rem">{player.name}</Typography>

            {player.rating && (
              <Typography marginLeft={0.5} fontSize="0.9rem" fontWeight="200">
                ({player.rating})
              </Typography>
            )}
          </Stack>

          <CapturedPieces fen={gameFen} color={color} />
        </Stack>
      </Stack>

      {liveClock && (
        <LiveClock
          ms={remaining(liveClock, color, now)}
          active={liveClock.running === color}
        />
      )}

      {!liveClock && clock && (
        <Typography
          align="center"
          sx={{
            backgroundColor: color === Color.White ? "white" : "black",
            color: color === Color.White ? "black" : "white",
          }}
          borderRadius="5px"
          padding={0.8}
          border="1px solid #424242"
          width="5rem"
          textAlign="right"
        >
          {clock.hours ? `${clock.hours}:` : ""}
          {getPaddedNumber(clock.minutes)}:{getPaddedNumber(clock.seconds)}
          {clock.hours || clock.minutes || clock.seconds > 20
            ? ""
            : `.${clock.tenths}`}
        </Typography>
      )}
    </Grid>
  );
}

const getClock = (comment: string | undefined) => {
  if (!comment) return undefined;

  const match = comment.match(/\[%clk (\d+):(\d+):(\d+)(?:\.(\d*))?\]/);
  if (!match) return undefined;

  return {
    hours: parseInt(match[1]),
    minutes: parseInt(match[2]),
    seconds: parseInt(match[3]),
    tenths: match[4] ? parseInt(match[4]) : 0,
  };
};

const useNow = (intervalMs: number | null) => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    setNow(Date.now());
    if (intervalMs === null) return;
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
};

// Chess.com-style clock box: the side to move is highlighted, red when under 20 s.
const LiveClock = ({ ms, active }: { ms: number; active: boolean }) => {
  const s = Math.ceil(ms / 1000);
  const low = ms < 20000;
  const text =
    low && ms > 0
      ? `${Math.floor(s / 60)}:${String(Math.floor((ms / 1000) % 60)).padStart(2, "0")}.${Math.floor((ms % 1000) / 100)}`
      : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  return (
    <Typography
      role="timer"
      aria-label={`Đồng hồ ${text}`}
      sx={{
        minWidth: "6.5rem",
        textAlign: "right",
        fontFamily: "monospace",
        fontSize: "1.35rem",
        fontWeight: 700,
        borderRadius: 1,
        px: 1.5,
        py: 0.5,
        bgcolor: active ? (low ? "error.main" : "#ffffff") : "background.paper",
        color: active ? (low ? "#ffffff" : "#1b1a18") : "text.secondary",
        transition: "background-color 150ms",
      }}
    >
      {text}
    </Typography>
  );
};
