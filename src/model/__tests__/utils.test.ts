import { describe, expect, test } from "@jest/globals";
import { CrossSection } from "../cable";
import { ShaftHeight } from "../emachine";
import { formatNumber, haveSameContent, splitRange } from "../utils";

describe("utils", () => {
  test("numbers follow the reader's language", () => {
    expect(formatNumber(37893.456, 2, "en-US")).toBe("37,893.46");
    expect(formatNumber(37893.456, 2, "de-DE")).toBe("37.893,46");
    expect(formatNumber(0.5, 2, "en-US")).toBe("0.5");
  });
  test("parse range type", () => {
    expect(splitRange("123-456")).toStrictEqual({ min: 123, max: 456 });
    expect(() => splitRange("123-a")).toThrow();
  });
  test("shaft height down", () => {
    expect(ShaftHeight.findLast((v) => v <= 210)).toBe(200);
    expect(ShaftHeight.findLast((v) => v <= 396)).toBe(355);
  });
  test("shaft height up", () => {
    expect(CrossSection.find((v) => v >= 121.5)).toBe(150);
  });
  test("contains all", () => {
    expect(haveSameContent([], [])).toBeTruthy();
    expect(haveSameContent(["a", "b"], ["a", "b"])).toBeTruthy();
    expect(haveSameContent(["a", "b"], ["a"])).toBeFalsy();
    expect(haveSameContent(["a"], ["a", "b"])).toBeFalsy();
  });
});
