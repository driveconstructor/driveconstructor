import { describe, expect, test } from "@jest/globals";
import fs from "fs";
import path from "path";

// The docs render formulas at build time with the katex that rehype-katex
// depends on, but style them with the stylesheet from the project's own katex
// (src/app/docs/layout.tsx). KaTeX changes its HTML and class names between
// 0.x minor versions, so the two copies must be the same version.

const nodeModules = path.join(process.cwd(), "node_modules");

function version(packageDir: string): string {
  return JSON.parse(
    fs.readFileSync(path.join(packageDir, "package.json"), "utf8"),
  ).version;
}

// npm installs rehype-katex's own copy under it only when it differs from the
// top-level one
function rehypeKatexKatexDir(): string {
  const nested = path.join(
    nodeModules,
    "rehype-katex",
    "node_modules",
    "katex",
  );
  return fs.existsSync(nested) ? nested : path.join(nodeModules, "katex");
}

describe("katex", () => {
  test("stylesheet version matches the version rehype-katex renders with", () => {
    expect(version(path.join(nodeModules, "katex"))).toBe(
      version(rehypeKatexKatexDir()),
    );
  });
});
