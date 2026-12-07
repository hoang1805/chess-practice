import { Icon } from "@iconify/react";
import { IconButton, Stack, Typography } from "@mui/material";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { useEffect } from "react";
import { gameAtPly } from "@/lib/chess";
import { gameAtom, viewGameAtom, viewPlyAtom } from "./states";

// Chess.com-style ⏮ ◀ ▶ ⏭: browse earlier moves without undoing them (also ← / → keys).
export default function MoveNavigator() {
  const game = useAtomValue(gameAtom);
  const [viewPly, setViewPly] = useAtom(viewPlyAtom);
  const setViewGame = useSetAtom(viewGameAtom);
  const total = game.history().length;
  const current = viewPly ?? total;

  const goTo = (ply: number) => {
    const p = Math.max(0, Math.min(ply, total));
    if (p === total) return setViewPly(null);
    setViewGame(gameAtPly(game, p));
    setViewPly(p);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.isContentEditable)
      )
        return;
      if (e.key === "ArrowLeft") goTo(current - 1);
      if (e.key === "ArrowRight") goTo(current + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (total === 0) return null;

  const buttons = [
    {
      icon: "mdi:skip-backward",
      label: "Về nước đầu",
      to: 0,
      disabled: current === 0,
    },
    {
      icon: "mdi:chevron-left",
      label: "Nước trước",
      to: current - 1,
      disabled: current === 0,
    },
    {
      icon: "mdi:chevron-right",
      label: "Nước sau",
      to: current + 1,
      disabled: current === total,
    },
    {
      icon: "mdi:skip-forward",
      label: "Về thế cờ hiện tại",
      to: total,
      disabled: current === total,
    },
  ];

  return (
    <Stack width="100%" alignItems="center" gap={0.5}>
      <Stack direction="row" gap={1} justifyContent="center" width="100%">
        {buttons.map((b) => (
          <IconButton
            key={b.label}
            aria-label={b.label}
            disabled={b.disabled}
            onClick={() => goTo(b.to)}
            sx={{
              flex: 1,
              maxWidth: 80,
              minHeight: 44,
              borderRadius: 1,
              bgcolor: "secondary.main",
            }}
          >
            <Icon icon={b.icon} width={28} aria-hidden />
          </IconButton>
        ))}
      </Stack>
      <Typography
        variant="body2"
        color={viewPly === null ? "text.secondary" : "warning.main"}
        aria-live="polite"
      >
        {viewPly === null
          ? `Nước ${Math.ceil(total / 2)} · ${total} nửa nước`
          : `Đang xem lại nước ${current}/${total}. Bấm ⏭ để về thế cờ hiện tại.`}
      </Typography>
    </Stack>
  );
}
