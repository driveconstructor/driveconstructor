import { beforeEach, expect, test } from "@jest/globals";
import { withCandidates } from "../sizing";
import { buildSystem, getSystem, saveSystem, updateParam } from "../store";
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

test("a saved system keeps a filter that is no longer offered", () => {
  // saved before the filters followed the converter type: 4Q with no filter
  let system = buildSystem(getModel("pump-fc"));
  system = withCandidates({
    ...system,
    input: {
      ...system.input,
      fconverter: {
        ...system.input.fconverter,
        type: "4Q-2L-VSC",
        gridSideFilter: "no",
      },
    },
    components: {},
  } as typeof system);
  for (const c of ["emachine", "cable", "fconverter"]) {
    const [first] = (system.candidates as any)[c];
    system = withCandidates({
      ...system,
      components: { ...system.components, [c]: first },
    });
  }
  expect(system.params).not.toBeNull();

  saveSystem({ ...system, id: "saved" });
  const reopened = getSystem("saved");

  expect(reopened.input).toEqual(system.input);
  expect(reopened.components).toEqual(system.components);
  expect(reopened.params).toEqual(system.params);
});

test("a saved small motor is found by its old rounded name", () => {
  // before 2026-12-25 a 1.1 kW motor was named "IM-1-…"
  const model = getModel("pump-fc");
  let system = buildSystem(model);
  system = updateParam(model, { ...system, element: "pump" }, "flow", 1);
  system = updateParam(model, { ...system, element: "pump" }, "head", 1);
  const [first] = system.candidates.emachine!;
  expect(first.designation).toMatch(/^IM-1\.1-/);
  system = withCandidates({
    ...system,
    components: { ...system.components, emachine: first },
  });
  const old = first.designation.replace("IM-1.1-", "IM-1-");
  saveSystem({
    ...system,
    id: "saved",
    components: { emachine: { ...first, designation: old } },
  });
  expect(getSystem("saved").components.emachine).toEqual(first);
});
