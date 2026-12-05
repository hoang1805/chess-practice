import { EngineName } from "@/types/enums";
import { UciEngine } from "./uciEngine";
import { isWasmSupported } from "./shared";
import { asset } from "@/lib/asset";

export class Stockfish18 {
  public static async create(): Promise<UciEngine> {
    if (!Stockfish18.isSupported()) {
      throw new Error("Stockfish 18 is not supported");
    }

    return UciEngine.create(
      EngineName.Stockfish18Lite,
      asset("/engines/stockfish-18/stockfish-18-lite-single.js")
    );
  }

  public static isSupported() {
    return isWasmSupported();
  }
}
