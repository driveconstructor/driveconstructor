import { expect, test } from "@jest/globals";
import { withCandidates } from "../sizing";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

test("cable losses do not change the converter size", () => {
  // exercise SYS-1 with the 1000 rpm motor; the cable carries the motor
  // current, so a longer, less efficient cable needs no bigger converter
  const model = getModel("pump-fc");
  const converters = (length: number) => {
    let system = buildSystem(model);
    for (const [element, name, value] of [
      ["pump", "flow", 100],
      ["pump", "head", 110],
      ["pump", "ratedEfficiency", 86],
      ["pump", "ratedSpeed", 1050],
      ["grid", "voltage", 400],
      ["cable", "length", length],
    ] as const) {
      system = updateParam(model, { ...system, element }, name, value);
    }
    const emachine = system.candidates.emachine!.find(
      (m) => m.ratedSynchSpeed == 1000,
    )!;
    system = withCandidates({ ...system, components: { emachine } });
    const cable = system.components.cable!;
    system = withCandidates({ ...system, components: { emachine, cable } });
    return {
      efficiency: cable.efficiency100,
      sizes: system.candidates.fconverter!.map((c) => c.ratedPower).sort(),
    };
  };
  const short = converters(10);
  const long = converters(300);
  expect(long.efficiency).toBeLessThan(short.efficiency - 1);
  expect(long.sizes).toEqual(short.sizes);
});
