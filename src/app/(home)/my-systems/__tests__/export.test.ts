import { expect, test } from "@jest/globals";
import { exportFileName } from "../export";

test("an exported file is named after the day", () => {
  expect(exportFileName(new Date(2026, 11, 5, 23, 59))).toBe(
    "dc-systems-2026-12-05.json",
  );
});
