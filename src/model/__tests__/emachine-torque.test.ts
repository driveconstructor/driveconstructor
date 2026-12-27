import { describe, expect, test } from "@jest/globals";
import { emachineTorque } from "../emachine-graph";
import { getTorqueOverload } from "../emachine-sizing";

const motor = { ratedSpeed: 1000, ratedTorque: 1000, torqueOverload: 2.4 };
const continuous = (cooling: "IC411" | "IC416" | "IC71W") =>
  [0, 200, 500, 1000, 1250].map(
    (speed) => emachineTorque({ ...motor, cooling }, speed).torque,
  );

describe("emachineTorque", () => {
  test("a self-ventilated motor gives less below half the rated speed", () => {
    expect(continuous("IC411")).toEqual([500, 700, 1000, 1000, 800]);
  });

  test("forced ventilation and water cooling keep the rated torque", () => {
    expect(continuous("IC416")).toEqual([1000, 1000, 1000, 1000, 800]);
    expect(continuous("IC71W")).toEqual([1000, 1000, 1000, 1000, 800]);
  });

  test("a short overload does not depend on the cooling at low speed", () => {
    const overload = (speed: number) =>
      emachineTorque({ ...motor, cooling: "IC411" }, speed).torqueOverload;
    expect([0, 1000, 1250].map(overload)).toEqual([2400, 2400, 1920]);
  });
});

test("short overload by machine type", () => {
  expect(getTorqueOverload("SCIM")).toBe(2.4);
  expect(getTorqueOverload("DFIM")).toBe(2.4);
  expect(getTorqueOverload("PMSM")).toBe(1.5);
  expect(getTorqueOverload("SyRM")).toBe(1.5);
});
