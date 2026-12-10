import { expect, test } from "@jest/globals";
import { withCandidates } from "../sizing";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

test("cable efficiency does not depend on the motor's rated power", () => {
  // exercise SYS-1: the same pump with a 1000 rpm and a 1500 rpm motor; the
  // cables carry the same load and have almost the same losses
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

  const [slow, fast] = system.candidates.emachine!.map(
    (emachine) =>
      withCandidates({ ...system, components: { emachine } }).components.cable!,
  );
  // 132 kW and 200 kW motors: losses 0.70 and 0.68 kW; the efficiency was
  // 99.47 and 99.66 % when divided by the rated power
  expect(fast.efficiency100 - slow.efficiency100).toBeLessThan(0.05);
});
