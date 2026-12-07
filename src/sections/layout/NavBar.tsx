import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import { useEffect, useState } from "react";
import NavMenu from "./NavMenu";
import { Icon } from "@iconify/react";
import { useRouter } from "next/router";
import NavLink from "@/components/NavLink";
import Image from "next/image";
import { styled } from "@mui/material/styles";
import { asset } from "@/lib/asset";

interface Props {
  darkMode: boolean;
  switchDarkMode: () => void;
}

// Styled component to make the link look like a button
const StyledIconButtonLink = styled("a")({
  color: "inherit",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  textDecoration: "none", // Remove underline from link
  "&:hover": {
    cursor: "pointer", // Change cursor on hover
  },
});

// A home-screen app has no browser reload button: fetch the newest version first (if any), then reload.
const reloadApp = async () => {
  const sw = "serviceWorker" in navigator ? navigator.serviceWorker : null;
  const reg = await sw?.getRegistration().catch(() => undefined);
  await reg?.update().catch(() => undefined);
  if (sw && (reg?.installing || reg?.waiting)) {
    await new Promise((done) => {
      sw.addEventListener("controllerchange", done, { once: true });
      setTimeout(done, 15000);
    });
  }
  location.reload();
};

export default function NavBar({ darkMode, switchDarkMode }: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [reloading, setReloading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setDrawerOpen(false);
  }, [router.pathname]);

  return (
    <Box sx={{ flexGrow: 1, display: "flex" }}>
      <AppBar
        position="static"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: "background.paper",
          color: "text.primary",
          pt: "env(safe-area-inset-top)",
          boxShadow: "none",
          borderBottom: 1,
          borderColor: "divider",
        }}
        enableColorOnDark
      >
        <Toolbar variant="dense">
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="menu"
            sx={{ mr: "min(0.5vw, 0.6rem)", padding: 1, my: 1 }}
            onClick={() => setDrawerOpen((val) => !val)}
          >
            <Icon icon="mdi:menu" />
          </IconButton>

          <Image
            src={asset("/favicon-32x32.png")}
            alt="Logo"
            width={32}
            height={32}
          />

          <NavLink href="/">
            <Typography
              variant="h6"
              component="div"
              sx={{
                flexGrow: 1,
                ml: 1,
                fontSize: { xs: "1rem", sm: "1.25rem" },
              }}
            >
              Luyện Cờ Vua
            </Typography>
          </NavLink>

          <IconButton
            color="inherit"
            aria-label="Tải lại app"
            disabled={reloading}
            onClick={() => {
              setReloading(true);
              reloadApp();
            }}
          >
            <Icon icon="mdi:refresh" />
          </IconButton>

          <StyledIconButtonLink
            href="https://github.com/hoang1805/chess-practice"
            target="_blank"
            rel="noopener noreferrer"
            sx={{ ml: "min(0.6rem, 0.8vw)" }}
          >
            <IconButton color="inherit" component="span">
              <Icon icon="mdi:github" />
            </IconButton>
          </StyledIconButtonLink>

          <IconButton
            sx={{ ml: "min(0.6rem, 0.8vw)" }}
            onClick={switchDarkMode}
            color="inherit"
            edge="end"
          >
            {darkMode ? (
              <Icon icon="mdi:brightness-7" />
            ) : (
              <Icon icon="mdi:brightness-4" />
            )}
          </IconButton>
        </Toolbar>
      </AppBar>
      <NavMenu open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </Box>
  );
}
