import { readFile, readdir } from "node:fs/promises";
import { dirname, relative, resolve } from "node:path";
import { z } from "astro/zod";
import { close, createIndex } from "pagefind";
import type { DocumentationModule } from "../src/data/modules.ts";

const pageSchema = z.object({
  identifier: z.object({ url: z.string() }),
  metadata: z.object({ title: z.string(), role: z.string(), roleHeading: z.string().optional(), externalID: z.string().optional() }),
  hierarchy: z.object({ paths: z.array(z.array(z.string())) }).optional(),
  abstract: z.unknown().optional(),
  primaryContentSections: z.array(z.looseObject({ kind: z.string() })).optional(),
  references: z.record(z.string(), z.looseObject({ title: z.string().optional() })).optional(),
});
type Page = z.infer<typeof pageSchema>;

export interface APIRecord { title: string; kind: string; content: string; }

/** What search finds of a DocC page, or nothing if DocC generated the page for inherited members. */
export function recordOf(data: unknown): APIRecord | undefined {
  const page = pageSchema.parse(data);
  const { title, role, roleHeading, externalID } = page.metadata;
  const sections = page.primaryContentSections?.filter((section) => section.kind === "content") ?? [];
  if (externalID?.includes("::SYNTHESIZED::") || (role === "collectionGroup" && title.endsWith(" Implementations"))) return undefined;
  // The first parent is the module, which a result shows by itself. A nested type's title already has its parents.
  const parent = page.references?.[page.hierarchy?.paths[0]?.slice(1).at(-1) ?? ""]?.title;
  return {
    title: role === "symbol" && parent && !title.startsWith(`${parent}.`) ? `${parent}.${title}` : title,
    kind: roleHeading ?? "API",
    content: [title, ...textOf([page.abstract, sections], page)].join(" "),
  };
}

function textOf(node: unknown, page: Page): string[] {
  if (Array.isArray(node)) return node.flatMap((child) => textOf(child, page));
  if (typeof node !== "object" || node === null) return [];
  const { type, text, code, identifier, ...rest } = node as Record<string, unknown>;
  if (type === "reference" && typeof identifier === "string") return [page.references?.[identifier]?.title ?? ""];
  const own = [text, ...(Array.isArray(code) ? code : [code])].filter((value) => typeof value === "string");
  return [...own, ...Object.values(rest).flatMap((child) => textOf(child, page))];
}

/** Writes the search index of all guides and API references in `site` to its `pagefind` folder. */
export async function writeSearchIndex(site: string, guides: string, modules: DocumentationModule[]): Promise<number> {
  const { index, errors } = await createIndex({ forceLanguage: "en" });
  const check = (failures: string[]) => { if (failures.length) throw new Error(`Search index: ${failures.join(", ")}`); };
  check(errors);
  if (!index) throw new Error("Search index: Pagefind did not start");
  try {
    let count = 0;
    for (const file of (await readdir(guides, { recursive: true })).filter((file) => file.endsWith("index.html"))) {
      const content = await readFile(resolve(guides, file), "utf8");
      if (!content.includes("data-pagefind-body")) continue;
      check((await index.addHTMLFile({ url: `/${dirname(file)}/`, content })).errors);
      count++;
    }
    for (const module of modules) {
      const archives = module.mode === "merged" ? [""] : module.api.map((api) => api.path);
      for (const archive of archives.map((path) => resolve(site, module.id, path))) {
        const data = resolve(archive, "data");
        const files = (await readdir(data, { recursive: true })).filter((file) => file.endsWith(".json"));
        for (const file of files) {
          const record = recordOf(JSON.parse(await readFile(resolve(data, file), "utf8")));
          if (!record) continue;
          check((await index.addCustomRecord({
            url: `/${relative(site, resolve(archive, file.replace(/\.json$/, "")))}/`,
            content: record.content,
            language: "en",
            meta: { title: record.title, module: module.name, kind: record.kind },
            filters: { module: [module.id] },
          })).errors);
          count++;
        }
      }
    }
    check((await index.writeFiles({ outputPath: resolve(site, "pagefind") })).errors);
    return count;
  } finally {
    await close();
  }
}
