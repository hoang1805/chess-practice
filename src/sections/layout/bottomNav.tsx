import { Icon } from "@iconify/react";
import { BottomNavigation, BottomNavigationAction, Paper } from "@mui/material";
import NextLink from "next/link";
import { useRouter } from "next/router";

export const BOTTOM_NAV_HEIGHT = 64;

const ITEMS = [
  { label: "Trang chủ", icon: "mdi:home", href: "/" },
  { label: "Học", icon: "mdi:school", href: "/learn" },
  { label: "Chơi", icon: "streamline:chess-pawn", href: "/play" },
  { label: "Khai cuộc", icon: "mdi:book-open-variant", href: "/openings" },
  { label: "Elo", icon: "mdi:chart-line", href: "/rating" },
];

// Mobile tab bar (≤5 items, like the chess.com app); hidden from md up where the drawer is enough.
export default function BottomNav() {
  const { pathname } = useRouter();
  const current =
    ITEMS.filter((i) =>
      i.href === "/" ? pathname === "/" : pathname.startsWith(i.href)
    ).pop()?.href ?? false;

  return (
    <Paper
      component="nav"
      aria-label="Điều hướng chính"
      elevation={8}
      sx={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: (t) => t.zIndex.appBar,
        display: { md: "none" },
        pb: "env(safe-area-inset-bottom)",
        borderTop: 1,
        borderColor: "divider",
      }}
    >
      <BottomNavigation
        value={current}
        showLabels
        sx={{ height: BOTTOM_NAV_HEIGHT, bgcolor: "background.paper" }}
      >
        {ITEMS.map((i) => (
          <BottomNavigationAction
            key={i.href}
            value={i.href}
            label={i.label}
            icon={<Icon icon={i.icon} width={24} height={24} aria-hidden />}
            component={NextLink}
            href={i.href}
          />
        ))}
      </BottomNavigation>
    </Paper>
  );
}
