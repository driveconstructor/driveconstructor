import { expect, jest, test } from "@jest/globals";
import { withCandidates } from "../sizing";
import { buildSystem } from "../store";
import { getModel } from "../system";
import { unpackValues } from "../system-utils";

test("choosing another motor clears a converter that does not fit it", () => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  let system = buildSystem(
    getModel("pump-gb-fc"),
    unpackValues(JSON.stringify([["gearbox", "stage1Ratio", 6]])),
  );
  const select = (name: string, designation: string) => {
    const candidate = (system.candidates as any)[name].find(
      (c: any) => c.designation == designation,
    );
    expect(candidate).toBeDefined();
    system = withCandidates({
      ...system,
      components: { ...system.components, [name]: candidate },
    });
  };

  select("emachine", system.candidates.emachine![0].designation);
  // the smallest converter for the first motor
  const small = [...system.candidates.fconverter!].sort(
    (a, b) => a.ratedPower - b.ratedPower,
  )[0].designation;
  select("fconverter", small);
  // the motor with the highest rated power
  const large = [...system.candidates.emachine!].sort(
    (a, b) => b.ratedPower - a.ratedPower,
  )[0];
  expect(large.ratedPower).toBeGreaterThan(
    system.candidates.emachine![0].ratedPower,
  );
  select("emachine", large.designation);

  // that converter is too small for the larger motor
  const designations = system.candidates.fconverter!.map((c) => c.designation);
  expect(designations).not.toContain(small);
  // cleared (or replaced by the only converter that fits)
  expect(system.components.fconverter?.designation).not.toBe(small);
});
