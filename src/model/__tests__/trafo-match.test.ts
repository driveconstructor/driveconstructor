import { beforeEach, expect, test } from "@jest/globals";
import { FConverterType } from "../fconverter";
import { buildSystem, getSystem, saveSystem, updateParam } from "../store";
import { customizeModel, getModel } from "../system";
import { Winding } from "../trafo";
import { trafoMismatch } from "../trafo-match";

beforeEach(() => localStorage.clear());

// A. Matveev, PR #157, answer 1A
test("each converter matches one kind of transformer windings", () => {
  const system = buildSystem(getModel("pump-fc-tr"));
  const matches = FConverterType.map((type) => [
    type,
    Winding.filter(
      (typeIII) =>
        trafoMismatch({
          ...system,
          input: {
            ...system.input,
            fconverter: { ...system.input.fconverter, type },
            trafo: { ...system.input.trafo, typeIII },
          },
        } as typeof system) == null,
    ).join(),
  ]);

  expect(Object.fromEntries(matches)).toEqual({
    "2Q-2L-VSC-6p": "2-winding",
    "2Q-2L-VSC-12p": "3-winding",
    "2Q-3L-NPC-VSC": "3-winding",
    "2Q-ML-SCHB-VSC": "multi-winding",
    "4Q-2L-VSC": "2-winding",
    "4Q-3L-NPC-VSC": "2-winding",
    "4Q-ML-SCHB-VSC": "multi-winding",
  });
  expect(trafoMismatch(buildSystem(getModel("pump-fc")))).toBeNull();
});

// A. Matveev, PR #157, answer 2A
test.each(["wind-gb-fc", "wind-gb-fc-tr"] as const)(
  "%s: a DFIM is not offered with the SCHB converter",
  (kind) => {
    const model = getModel(kind);
    const system = updateParam(
      model,
      { ...buildSystem(model), element: "emachine" },
      "type",
      "DFIM",
    );
    expect(
      customizeModel(model, system).input.fconverter.params.type.options,
    ).toEqual(["4Q-2L-VSC", "4Q-3L-NPC-VSC"]);

    // a system saved with it opens with a converter that is offered
    saveSystem({
      ...system,
      id: "saved",
      input: {
        ...system.input,
        fconverter: { ...system.input.fconverter, type: "4Q-ML-SCHB-VSC" },
      },
    } as typeof system);
    expect(getSystem("saved").input.fconverter.type).toBe("4Q-2L-VSC");
  },
);
