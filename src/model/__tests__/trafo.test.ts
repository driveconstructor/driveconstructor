import { expect, test } from "@jest/globals";
import { withCandidates } from "../sizing";
import { buildSystem } from "../store";
import { getModel, System } from "../system";

test("a system with no fitting transformer is incomplete, not an error", () => {
  const system = buildSystem(getModel("wind-gb-fc-tr"));
  // 12 kV is above every transformer's HV range (the inputs allow 11 kV)
  const sized = withCandidates({
    ...system,
    input: {
      ...system.input,
      trafo: { ...system.input.trafo, sideVoltageHV: 12000 },
    },
    components: {},
  } as System);

  expect(sized.candidates.trafo).toEqual([]);
  expect(sized.components.trafo).toBeUndefined();
  expect(sized.params).toBeNull();
});
