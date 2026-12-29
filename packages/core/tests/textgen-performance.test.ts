import { describe, expect, it } from "vitest";

import { createInitialState } from "../src/state/initialState";
import { batchStateUpdates, createMemoizedSelector, measureTickPerformance } from "../src/performance";
import { renderTemplate } from "../src/textgen/templates";
import { narrateProphecyDelivery } from "../src/textgen/prophecyNarrator";
import type { ProphecyRecord } from "../src/state/gameState";

describe("text generation", () => {
  it("returns an empty string for unknown templates", () => {
    expect(renderTemplate("missing-template", {}, 1)).toBe("");
  });

  it("renders the same template text for the same seed", () => {
    const left = renderTemplate("prophecy-delivery", { faction: "Sparta" }, 42);
    const right = renderTemplate("prophecy-delivery", { faction: "Sparta" }, 42);

    expect(left).toBe(right);
    expect(left).toContain("Sparta");
    expect(left.includes("{")).toBe(false);
  });

  it("includes the delivered prophecy text in narration", () => {
    const prophecy: ProphecyRecord = {
      id: "p1",
      factionId: "sparta",
      dayIssued: 1,
      text: "The spears will rest.",
      tileIds: [],
      semantics: [],
      clarity: 50,
      value: 50,
      risk: 20,
      depthBand: "grounded",
      dueDay: 10,
      resolved: false
    };

    const narration = narrateProphecyDelivery(prophecy, "Sparta", 7);
    expect(narration).toContain("The spears will rest.");
  });
});

describe("performance helpers", () => {
  it("memoizes selector results for the same state reference", () => {
    let calls = 0;
    const selectDay = createMemoizedSelector((state) => {
      calls += 1;
      return state.clock.day;
    });
    const state = createInitialState(3);

    expect(selectDay(state)).toBe(1);
    expect(selectDay(state)).toBe(1);
    expect(calls).toBe(1);

    const next = { ...state, clock: { ...state.clock, day: 2 } };
    expect(selectDay(next)).toBe(2);
    expect(calls).toBe(2);
  });

  it("applies batched updates in order", () => {
    const state = createInitialState(3);
    const next = batchStateUpdates(state, [
      (current) => ({ ...current, clock: { ...current.clock, day: 4 } }),
      (current) => ({ ...current, clock: { ...current.clock, month: 2 } })
    ]);

    expect(next.clock.day).toBe(4);
    expect(next.clock.month).toBe(2);
  });

  it("measures synchronous work without throwing", () => {
    const result = measureTickPerformance(() => {
      let total = 0;
      for (let index = 0; index < 10; index += 1) {
        total += index;
      }
      expect(total).toBe(45);
    });

    expect(result.durationMs).toBeGreaterThanOrEqual(0);
  });
});
