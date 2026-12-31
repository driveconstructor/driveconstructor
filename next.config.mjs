import { createMDX } from "fumadocs-mdx/next";

// The build time, set once: Next.js loads this file in several processes, and
// the page and /version.json must show the same time (NewVersionNote). The
// processes it starts inherit the variable.
process.env.DC_BUILD_AT ??= new Date().toISOString();

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  basePath: "",
  distDir: "out",
  // Do not let `next dev` create AGENTS.md: CLAUDE.md is written by hand, and
  // Dependabot reports security updates.
  agentRules: false,
  experimental: { agentUpgrade: false },
  env: {
    build_at: process.env.DC_BUILD_AT,
  },
};

const withMDX = createMDX();

export default withMDX(nextConfig);
