import { Box, CssBaseline, ThemeProvider } from "@mui/material";
import { PropsWithChildren, useMemo } from "react";
import NavBar from "./NavBar";
import BottomNav, { BOTTOM_NAV_HEIGHT } from "./bottomNav";
import { makeTheme } from "./theme";
import OfflineBanner from "./offlineBanner";
import { useLocalStorage } from "@/hooks/useLocalStorage";

export default function Layout({ children }: PropsWithChildren) {
  const [isDarkMode, setDarkMode] = useLocalStorage("useDarkMode", true);
  const theme = useMemo(() => makeTheme(!!isDarkMode), [isDarkMode]);

  if (isDarkMode === null) return null;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <NavBar
        darkMode={isDarkMode}
        switchDarkMode={() => setDarkMode((val) => !val)}
      />
      <OfflineBanner />
      <Box
        component="main"
        sx={{
          px: { xs: 0, sm: 2 },
          py: { xs: 1, sm: 2 },
          pb: {
            xs: `calc(${BOTTOM_NAV_HEIGHT + 16}px + env(safe-area-inset-bottom))`,
            md: 2,
          },
        }}
      >
        {children}
      </Box>
      <BottomNav />
    </ThemeProvider>
  );
}
