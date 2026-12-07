import { expect, test } from "@jest/globals";
import { findCableComponent } from "../cable-sizing";
import { buildSystem } from "../store";
import { getModel } from "../system";

test("two parallel runs halve the voltage drop", () => {
  const system = buildSystem(getModel("pump-fc"));
  const emachine = system.candidates.emachine![0];
  const cable = (numberOfRuns: 1 | 2) =>
    findCableComponent(
      { ...system.input.cable, numberOfRuns, crossSection: 150 },
      emachine,
    )[0];

  expect(cable(1).designation).toBe("CU-3x150-01kV");
  expect(cable(2).designation).toBe("CU-3x150-01kV");
  expect(cable(2).voltageDrop).toBeCloseTo(cable(1).voltageDrop / 2, 6);
});
