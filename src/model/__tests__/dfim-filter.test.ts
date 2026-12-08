import { expect, test } from "@jest/globals";
import { DFIM_MAX_SLIP } from "../dfim";
import { withCandidates } from "../sizing";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

test("a DFIM machine-side filter is sized for the converter current", () => {
  // 80 m rotor, 11 m/s, P-P-H 1:60, DFIM with a sine filter on the machine
  // side; the converter is in the rotor circuit and carries the slip share
  const model = getModel("wind-gb-fc");
  let system = buildSystem(model);
  for (const [element, name, value] of [
    ["wind", "rotorDiameter", 80],
    ["wind", "ratedWindSpeed", 11],
    ["gearbox", "numberOfStages", 3],
    ["gearbox", "stage1Type", "planetary"],
    ["gearbox", "stage1Ratio", 5],
    ["gearbox", "stage2Type", "planetary"],
    ["gearbox", "stage2Ratio", 4],
    ["gearbox", "stage3Type", "helical"],
    ["gearbox", "stage3Ratio", 3],
    ["emachine", "type", "DFIM"],
    ["fconverter", "machineSideFilter", "sin"],
  ] as const) {
    system = updateParam(model, { ...system, element }, name, value);
  }
  const emachine = system.candidates.emachine![0];
  system = withCandidates({ ...system, components: { emachine } });

  const filter = system.candidates.fconverter![0].machineSideFilter!;
  const converterCurrent = emachine.workingCurrent * DFIM_MAX_SLIP;
  expect(filter.current).toBeGreaterThanOrEqual(converterCurrent);
  expect(filter.current).toBeLessThan(emachine.workingCurrent);
});
