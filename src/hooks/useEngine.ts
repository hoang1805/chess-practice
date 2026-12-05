import { Stockfish18 } from "@/lib/engine/stockfish18";
import { isWasmSupported } from "@/lib/engine/shared";
import { UciEngine } from "@/lib/engine/uciEngine";
import { EngineName } from "@/types/enums";
import { useEffect, useState } from "react";

export const useEngine = (engineName: EngineName | undefined) => {
  const [engine, setEngine] = useState<UciEngine | null>(null);

  useEffect(() => {
    let isMounted = true;
    if (!engineName) return;

    if (!isWasmSupported()) {
      return;
    }

    Stockfish18.create().then((newEngine) => {
      if (!isMounted) {
        newEngine.shutdown();
        return;
      }

      setEngine((prev) => {
        prev?.shutdown();
        return newEngine;
      });
    });

    return () => {
      isMounted = false;
    };
  }, [engineName]);

  return engine;
};
