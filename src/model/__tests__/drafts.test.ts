import { beforeEach, expect, test } from "@jest/globals";
import { buildSystem, getDraft, getDrafts, saveSystem } from "../store";
import { getModel } from "../system";

beforeEach(() => localStorage.clear());

test("a fresh draft is not listed", () => {
  saveSystem(buildSystem(getModel("pump-fc")));
  expect(getDrafts()).toEqual([]);
  expect(getDraft("pump-fc")).toBeNull();
});

test("a draft with changed inputs is listed", () => {
  const draft = buildSystem(getModel("pump-fc"));
  const input = draft.input as Record<string, Record<string, unknown>>;
  saveSystem({
    ...draft,
    input: { ...input, pump: { ...input.pump, head: 150 } },
  } as typeof draft);
  expect(getDrafts().map((d) => d.kind)).toEqual(["pump-fc"]);
  expect(getDraft("pump-fc")?.input.pump?.head).toBe(150);
});

test("a draft this version cannot read is skipped", () => {
  localStorage.setItem("dc-v1.system.draft_old-kind", '{"kind":"old-kind"}');
  localStorage.setItem("dc-v1.system.draft_pump-fc", "not json");
  expect(getDrafts()).toEqual([]);
  expect(getDraft("pump-fc")).toBeNull();
});
