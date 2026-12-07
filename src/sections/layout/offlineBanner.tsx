import { Alert, Button } from "@mui/material";
import { useEffect, useState } from "react";
import { asset } from "@/lib/asset";
import { assetsReady, firstLoadMessage, REQUIRED_ASSETS } from "@/lib/offline";

const cachedPaths = async (): Promise<string[]> => {
  const names = (await caches.keys()).filter((k) => k.startsWith("cp-"));
  const lists = await Promise.all(
    names.map(async (n) =>
      (await (await caches.open(n)).keys()).map((r) => new URL(r.url).pathname)
    )
  );
  return lists.flat();
};

// Registers the service worker and shows a banner until the offline assets are cached.
export default function OfflineBanner() {
  const [message, setMessage] = useState<string | null>(null);
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    )
      return;
    const sw = navigator.serviceWorker;
    const registration = sw
      .register(asset("/sw.js"), { scope: asset("/") })
      .catch(() => undefined);

    // A home-screen app on iOS resumes without reloading, so it never looks for a new version
    // by itself: check whenever it comes back to the foreground, and offer a reload.
    const hadController = !!sw.controller;
    const onControllerChange = () => hadController && setUpdated(true);
    const onVisible = () => {
      if (document.visibilityState === "visible")
        registration.then((r) => r?.update()).catch(() => undefined);
    };
    sw.addEventListener("controllerchange", onControllerChange);
    document.addEventListener("visibilitychange", onVisible);

    let alive = true;
    const check = async () => {
      const ready = assetsReady(
        await cachedPaths(),
        REQUIRED_ASSETS.map(asset)
      );
      if (!alive) return;
      setMessage(firstLoadMessage(navigator.onLine, ready));
      if (!ready) setTimeout(check, 2000);
    };
    check();
    return () => {
      alive = false;
      sw.removeEventListener("controllerchange", onControllerChange);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  if (updated) {
    return (
      <Alert
        severity="success"
        sx={{ borderRadius: 0 }}
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => location.reload()}
          >
            Tải lại
          </Button>
        }
      >
        Đã có bản mới của app.
      </Alert>
    );
  }
  if (!message) return null;
  return (
    <Alert
      severity={message.startsWith("Cần") ? "warning" : "info"}
      sx={{ borderRadius: 0 }}
    >
      {message}
    </Alert>
  );
}
