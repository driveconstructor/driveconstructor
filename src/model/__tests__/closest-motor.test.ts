import { expect, test } from "@jest/globals";
import { withCandidates } from "../sizing";
import { buildSystem, updateParam } from "../store";
import { getModel, SystemKind } from "../system";

function motors(kind: SystemKind, values: [string, string, number][]) {
  const model = getModel(kind);
  let system = buildSystem(model);
  for (const [element, name, value] of values) {
    system = updateParam(model, { ...system, element }, name, value);
  }
  system = withCandidates(system);
  return (system.candidates.emachine ?? []).map((m) => m.ratedPower);
}

// A. Matveev, 2026-12-24: "At any duty there should be selected some motor.
// The closest suitable motor shouldn't be rejected because it is too large."

test("a load below the smallest motor gets the smallest motor", () => {
  // 1 l/s at 1 m: about 12 W; the smallest motor is 1.1 kW
  const offered = motors("pump-fc", [
    ["pump", "flow", 1],
    ["pump", "head", 1],
  ]);
  expect(offered.length).toBeGreaterThan(0);
  expect(new Set(offered)).toEqual(new Set([1.1]));
});

test("a wide speed range that needs a larger motor still gets one", () => {
  // down to 1 rpm the motor needs about twice the load torque, more than the
  // limit on oversizing (1.67)
  const offered = motors("conveyor-fc", [
    ["conveyor", "ratedTorque", 10],
    ["conveyor", "maximumSpeed", 100],
    ["conveyor", "minimalSpeed", 1],
    ["conveyor", "duty", 100],
  ]);
  expect(offered.length).toBeGreaterThan(0);
  // the closest of each speed, not every larger motor
  expect(Math.min(...offered)).toBe(200);
  expect(offered.length).toBeLessThan(5);
});

test("the closest motor that also carries the overload is offered", () => {
  // small winch at 50 % duty: the smallest motor above the limit cannot carry
  // the overload, the next larger one can
  const offered = motors("winch-fc", [
    ["winch", "emptyDrumDiameter", 0.1],
    ["winch", "fullDrumDiameter", 0.1],
    ["winch", "forceOnLine", 10],
    ["winch", "speedOfLine", 0.5],
    ["winch", "duty", 50],
  ]);
  expect(offered).toContain(5.5);
});
