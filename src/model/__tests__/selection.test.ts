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
  select("fconverter", "2Q-2L-400-132-IP2x-AC-W-6p");
  select("emachine", "IM-250-LV-400-SH355-ACS-IP2x-CI-1000-B3-IE4");

  // the 132 kVA converter is too small for the 250 kW motor
  const designations = system.candidates.fconverter!.map((c) => c.designation);
  expect(designations).not.toContain("2Q-2L-400-132-IP2x-AC-W-6p");
  expect(system.components.fconverter).toBeUndefined();
  expect(system.params).toBeNull();
});
