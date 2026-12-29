import { describe, expect, it } from "vitest";

import { parseFootprint } from "../src/terrain/footprint";
import { generateTileTerrain, isBuildableTerrain, resolveTileTerrain } from "../src/terrain/generate";
import { computeAllRoadMasks, roadConnectionMask } from "../src/terrain/roads";

describe("terrain generation", () => {
  it("is deterministic for the same seed and coordinates", () => {
    expect(generateTileTerrain(7, 20, 20)).toBe(generateTileTerrain(7, 20, 20));
  });

  it("rings the map with cliffs and keeps water and cliffs unbuildable", () => {
    expect(generateTileTerrain(7, 0, 10)).toBe("cliff");
    expect(generateTileTerrain(7, 10, 0)).toBe("cliff");
    expect(isBuildableTerrain("cliff")).toBe(false);
    expect(isBuildableTerrain("water")).toBe(false);
    expect(isBuildableTerrain("grass")).toBe(true);
  });

  it("honors terrain overrides before generated terrain", () => {
    const generated = generateTileTerrain(7, 20, 20);
    const override = generated === "grass" ? "road" : "grass";

    expect(resolveTileTerrain(7, 20, 20, { "20,20": override })).toBe(override);
    expect(resolveTileTerrain(7, 21, 20, { "20,20": override })).toBe(generateTileTerrain(7, 21, 20));
  });
});

describe("building footprints", () => {
  it("parses named and numeric footprint strings", () => {
    expect(parseFootprint("2x3")).toEqual({ width: 2, height: 3 });
    expect(parseFootprint("landmark")).toEqual({ width: 4, height: 3 });
    expect(parseFootprint("tile_kit")).toEqual({ width: 1, height: 1 });
    expect(parseFootprint("unknown")).toEqual({ width: 1, height: 1 });
  });
});

describe("road connection masks", () => {
  it("encodes cardinal neighbours into a 4-bit mask", () => {
    const roads = [
      { x: 5, y: 5 },
      { x: 5, y: 4 },
      { x: 6, y: 5 }
    ];

    expect(roadConnectionMask(5, 5, roads)).toBe(1 | 2);
    expect(computeAllRoadMasks(roads).get("5,5")).toBe(1 | 2);
    expect(roadConnectionMask(6, 5, roads)).toBe(8);
  });
});
