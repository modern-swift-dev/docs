import { readFile, readdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { DocumentationModule } from "../src/data/modules.ts";

// DocC copies this template into a shadow root, so the styles don't leak, and it sets
// data-color-scheme to the reader's choice. Colors match src/styles/global.css.
const header = (module: DocumentationModule) => `<template id="custom-header"><style>
:host { display: block; color-scheme: light dark; }
:host([data-color-scheme=light]) { color-scheme: light; }
:host([data-color-scheme=dark]) { color-scheme: dark; }
nav { display: flex; align-items: center; gap: .75rem; min-height: 3.25rem; padding: 0 1.25rem; border-bottom: 1px solid light-dark(#dce9ee, #263846); background: light-dark(#fff, #111e28); color: light-dark(#172b3d, #e2ebf1); font: 14px/1.4 system-ui, sans-serif; white-space: nowrap; }
a { display: flex; align-items: center; gap: .6rem; color: inherit; text-decoration: none; }
a:hover { color: light-dark(#0369a1, #7dd3fc); }
a:focus-visible { outline: 3px solid light-dark(#0284c7, #38bdf8); outline-offset: 3px; border-radius: .35rem; }
.home { font-weight: 700; }
.mark { display: grid; place-items: center; width: 1.75rem; height: 1.75rem; border-radius: .6rem; background: linear-gradient(135deg, #0369a1, #0f766e); color: #fff; }
.separator { color: light-dark(#526879, #a3b6c4); }
.guides { margin-left: auto; }
@media (max-width: 600px) { .guides { display: none; } }
</style><nav aria-label="Modern Swift"><a class="home" href="/docs/"><span class="mark" aria-hidden="true">M</span>Modern Swift</a><span class="separator" aria-hidden="true">/</span><a href="/docs/${module.id}/">${module.name}</a><a class="guides" href="/docs/${module.id}/documentation/">Documentation</a></nav></template>`;

const body = '<body data-color-scheme="auto">';

/** Adds the site's header to every DocC page in `directory`. */
export async function addHeader(directory: string, module: DocumentationModule): Promise<void> {
  const pages = (await readdir(directory, { recursive: true })).filter((file) => file.endsWith(".html"));
  for (let start = 0; start < pages.length; start += 100) {
    await Promise.all(pages.slice(start, start + 100).map(async (page) => {
      const file = resolve(directory, page);
      const html = await readFile(file, "utf8");
      if (!html.includes(body)) throw new Error(`${file}: DocC's page format has changed, so the header can't be added`);
      await writeFile(file, html.replace(body, () => body + header(module)));
    }));
  }
}
