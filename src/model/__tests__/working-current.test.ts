import { expect, test } from "@jest/globals";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

test("motor current follows torque below base speed, power above it", () => {
  // exercise SYS-1: pump 125.5 kW, 1141 Nm at 1050 rpm
  const model = getModel("pump-fc");
  let system = buildSystem(model);
  for (const [element, name, value] of [
    ["pump", "flow", 100],
    ["pump", "head", 110],
    ["pump", "ratedEfficiency", 86],
    ["pump", "ratedSpeed", 1050],
    ["grid", "voltage", 400],
  ] as const) {
    system = updateParam(model, { ...system, element }, name, value);
  }
  const pump = system.input.pump as {
    powerOnShaft: number;
    ratedTorque: number;
  };
  const motors = system.candidates.emachine!;
  const slow = motors.find((m) => m.ratedSynchSpeed == 1000)!;
  const fast = motors.find((m) => m.ratedSynchSpeed == 1500)!;

  // 1000 rpm motor at 1050 rpm: field weakening, current ~ power
  expect(slow.workingCurrent / slow.ratedCurrent).toBeCloseTo(
    pump.powerOnShaft / slow.ratedPower,
    3,
  );
  // 1500 rpm motor at 1050 rpm: below base speed, current ~ torque
  // (was ~ power: 242 A instead of about 344 A)
  expect(fast.workingCurrent / fast.ratedCurrent).toBeCloseTo(
    pump.ratedTorque / fast.ratedTorque,
    3,
  );
});
