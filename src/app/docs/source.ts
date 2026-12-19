import { loader } from "fumadocs-core/source";
import { defineDocs } from "fumadocs-mdx/macro";

// the docs collection (fumadocs-mdx 16: defined here with the Macro API,
// instead of generated into .source by the postinstall command)
const docs = defineDocs({
  dir: "content/docs",
});

// See https://fumadocs.vercel.app/docs/headless/source-api for more info
export const source = loader({
  // it assigns a URL to your pages
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
});
