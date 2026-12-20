import { expect, test } from "@jest/globals";
import { withCandidates } from "../sizing";
import { buildSystem, updateParam } from "../store";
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

test("the transformer power does not depend on its voltage class", () => {
  // the same drive on a 690 V and a 1000 V grid; the 1000 V grid gets a
  // 2500 V class transformer, which must not be oversized for it
  const smallest = (gridVoltage: number) => {
    const model = getModel("pump-fc-tr");
    let system = updateParam(
      model,
      { ...buildSystem(model), element: "grid" },
      "voltage",
      gridVoltage,
    );
    for (const name of ["emachine", "cable", "fconverter"] as const) {
      system = withCandidates({
        ...system,
        components: {
          ...system.components,
          [name]: system.candidates[name]![0],
        },
      });
    }
    return Math.min(...system.candidates.trafo!.map((t) => t.ratedPower));
  };
  expect(smallest(1000)).toBe(smallest(690));
});
