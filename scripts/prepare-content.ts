import { copyFile, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { basename, dirname, extname, relative, resolve, sep } from "node:path";
import { modules } from "../src/data/modules.ts";
import { moduleFacts } from "./facts.ts";
import { sourceOfGuide } from "./guides.ts";
import { buildRoot, sourceRoot } from "./paths.ts";
import { releaseFor } from "./release.ts";

async function guideFiles(directory: string): Promise<string[]> {
  const files: string[] = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...await guideFiles(path));
    else if (/\.(?:md|png|jpg|webp|svg)$/.test(entry.name)) files.push(path);
  }
  return files.sort();
}

const requested = process.argv[2];
const selected = requested ? modules.filter((module) => module.id === requested) : modules;
if (!selected.length) throw new Error(`Unknown module: ${requested}`);
for (const module of selected) {
  const source = sourceRoot(module.id);
  const guides = resolve(source, "Documentation/Site");
  const destination = resolve(buildRoot, "content", module.id);
  const allFiles = await guideFiles(guides);
  const files = allFiles.filter((file) => file.endsWith(".md"));
  if (!files.includes(resolve(guides, "index.md"))) throw new Error(`Missing overview for ${module.id}`);
  const documents = await Promise.all(files.map(async (path) => ({ path, text: await readFile(path, "utf8") })));
  const release = await releaseFor(module.id);
  const facts = await moduleFacts(module, source, release);
  await rm(destination, { recursive: true, force: true });
  for (const document of documents) {
    let content = document.text;
    for (const match of content.matchAll(/<!--\s*include:\s*(.+?)\s*-->/g)) {
      const file = resolve(source, match[1]);
      if (!file.startsWith(source + sep)) throw new Error(`Include escapes source checkout: ${match[1]}`);
      const sample = await readFile(file, "utf8");
      const included = extname(file) === ".md"
        ? sample.trimEnd()
        : `\`\`\`\`swift title="${basename(file)}"\n${sample.trimEnd()}\n\`\`\`\``;
      content = content.replace(match[0], () => `\n\n${included}\n\n`);
    }
    content = content.replace(/\{\{(version|releaseDate|releaseURL|releaseNotes)\}\}/g, (_match, key: keyof typeof release) => release[key]);
    const editable = sourceOfGuide(document.text, relative(source, document.path));
    content = content.replace(/^---\n/, () => `---\nsource: ${JSON.stringify(editable)}\n`);
    const path = resolve(destination, relative(guides, document.path));
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content);
  }
  for (const image of allFiles.filter((file) => !file.endsWith(".md"))) {
    const path = resolve(destination, relative(guides, image));
    await mkdir(dirname(path), { recursive: true });
    await copyFile(image, path);
  }
  await writeFile(resolve(destination, "module.json"), JSON.stringify(facts));
  console.log(`Prepared ${files.length} guides for ${module.id}`);
}
