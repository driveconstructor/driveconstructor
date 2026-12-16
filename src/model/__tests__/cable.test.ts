import { expect, test } from "@jest/globals";
import { CableComponentModel } from "../cable-component";
import { findCableComponent } from "../cable-sizing";
import { renderComponentParam } from "../component";
import { buildSystem } from "../store";
import { getModel } from "../system";

test("two parallel runs halve the voltage drop", () => {
  const system = buildSystem(getModel("pump-fc"));
  const emachine = system.candidates.emachine![0];
  const cable = (numberOfRuns: 1 | 2) =>
    findCableComponent(
      { ...system.input.cable, numberOfRuns, crossSection: 150 },
      emachine,
      1000,
    )[0];

  expect(cable(1).designation).toBe("CU-3x150-01kV");
  expect(cable(2).designation).toBe("CU-3x150-01kV");
  expect(cable(2).voltageDrop).toBeCloseTo(cable(1).voltageDrop / 2, 6);
});

test("a 1.5 mm2 cable is shown as 1.5, not 2", () => {
  const crossSection = CableComponentModel.params.crossSection;
  expect(renderComponentParam(crossSection, 1.5)).toBe("1.5");
  expect(renderComponentParam(crossSection, 2.5)).toBe("2.5");
});
