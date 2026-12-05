import { Alert } from "@mui/material";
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

  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    )
      return;
    navigator.serviceWorker
      .register(asset("/sw.js"), { scope: asset("/") })
      .catch(() => undefined);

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
    };
  }, []);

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
