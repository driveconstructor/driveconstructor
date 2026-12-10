import { expect, test } from "@jest/globals";
import { withCandidates } from "../sizing";
import { buildSystem } from "../store";
import { getModel } from "../system";

test("footprint is the floor area: width × depth (length)", () => {
  // choose the first candidate of each component, as a user would
  let system = buildSystem(getModel("pump-gb-fc-tr"));
  for (const c of ["gearbox", "emachine", "cable", "fconverter", "trafo"]) {
    const [first] = (system.candidates as any)[c];
    system = withCandidates({
      ...system,
      components: { ...system.components, [c]: first },
    });
  }
  const { gearbox, fconverter, trafo } = system.components as any;

  expect(gearbox.footprint).toBeCloseTo(gearbox.width * gearbox.length);
  expect(fconverter.footprint).toBeCloseTo(fconverter.width * fconverter.depth);
  expect(trafo.footprint).toBeCloseTo(trafo.width * trafo.depth);
});
