import { describe, expect, test } from "@jest/globals";
import fs from "fs";
import path from "path";

// The docs render formulas at build time with the katex that rehype-katex
// depends on, but style them with the stylesheet from the project's own katex
// (src/app/docs/layout.tsx). KaTeX changes its HTML and class names between
// 0.x minor versions, so the two copies must be the same version.

function version(packageDir: string): string {
  return JSON.parse(
    fs.readFileSync(path.join(packageDir, "package.json"), "utf8"),
  ).version;
}

// resolve the way Node does, so the result follows wherever npm installed
// each copy
function katexDirFrom(fromDir: string): string {
  return path.dirname(
    require.resolve("katex/package.json", { paths: [fromDir] }),
  );
}

// rehype-katex exports only its entry point, which is at its package root
const rehypeKatexDir = path.dirname(require.resolve("rehype-katex"));

describe("katex", () => {
  test("stylesheet version matches the version rehype-katex renders with", () => {
    expect(version(katexDirFrom(__dirname))).toBe(
      version(katexDirFrom(rehypeKatexDir)),
    );
  });
});
