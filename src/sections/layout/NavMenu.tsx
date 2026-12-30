import NavLink from "@/components/NavLink";
import { Icon } from "@iconify/react";
import {
  Box,
  Drawer,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
} from "@mui/material";

const MenuOptions = [
  { text: "Trang chủ", icon: "mdi:home", href: "/" },
  { text: "Học", icon: "mdi:school", href: "/learn" },
  { text: "Giải thế cờ", icon: "mdi:puzzle", href: "/puzzles" },
  { text: "Khai cuộc", icon: "mdi:book-open-variant", href: "/openings" },
  { text: "Chơi", icon: "streamline:chess-pawn", href: "/play" },
  { text: "Tự luyện", icon: "mdi:swap-horizontal", href: "/practice" },
  { text: "Đánh giá", icon: "mdi:chart-line", href: "/rating" },
  {
    text: "Phân tích",
    icon: "streamline:magnifying-glass-solid",
    href: "/analysis",
  },
  { text: "Ván đã lưu", icon: "streamline:database", href: "/database" },
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function NavMenu({ open, onClose }: Props) {
  return (
    <Drawer anchor="left" open={open} onClose={onClose}>
      <Toolbar />
      <Box sx={{ width: 250, overflow: "hidden" }}>
        <List>
          {MenuOptions.map(({ text, icon, href }) => (
            <ListItem key={text} disablePadding sx={{ margin: 0.7 }}>
              <NavLink href={href}>
                <ListItemButton onClick={onClose}>
                  <ListItemIcon style={{ paddingLeft: "0.5em" }}>
                    <Icon icon={icon} height="1.5em" />
                  </ListItemIcon>
                  <ListItemText primary={text} />
                </ListItemButton>
              </NavLink>
            </ListItem>
          ))}
        </List>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ px: 3, py: 2 }}
        >
          Phiên bản {process.env.NEXT_PUBLIC_VERSION}
        </Typography>
      </Box>
    </Drawer>
  );
}
