import { expect, test } from "@jest/globals";
import { getCurrentK } from "../mechanism-params";
import { buildSystem, updateParam } from "../store";
import { getModel } from "../system";

type Values = [element: string, name: string, value: unknown][];

// sets the values as the app does; checks that a page reload keeps them
function design(kind: "pump-fc" | "conveyor-gb-fc", values: Values) {
  const model = getModel(kind);
  let system: any = buildSystem(model);
  for (const [element, name, value] of values) {
    system = updateParam(model, { ...system, element }, name, value);
  }
  const loaded: any = buildSystem(
    model,
    (element, name) => system.input[element][name],
  );
  for (const [element, name, value] of values) {
    expect(loaded.input[element][name]).toBe(value);
  }
  return loaded;
}
const smallest = (components: { ratedPower: number }[]) =>
  Math.min(...components.map((c) => c.ratedPower));

// exercise P-1, pump 4: positive displacement, starting torque 220 %. Its
// torque is 304 Nm at 950 rpm; the start needs 304 * 2.2 = 669 Nm.
test("a pump can start with 220 % torque", () => {
  const motor = (type: string) =>
    smallest(
      design("pump-fc", [
        ["pump", "type", "positive displacement"],
        ["pump", "head", 50],
        ["pump", "ratedSpeed", 950],
        ["pump", "minimalSpeed", 200],
        ["pump", "startingTorque", 22 * 0.1],
        ["emachine", "cooling", "IC416"],
        ["emachine", "type", type],
      ]).candidates.emachine,
    );
  // 2.4 * 287 Nm is enough
  expect(motor("SCIM")).toBe(30);
  // 1.5 * 430 Nm (45 kW) is not
  expect(motor("PMSM")).toBe(55);
});

// exercise FC-5, conveyors 3 and 4: 50 % for 1 min, every 10 or 2 min. The HO
// rating of a converter covers this overload only every 10 min.
test("a conveyor's overload can come every 10 minutes", () => {
  const currentK = (period: number) =>
    getCurrentK(
      design("conveyor-gb-fc", [
        ["conveyor", "overloadAmplitude", 50],
        ["conveyor", "overloadDuration", 60],
        ["conveyor", "overloadCyclePeriod", period],
      ]).input.conveyor,
    );
  expect(currentK(600)).toBe(1);
  expect(currentK(120)).toBeCloseTo(4 / 3);
});
