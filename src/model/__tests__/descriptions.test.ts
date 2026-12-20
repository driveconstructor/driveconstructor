import { expect, test } from "@jest/globals";
import { renderToStaticMarkup } from "react-dom/server";
import { getModel, getSystemKinds } from "../system";

test("a topology's text mentions a gearbox's or transformer's purpose only if it has one", () => {
  for (const { kind } of getSystemKinds()) {
    const { description, input } = getModel(kind);
    const text = renderToStaticMarkup(description);
    expect({
      kind,
      gearbox: text.includes("too low rated speed"),
      transformer: text.includes("transformer is used"),
    }).toEqual({
      kind,
      gearbox: "gearbox" in input,
      transformer: "trafo" in input,
    });
  }
});
