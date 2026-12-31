import { spawn } from "node:child_process";
import { mkdir, open, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { modules, type DocumentationModule } from "../src/data/modules.ts";
import { buildRoot, root } from "./paths.ts";
import { releaseFor } from "./release.ts";

// Swift builds already use several cores each, so only a few modules build at once.
const concurrentBuilds = 4;
// Fresh clones of the latest releases, so that unreleased work is never published.
const sources = resolve(buildRoot, "publish-sources");
const logs = resolve(buildRoot, "logs");

async function build(module: DocumentationModule): Promise<string> {
  const { tag } = await releaseFor(module.id);
  const log = await open(resolve(logs, `${module.id}.log`), "w");
  const run = (command: string, args: string[]) => new Promise<void>((done, fail) => {
    const child = spawn(command, args, { cwd: root, stdio: ["ignore", log.fd, log.fd], env: { ...process.env, DOCS_SOURCES_ROOT: sources } });
    child.on("error", fail);
    child.on("close", (status) => status === 0 ? done() : fail(new Error(`${command} exited ${status}`)));
  });
  const source = resolve(sources, module.id);
  try {
    await run("git", ["clone", "--depth", "1", "--branch", tag, `https://github.com/modern-swift-dev/${module.id}.git`, source]);
    for (const script of ["prepare-content.ts", "build-api.ts"]) {
      await run(process.execPath, ["--experimental-strip-types", resolve(root, "scripts", script), module.id]);
    }
    return tag;
  } finally {
    await log.close();
    await rm(source, { recursive: true, force: true });
  }
}

for (const directory of ["api", "content", "logs", "publish-sources"]) await rm(resolve(buildRoot, directory), { recursive: true, force: true });
await mkdir(sources, { recursive: true });
await mkdir(logs);

// Modules that build for several platforms take the longest, so they start first.
const waiting = modules.toSorted((a, b) => (b.platforms?.length ?? 1) - (a.platforms?.length ?? 1));
const failed: string[] = [];
await Promise.all(Array.from({ length: concurrentBuilds }, async () => {
  for (let module = waiting.shift(); module; module = waiting.shift()) {
    const start = Date.now();
    try {
      const tag = await build(module);
      console.log(`Built ${module.id} ${tag} in ${Math.round((Date.now() - start) / 1000)} s`);
    } catch (error) {
      failed.push(module.id);
      console.error(`Failed ${module.id}: ${error instanceof Error ? error.message : error}. See ${resolve(logs, `${module.id}.log`)}`);
    }
  }
}));
await rm(sources, { recursive: true, force: true });
if (failed.length) throw new Error(`${failed.length} of ${modules.length} modules failed: ${failed.join(", ")}`);
