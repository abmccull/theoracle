import { describe, expect, it } from "vitest";

import { advanceClock, getAbsoluteDay } from "../src/simulation/clock";
import type { WorldClock } from "../src/state/gameState";

function clock(overrides: Partial<WorldClock> = {}): WorldClock {
  return {
    tick: 0,
    tickOfDay: 0,
    ticksPerDay: 4,
    day: 1,
    month: 1,
    year: 1,
    season: "Spring",
    speed: 1,
    paused: false,
    ...overrides
  };
}

describe("world clock", () => {
  it("derives absolute day from tick and ticksPerDay", () => {
    expect(getAbsoluteDay({ tick: 0, ticksPerDay: 600 })).toBe(1);
    expect(getAbsoluteDay({ tick: 599, ticksPerDay: 600 })).toBe(1);
    expect(getAbsoluteDay({ tick: 600, ticksPerDay: 600 })).toBe(2);
  });

  it("advances ticks without changing the day until ticksPerDay is reached", () => {
    const result = advanceClock(clock(), 3);

    expect(result.clock.tick).toBe(3);
    expect(result.clock.tickOfDay).toBe(3);
    expect(result.clock.day).toBe(1);
    expect(result.dayChanged).toBe(false);
    expect(result.monthChanged).toBe(false);
  });

  it("rolls the day over and resets tickOfDay", () => {
    const result = advanceClock(clock({ tick: 3, tickOfDay: 3 }), 1);

    expect(result.clock.day).toBe(2);
    expect(result.clock.tickOfDay).toBe(0);
    expect(result.dayChanged).toBe(true);
    expect(result.monthChanged).toBe(false);
  });

  it("rolls month, year, and season on a 30-day calendar", () => {
    const endOfSpring = clock({ day: 30, month: 3, season: "Spring" });
    const summer = advanceClock(endOfSpring, 4);

    expect(summer.monthChanged).toBe(true);
    expect(summer.clock.day).toBe(1);
    expect(summer.clock.month).toBe(4);
    expect(summer.clock.season).toBe("Summer");
    expect(summer.clock.year).toBe(1);

    const endOfYear = clock({ day: 30, month: 12, year: 2, season: "Winter" });
    const nextYear = advanceClock(endOfYear, 4);

    expect(nextYear.clock.month).toBe(1);
    expect(nextYear.clock.year).toBe(3);
    expect(nextYear.clock.season).toBe("Spring");
  });
});
