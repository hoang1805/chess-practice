import { Stack, Typography } from "@mui/material";
import { useAtomValue } from "jotai";
import { useEffect, useState } from "react";
import { remaining, Side } from "@/lib/clock";
import { clockAtom, playerColorAtom } from "./states";

const fmt = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export default function ClockDisplay() {
  const clock = useAtomValue(clockAtom);
  const playerColor = useAtomValue(playerColorAtom) as Side;
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  if (!clock) return null;
  const bot: Side = playerColor === "w" ? "b" : "w";

  const row = (side: Side, label: string) => {
    const ms = remaining(clock, side, now);
    return (
      <Stack direction="row" justifyContent="space-between" width={200}>
        <Typography>{label}</Typography>
        <Typography
          fontFamily="monospace"
          fontSize="1.4rem"
          fontWeight={clock.running === side ? 700 : 400}
          color={ms < 20000 ? "error" : undefined}
        >
          {fmt(ms)}
        </Typography>
      </Stack>
    );
  };

  return (
    <Stack alignItems="center" gap={1}>
      {row(bot, "Bot")}
      {row(playerColor, "Bạn")}
    </Stack>
  );
}
