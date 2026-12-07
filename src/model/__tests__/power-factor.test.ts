import { expect, test } from "@jest/globals";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

test("motor power factor is at most 1", () => {
  // 50 kNm at 200 rpm on 6 kV: low-speed MV cage motors, where the
  // power-factor fit gave up to 1.76
  const model = getModel("conveyor-fc");
  let system = buildSystem(model);
  for (const [element, name, value] of [
    ["grid", "voltage", 6000],
    ["conveyor", "ratedTorque", 50],
    ["conveyor", "maximumSpeed", 200],
    ["conveyor", "minimalSpeed", 150],
    ["emachine", "type", "SCIM"],
  ] as const) {
    system = updateParam(model, { ...system, element }, name, value);
  }

  const motors = system.candidates.emachine!;
  expect(motors.length).toBeGreaterThan(0);
  for (const motor of motors) {
    expect(motor.cosFi100).toBeLessThanOrEqual(1);
  }
});
