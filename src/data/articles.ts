import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { z } from "astro/zod";
import type { DocumentationModule } from "./modules.ts";
import type { Article } from "./navigation.ts";

const nodeSchema = z.object({
  type: z.string(),
  title: z.string(),
  path: z.string().optional(),
  get children(): z.ZodOptional<z.ZodArray<typeof nodeSchema>> { return z.array(nodeSchema).optional(); },
});
type Node = z.infer<typeof nodeSchema>;
const indexSchema = z.object({ interfaceLanguages: z.object({ swift: z.array(nodeSchema) }) });

const flatten = (nodes: Node[]): Node[] => nodes.flatMap((node) => [node, ...flatten(node.children ?? [])]);

/** Whether DocC lists a page as an article. An article that groups others is a collection, and so is a list that DocC generates for a protocol. */
const isArticle = ({ type, title }: Node) => type === "article" || (type === "collection" && !title.endsWith(" Implementations"));

/** The articles of a module's DocC catalogs, in the order of their topics. */
export async function articlesOf(module: DocumentationModule): Promise<Article[]> {
  const articles: Article[] = [];
  for (const api of module.api) {
    const base = module.mode === "merged" ? "" : `/${api.path}`;
    const file = resolve(`.build/api/${module.id}${base}/index/index.json`);
    const index = indexSchema.parse(JSON.parse(await readFile(file, "utf8").catch(() => {
      throw new Error(`Missing API reference: ${file}. Run npm run build:api -- ${module.id}`);
    })));
    const nodes = flatten(index.interfaceLanguages.swift);
    const root = nodes.find((node) => node.type === "module" && node.title === api.target);
    if (!root) throw new Error(`${file}: no module ${api.target}`);
    for (const node of flatten(root.children ?? [])) {
      if (isArticle(node) && node.path) articles.push({ target: api.target, title: node.title, url: `/docs/${module.id}${base}${node.path}/` });
    }
  }
  return articles;
}
