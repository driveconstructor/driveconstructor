import { beforeEach, expect, test } from "@jest/globals";
import { withCandidates } from "../sizing";
import { buildSystem, getSystem, saveSystem } from "../store";
import { getModel } from "../system";

beforeEach(() => localStorage.clear());

test("a saved system keeps its choices after a model change", () => {
  // choose the first candidate of each component, as a user would
  let system = buildSystem(getModel("pump-fc"));
  for (const c of ["emachine", "cable", "fconverter"]) {
    const [first] = (system.candidates as any)[c];
    system = withCandidates({
      ...system,
      components: { ...system.components, [c]: first },
    });
  }
  const current = system.components as any;

  // the same system as saved by an older model version
  saveSystem({
    ...system,
    id: "saved",
    components: {
      emachine: { ...current.emachine, price: 1 },
      cable: { ...current.cable, voltageDrop: 99 },
      fconverter: { ...current.fconverter, footprint: 99 },
    },
  });
  const reopened = getSystem("saved");

  expect(reopened.components).toEqual(current);
  expect(reopened.params).toEqual(system.params);
});
