import { expect, test } from "vitest";
import { castlingTarget } from "./chess";

const FEN = "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1";

test("king onto its own rook means castling (chess.com / lichess convention)", () => {
  expect(castlingTarget(FEN, "e1", "h1")).toBe("g1");
  expect(castlingTarget(FEN, "e1", "a1")).toBe("c1");
  expect(castlingTarget(FEN.replace(" w ", " b "), "e8", "h8")).toBe("g8");
});

test("other moves are left alone", () => {
  expect(castlingTarget(FEN, "e1", "g1")).toBe("g1");
  expect(castlingTarget(FEN, "e1", "f1")).toBe("f1");
  expect(castlingTarget(FEN, "a1", "b1")).toBe("b1");
});

test("no castling rights: the target is unchanged (the move stays illegal)", () => {
  expect(castlingTarget(FEN.replace("KQkq", "kq"), "e1", "h1")).toBe("h1");
});
