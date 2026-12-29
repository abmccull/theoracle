import { describe, expect, it } from "vitest";

import { OracleRuntime, type RuntimeSaveRepository } from "../src/commands/dispatcher";
import { createInitialState } from "../src/state/initialState";
import type { GameSnapshot } from "../src/state/gameState";

class MemorySaveRepository implements RuntimeSaveRepository {
  private readonly slots = new Map<string, GameSnapshot>();

  async loadSlot(slotId: string): Promise<GameSnapshot | null> {
    return this.slots.get(slotId) ?? null;
  }

  async saveSlot(slotId: string, snapshot: GameSnapshot): Promise<void> {
    this.slots.set(slotId, snapshot);
  }
}

describe("OracleRuntime", () => {
  it("notifies subscribers when a command mutates state", () => {
    const runtime = new OracleRuntime(createInitialState({ seed: 11 }));
    let calls = 0;
    const unsubscribe = runtime.subscribe(() => {
      calls += 1;
    });

    runtime.dispatch({ type: "PlaceRoadCommand", tile: { x: 30, y: 50 } });
    expect(calls).toBe(1);
    expect(runtime.getState().grid.roads).toEqual([{ x: 30, y: 50 }]);

    unsubscribe();
    runtime.dispatch({ type: "PlaceRoadCommand", tile: { x: 31, y: 50 } });
    expect(calls).toBe(1);
  });

  it("advances simulation ticks and records day changes", () => {
    const initial = createInitialState({ seed: 11 });
    const runtime = new OracleRuntime(initial);
    const ticksPerDay = initial.clock.ticksPerDay;

    runtime.advanceTicks(ticksPerDay);

    expect(runtime.getState().clock.day).toBe(initial.clock.day + 1);
    expect(runtime.getSnapshot().recentEvents.some((event) => event.type === "DayAdvanced")).toBe(true);
  });

  it("ignores non-positive tick advances", () => {
    const runtime = new OracleRuntime(createInitialState({ seed: 11 }));
    const before = runtime.getState().clock.tick;

    runtime.advanceTicks(0);
    runtime.advanceTicks(-4);

    expect(runtime.getState().clock.tick).toBe(before);
  });

  it("starts a new run with scenario, difficulty, pythia, and region options", () => {
    const runtime = new OracleRuntime(createInitialState({ seed: 11 }));

    runtime.dispatch({
      type: "StartNewRunCommand",
      seed: "HEALTH-PASS",
      originId: "merchant-oracle",
      scenarioId: "sandbox",
      difficultyId: "prophet",
      pythiaArchetypeId: "storm-sighted",
      startingRegionId: "athens"
    });

    const state = runtime.getState();
    expect(state.worldSeedText).toBe("HEALTH-PASS");
    expect(state.originId).toBe("merchant-oracle");
    expect(state.runConfig.scenarioId).toBe("sandbox");
    expect(state.runConfig.difficultyId).toBe("prophet");
    expect(state.runConfig.pythiaArchetypeId).toBe("storm-sighted");
    expect(state.runConfig.startingRegionId).toBe("athens");
  });

  it("round-trips save and load through the repository port", async () => {
    const repository = new MemorySaveRepository();
    const runtime = new OracleRuntime(createInitialState({ seed: 11 }), repository);

    runtime.dispatch({ type: "PlaceRoadCommand", tile: { x: 30, y: 50 } });
    await runtime.save("slot-1");

    runtime.dispatch({ type: "StartNewRunCommand", seed: 99 });
    expect(runtime.getState().grid.roads).toHaveLength(0);

    await runtime.load("slot-1");
    expect(runtime.getState().grid.roads).toEqual([{ x: 30, y: 50 }]);
  });
});
