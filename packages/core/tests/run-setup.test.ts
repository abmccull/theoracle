import { describe, expect, it } from "vitest";

import { createInitialState } from "../src/state/initialState";
import {
  normalizeDifficultyId,
  normalizeOriginId,
  normalizePythiaArchetypeId,
  normalizeScenarioId,
  normalizeStartingRegionId
} from "../src/state/worldGen";
import {
  selectRunSetupDifficultyOptions,
  selectRunSetupPreview,
  selectRunSetupPythiaOptions,
  selectRunSetupScenarioOptions
} from "../src/selectors";

describe("run setup normalization", () => {
  it("falls back to defaults for unknown ids", () => {
    expect(normalizeOriginId("not-an-origin")).toBe("upstart-shrine");
    expect(normalizeScenarioId("not-a-scenario")).toBe("rising-oracle");
    expect(normalizeDifficultyId("impossible")).toBe("oracle");
    expect(normalizePythiaArchetypeId("unknown")).toBe("hearth-voice");
    expect(normalizeStartingRegionId("atlantis")).toBe("delphi");
  });

  it("preserves valid scenario, difficulty, pythia, and region ids", () => {
    expect(normalizeScenarioId("sandbox")).toBe("sandbox");
    expect(normalizeDifficultyId("prophet")).toBe("prophet");
    expect(normalizeStartingRegionId("athens")).toBe("athens");
  });

  it("creates initial state from the full run option bag", () => {
    const state = createInitialState({
      seed: "RUN-SETUP",
      originId: "war-oracle",
      scenarioId: "sandbox",
      difficultyId: "prophet",
      startingRegionId: "sparta"
    });

    expect(state.worldSeedText).toBe("RUN-SETUP");
    expect(state.originId).toBe("war-oracle");
    expect(state.runConfig.scenarioId).toBe("sandbox");
    expect(state.runConfig.difficultyId).toBe("prophet");
    expect(state.runConfig.startingRegionId).toBe("sparta");
  });

  it("exposes scenario, difficulty, and pythia options for the setup panel", () => {
    expect(selectRunSetupScenarioOptions().length).toBeGreaterThan(0);
    expect(selectRunSetupDifficultyOptions().length).toBeGreaterThan(0);
    expect(selectRunSetupPythiaOptions().length).toBeGreaterThan(0);
  });

  it("builds a deterministic preview for the same seed and origin", () => {
    const left = selectRunSetupPreview({ seed: "PREVIEW", originId: "merchant-oracle", scenarioId: "rising-oracle" });
    const right = selectRunSetupPreview({ seed: "PREVIEW", originId: "merchant-oracle", scenarioId: "rising-oracle" });

    expect(left.summary).toBe(right.summary);
    expect(left.climate.value).toBe(right.climate.value);
  });
});
