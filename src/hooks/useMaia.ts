import { MaiaClient } from "@/lib/maia/maiaClient";
import { useEffect, useState } from "react";

// One Maia worker for the whole app: loading the model is the slow part.
let maiaPromise: Promise<MaiaClient> | null = null;

export const useMaia = (): MaiaClient | null => {
  const [maia, setMaia] = useState<MaiaClient | null>(null);
  useEffect(() => {
    maiaPromise ??= MaiaClient.create();
    let alive = true;
    maiaPromise.then((m) => alive && setMaia(m));
    return () => {
      alive = false;
    };
  }, []);
  return maia;
};
