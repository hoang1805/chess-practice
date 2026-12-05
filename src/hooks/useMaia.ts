import { MaiaClient } from "@/lib/maia/maiaClient";
import { useEffect, useState } from "react";

// One Maia worker for the whole app: loading the model is the slow part.
let maiaPromise: Promise<MaiaClient> | null = null;

export const useMaia = (): { maia: MaiaClient | null; failed: boolean } => {
  const [maia, setMaia] = useState<MaiaClient | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    maiaPromise ??= MaiaClient.create();
    let alive = true;
    maiaPromise.then(
      (m) => alive && setMaia(m),
      () => {
        maiaPromise = null; // retry on the next mount
        if (alive) setFailed(true);
      }
    );
    return () => {
      alive = false;
    };
  }, []);
  return { maia, failed };
};
