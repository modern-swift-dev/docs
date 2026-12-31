import { readFile, readdir, stat } from "node:fs/promises";
import { basename, dirname, relative, resolve, sep } from "node:path";

/** Checks the local links of the assembled site in `buildRoot`. */
export async function checkLinks(buildRoot: string): Promise<{ count: number; failures: string[] }> {
  const site = resolve(buildRoot, "site");
  const failures: string[] = [];
  let count = 0;
  const checked = new Map<string, boolean>();
  const guideIDs = new Map<string, Set<string>>();

  async function collectGuideIDs(directory: string): Promise<void> {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const file = resolve(directory, entry.name);
      if (entry.isDirectory()) { await collectGuideIDs(file); continue; }
      if (!entry.name.endsWith(".html")) continue;
      const html = await readFile(file, "utf8");
      const ids = [...html.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map((match) => match[1]);
      if (ids.length !== new Set(ids).size) failures.push(`${relative(buildRoot, file)}: duplicate heading IDs`);
      guideIDs.set(resolve(site, relative(resolve(buildRoot, "guides"), file)), new Set(ids));
    }
  }

  // DocC serves the same page everywhere and loads its content from a data file.
  // Without that file, the page says that it can't be found.
  async function hasDocumentation(file: string): Promise<boolean> {
    if (basename(file) !== "index.html" || !file.startsWith(site + sep)) return true;
    const base = /<script>var baseUrl = "\/docs\/([^"]*)"<\/script>/.exec(await readFile(file, "utf8"))?.[1];
    if (base === undefined) return true;
    const archive = resolve(site, base);
    return (await stat(`${resolve(archive, "data", relative(archive, dirname(file)))}.json`)).isFile();
  }

  async function exists(path: string): Promise<boolean> {
    if (checked.has(path)) return checked.get(path)!;
    let valid = false;
    try {
      const file = (await stat(path)).isDirectory() ? resolve(path, "index.html") : path;
      valid = (await stat(file)).isFile() && await hasDocumentation(file);
    } catch { /* Report absent targets below. */ }
    checked.set(path, valid);
    return valid;
  }

  async function check(directory: string): Promise<void> {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const file = resolve(directory, entry.name);
      if (entry.isDirectory()) { await check(file); continue; }
      if (!entry.name.endsWith(".html")) continue;
      count++;
      const html = await readFile(file, "utf8");
      const page = new URL(`/docs/${relative(site, file).split(sep).join("/")}`, "https://modern-swift-dev.github.io");
      for (const match of html.matchAll(/\b(?:href|src|poster)\s*=\s*["']([^"']+)["']/gi)) {
        const value = match[1].replaceAll("&amp;", "&");
        if (/^(?:data:|mailto:|tel:|javascript:)/i.test(value)) continue;
        const url = new URL(value, page);
        if (url.origin !== page.origin) continue;
        if (!url.pathname.startsWith("/docs/")) { failures.push(`${relative(site, file)}: outside documentation base: ${value}`); continue; }
        const target = resolve(site, decodeURIComponent(url.pathname.slice("/docs/".length)));
        if (!target.startsWith(site + sep) && target !== site || !await exists(target)) failures.push(`${relative(site, file)}: ${value}`);
        const ids = guideIDs.get(target) ?? guideIDs.get(resolve(target, "index.html"));
        if (ids && url.hash && !ids.has(decodeURIComponent(url.hash.slice(1)))) failures.push(`${relative(site, file)}: missing guide anchor ${value}`);
      }
    }
  }

  await collectGuideIDs(resolve(buildRoot, "guides"));
  await check(site);
  return { count, failures };
}
