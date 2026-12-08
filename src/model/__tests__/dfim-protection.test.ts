import { expect, test } from "@jest/globals";
import { explainNoCandidates } from "../no-candidates";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

test("no IP21/23 DFIM when the motor type is any", () => {
  // 80 m rotor, 11 m/s, P-P-H 1:60 on 400 V: only a DFIM fits, and DFIM is
  // not offered with IP21/23 (the default protection)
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
    ["emachine", "type", null],
  ] as const) {
    system = updateParam(model, { ...system, element }, name, value);
  }

  expect(system.input.emachine.protection).toBe("IP21/23");
  expect(system.candidates.emachine!.filter((em) => em.type == "DFIM")).toEqual(
    [],
  );
  expect(explainNoCandidates(system).emachine).toBe(
    "Only a DFIM fits, and DFIM is not offered with IP21/23 protection. Choose IP54/55.",
  );
});
