import { getMaia, MaiaClient } from "@/lib/maia/maiaClient";
import { useEffect, useState } from "react";

export const useMaia = (): { maia: MaiaClient | null; failed: boolean } => {
  const [maia, setMaia] = useState<MaiaClient | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    getMaia().then(
      (m) => alive && setMaia(m),
      () => alive && setFailed(true)
    );
    return () => {
      alive = false;
    };
  }, []);
  return { maia, failed };
};
