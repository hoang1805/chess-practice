export type Side = "w" | "b";
export type TimeControl = { minutes: number; increment: number };
export type ClockState = {
  white: number; // ms left, as of `since` for the running side
  black: number;
  running: Side | null;
  since: number | null;
};

const key = (side: Side) => (side === "w" ? "white" : "black");
const other = (side: Side): Side => (side === "w" ? "b" : "w");

export const startClock = (tc: TimeControl): ClockState => ({
  white: tc.minutes * 60000,
  black: tc.minutes * 60000,
  running: null,
  since: null,
});

export const remaining = (s: ClockState, side: Side, now: number): number => {
  const elapsed = s.running === side && s.since !== null ? now - s.since : 0;
  return Math.max(0, s[key(side)] - elapsed);
};

export const pauseClock = (s: ClockState, now: number): ClockState => {
  if (!s.running) return s;
  return {
    ...s,
    [key(s.running)]: remaining(s, s.running, now),
    running: null,
    since: null,
  };
};

export const resumeClock = (
  s: ClockState,
  now: number,
  side: Side
): ClockState => ({
  ...pauseClock(s, now),
  running: side,
  since: now,
});

export const pressClock = (
  s: ClockState,
  now: number,
  tc: TimeControl
): ClockState => {
  if (!s.running) return s;
  const side = s.running;
  const paused = pauseClock(s, now);
  return resumeClock(
    { ...paused, [key(side)]: paused[key(side)] + tc.increment * 1000 },
    now,
    other(side)
  );
};

export const flagged = (s: ClockState, now: number): Side | null => {
  if (remaining(s, "w", now) <= 0) return "w";
  if (remaining(s, "b", now) <= 0) return "b";
  return null;
};

// Press the clock iff the side to move is no longer the running side (idempotent, safe on resume).
export const syncClockToTurn = (
  s: ClockState,
  turn: Side,
  now: number,
  tc: TimeControl
): ClockState => (s.running && s.running !== turn ? pressClock(s, now, tc) : s);
