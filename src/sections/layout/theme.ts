import { createTheme } from "@mui/material";
import { red } from "@mui/material/colors";

// Chess.com-style palette. Green buttons carry dark text: white on #81b64c is only 2.4:1.
export const BOARD_DARK = "#779556";
export const BOARD_LIGHT = "#ebecd0";

export const makeTheme = (dark: boolean) =>
  createTheme({
    palette: dark
      ? {
          mode: "dark",
          primary: { main: "#81b64c", contrastText: "#1b1a18" },
          secondary: { main: "#3c3a37", contrastText: "#ffffff" },
          background: { default: "#312e2b", paper: "#262421" },
          text: { primary: "#ffffff", secondary: "#bababa" },
          divider: "#3c3a37",
          error: { main: red[400] },
        }
      : {
          mode: "light",
          primary: { main: "#4a8030", contrastText: "#ffffff" },
          secondary: { main: "#e8e7e4", contrastText: "#1b1a18" },
          background: { default: "#f1f1ef", paper: "#ffffff" },
          error: { main: red[600] },
        },
    shape: { borderRadius: 8 },
    typography: {
      button: { textTransform: "none", fontWeight: 700 },
      // Compact page titles: long names must fit on a 320px phone.
      h4: { fontSize: "1.6rem", fontWeight: 700 },
      h5: { fontSize: "1.3rem", fontWeight: 700 },
    },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { minHeight: 44 },
          sizeLarge: { minHeight: 56, fontSize: "1.15rem" },
          // Chess.com-like "pressable" bottom edge on primary actions.
          containedPrimary: { boxShadow: "inset 0 -4px 0 rgba(0,0,0,0.25)" },
        },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: { minHeight: 44, textTransform: "none", fontWeight: 700 },
        },
      },
      MuiListItemButton: { styleOverrides: { root: { minHeight: 48 } } },
      MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
      MuiBottomNavigationAction: {
        styleOverrides: {
          root: { minWidth: 0, paddingInline: 2 },
          // One line even on a 320px phone ("Trang chủ", "Khai cuộc").
          label: {
            fontSize: "0.7rem",
            whiteSpace: "nowrap",
            "&.Mui-selected": { fontSize: "0.75rem" },
          },
        },
      },
      // 48px tap area for icon buttons (44pt iOS, 48dp Android).
      MuiIconButton: { styleOverrides: { root: { padding: 12 } } },
      // A neutral track, so 0% progress does not look full.
      MuiLinearProgress: {
        styleOverrides: {
          root: ({ theme }) => ({
            backgroundColor: theme.palette.action.selected,
          }),
        },
      },
    },
  });
