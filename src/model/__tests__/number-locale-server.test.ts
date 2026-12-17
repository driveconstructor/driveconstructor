/**
 * @jest-environment node
 */
import { describe, expect, test } from "@jest/globals";
import { formatNumber, numberLocale, setNumberLocale } from "../utils";

// The tutor and scripts run without a browser: numbers must not depend on
// the host's language settings.
describe("numbers outside a browser", () => {
  test("are English unless a language is set", () => {
    setNumberLocale(undefined);
    expect(numberLocale()).toBe("en-US");
    expect(formatNumber(37893.456, 1)).toBe("37,893.5");
  });

  test("follow a language that is set", () => {
    setNumberLocale("de-DE");
    expect(formatNumber(37893.456, 1)).toBe("37.893,5");
    setNumberLocale(undefined);
  });
});
