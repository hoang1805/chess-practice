import { expect, test } from "vitest";
import {
  flagged,
  pauseClock,
  pressClock,
  remaining,
  resumeClock,
  startClock,
  syncClockToTurn,
} from "./clock";

test("clock counts down, adds increment, pauses and flags", () => {
  const tc = { minutes: 10, increment: 5 };
  let s = resumeClock(startClock(tc), 0, "w");
  expect(remaining(s, "w", 3000)).toBe(597000);
  s = pressClock(s, 3000, tc); // white moved after 3 s
  expect(s.white).toBe(602000); // +5 s increment
  expect(remaining(s, "b", 4000)).toBe(599000);
  s = pauseClock(s, 4000); // app hidden
  expect(remaining(s, "b", 999999)).toBe(599000);
  expect(flagged(s, 999999)).toBeNull();
  s = resumeClock(s, 999999, "b");
  expect(flagged(s, 999999 + 599001)).toBe("b");
});

test("startClock uses whole minutes in ms", () => {
  expect(startClock({ minutes: 10, increment: 0 }).white).toBe(600000);
  expect(startClock({ minutes: 3, increment: 2 }).black).toBe(180000);
});

test("remaining never goes negative", () => {
  const s = resumeClock(startClock({ minutes: 1, increment: 0 }), 0, "w");
  expect(remaining(s, "w", 120000)).toBe(0);
});

test("syncClockToTurn presses only when the side to move changed", () => {
  const tc = { minutes: 3, increment: 2 };
  const s = resumeClock(startClock(tc), 0, "w");
  expect(syncClockToTurn(s, "w", 1000, tc)).toBe(s); // e.g. a resumed game: no press
  const pressed = syncClockToTurn(s, "b", 1000, tc);
  expect(pressed.running).toBe("b");
  expect(pressed.white).toBe(181000);
  expect(syncClockToTurn(pressed, "b", 2000, tc)).toBe(pressed);
});
