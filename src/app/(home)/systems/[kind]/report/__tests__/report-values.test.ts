import { EMachineElement } from "@/model/emachine";
import { PumpElement } from "@/model/pump";
import { describe, expect, test } from "@jest/globals";
import { renderInputValue } from "../report-values";

describe("report input values", () => {
  test("an option shows its own label", () => {
    expect(renderInputValue(EMachineElement.params.cooling, "IC411")).toBe(
      "self-ventilation",
    );
  });

  test("a choice left to the tool is 'any'", () => {
    expect(renderInputValue(EMachineElement.params.ratedPower, null)).toBe(
      "any",
    );
  });

  test("numbers in the reader's format", () => {
    expect(renderInputValue(PumpElement.params.ratedSpeed, 1450)).toBe("1,450");
    expect(renderInputValue(PumpElement.params.head, 12.345)).toBe("12.35");
    expect(renderInputValue(PumpElement.params.type, "centrifugal")).toBe(
      "centrifugal",
    );
  });
});
