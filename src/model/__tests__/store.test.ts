import { beforeEach, describe, expect, test } from "@jest/globals";
import { buildSystem, createSystem } from "../store";
import { getModel, getSystemKinds } from "../system";

function withoutTimestamp(system: object) {
  return { ...system, timeUpdated: undefined };
}

describe("buildSystem", () => {
  beforeEach(() => localStorage.clear());

  test("sizes a system without persisting it", () => {
    const system = buildSystem(getModel("pump-fc"));

    expect(localStorage.length).toBe(0);
    expect(system.kind).toBe("pump-fc");
    expect(system.components.emachine).toBeDefined();
    expect(system.candidates.fconverter?.length).toBeGreaterThan(0);
  });

  test("matches createSystem for every system kind", () => {
    for (const { kind } of getSystemKinds()) {
      const model = getModel(kind);
      expect(withoutTimestamp(buildSystem(model))).toEqual(
        withoutTimestamp(createSystem(model)),
      );
    }
    expect(localStorage.length).toBe(getSystemKinds().length);
  });
});
