import { access, cp, mkdtemp, rename, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { apiURL, modules } from "../src/data/modules.ts";
import { addHeader } from "./docc-header.ts";
import { buildRoot } from "./paths.ts";
import { writeSearchIndex } from "./search.ts";

await access(resolve(buildRoot, "guides/index.html"));
for (const module of modules) {
  await access(resolve(buildRoot, "guides", module.id, "index.html"));
  for (const api of module.api) {
    const entry = module.mode === "merged" ? `${api.path}/index.html` : `${api.path}/documentation/${api.target.toLowerCase()}/index.html`;
    await access(resolve(buildRoot, "api", module.id, entry));
  }
}
const staging = await mkdtemp(resolve(buildRoot, "site-"));
try {
  // Wait for every copy, even after a failure, so that the cleanup below doesn't race with one.
  const copies = await Promise.allSettled(modules.map(async (module) => {
    await cp(resolve(buildRoot, "api", module.id), resolve(staging, module.id), { recursive: true });
    await addHeader(resolve(staging, module.id), module);
  }));
  for (const copy of copies) if (copy.status === "rejected") throw copy.reason;
  // The start page of a DocC archive has no content, so it leads to the reference.
  for (const module of modules.filter((module) => module.mode === "separate")) {
    for (const api of module.api) {
      const url = apiURL(module, api);
      await writeFile(resolve(staging, module.id, api.path, "index.html"), `<!doctype html><title>Redirecting to ${api.target}</title><meta http-equiv="refresh" content="0;url=${url}"><meta name="robots" content="noindex"><link rel="canonical" href="https://modern-swift-dev.github.io${url}"><a href="${url}">${api.target} API reference</a>\n`);
    }
  }
  // Guides replace only intentional landing pages, including Pathways' API overview.
  await cp(resolve(buildRoot, "guides"), staging, { recursive: true });
  await writeFile(resolve(staging, ".nojekyll"), "");
  const pages = await writeSearchIndex(staging, resolve(buildRoot, "guides"), modules);
  await rm(resolve(buildRoot, "site"), { recursive: true, force: true });
  await rename(staging, resolve(buildRoot, "site"));
  console.log(`Assembled ${modules.length} modules with one shared Astro theme and a search index of ${pages} pages`);
} finally {
  await rm(staging, { recursive: true, force: true });
}
