import { expect, test } from "@jest/globals";
import { withCandidates } from "../sizing";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

test("cable efficiency does not depend on the motor's rated power", () => {
  // exercise SYS-1: the same pump with a 1000 rpm and a 1500 rpm motor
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

  for (const emachine of system.candidates.emachine!) {
    const cable = withCandidates({ ...system, components: { emachine } })
      .components.cable!;
    // the losses compared with the power the cable carries at the motor's
    // working current, not with the motor's rated power (that made the cable
    // of the 200 kW motor look more efficient: 99.66 against 99.47 %)
    const carried =
      (Math.sqrt(3) *
        emachine.ratedVoltageY.value *
        emachine.workingCurrent *
        emachine.cosFi100) /
      1000;
    expect(cable.efficiency100).toBeCloseTo(
      100 * (1 - cable.losses / carried),
      6,
    );
  }
});
