import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { promisify } from "node:util";
import { z } from "astro/zod";
import type { ModuleFacts } from "../src/data/facts.ts";
import type { ApplePlatform, DocumentationModule } from "../src/data/modules.ts";
import type { Release } from "./release.ts";

const manifestSchema = z.object({
  toolsVersion: z.object({ _version: z.string() }),
  platforms: z.array(z.object({ platformName: z.string(), version: z.string() })),
});

/** The names of the platforms in a package manifest, in the order in which the site shows them. */
const manifestNames: Record<ApplePlatform, string> = {
  iOS: "ios", macOS: "macos", "Mac Catalyst": "maccatalyst", tvOS: "tvos", watchOS: "watchos", visionOS: "visionos",
};
const applePlatforms = Object.keys(manifestNames) as ApplePlatform[];

const shortVersion = (version: string) => version.replace(/(\.0)+$/, "");

export function factsFrom(module: DocumentationModule, manifest: unknown, license: string | undefined, release: Release): ModuleFacts {
  const { toolsVersion, platforms } = manifestSchema.parse(manifest);
  const apple = platforms.map(({ platformName, version }) => {
    const name = applePlatforms.find((name) => manifestNames[name] === platformName);
    if (!name) throw new Error(`${module.id}: unknown platform ${platformName}`);
    return { name, version: shortVersion(version) };
  }).sort((left, right) => applePlatforms.indexOf(left.name) - applePlatforms.indexOf(right.name));
  for (const name of module.applePlatforms ?? []) {
    if (!apple.some((platform) => platform.name === name)) throw new Error(`${module.id}: the package does not support ${name}`);
  }
  if (license !== undefined && !/^(?:The )?MIT License/.test(license)) throw new Error(`${module.id}: unknown license`);
  return {
    version: release.version,
    releaseDate: release.releaseDate,
    releaseURL: release.releaseURL,
    swift: toolsVersion._version.replace(/\.0$/, ""),
    systems: [
      ...apple.filter(({ name }) => module.applePlatforms?.includes(name) ?? true).map(({ name, version }) => `${name} ${version}`),
      ...(module.linux ? ["Linux"] : []),
    ],
    license: license === undefined ? undefined : "MIT",
  };
}

export async function moduleFacts(module: DocumentationModule, source: string, release: Release): Promise<ModuleFacts> {
  const { stdout } = await promisify(execFile)("swift", ["package", "dump-package"], { cwd: source, maxBuffer: 16 * 1024 * 1024 });
  const license = resolve(source, "LICENSE");
  return factsFrom(module, JSON.parse(stdout), existsSync(license) ? await readFile(license, "utf8") : undefined, release);
}
