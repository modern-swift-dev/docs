import assert from "node:assert/strict";
import { test } from "node:test";
import type { DocumentationModule } from "../src/data/modules.ts";
import { factsFrom } from "./facts.ts";

const module: DocumentationModule = { id: "example", name: "Example", description: "", category: "Storage", mode: "separate", api: [] };
const release = { tag: "1.2.0", version: "1.2.0", releaseDate: "December 24, 2026", releaseURL: "https://example.com", releaseNotes: "" };
const manifest = { toolsVersion: { _version: "6.4.0" }, platforms: [{ platformName: "macos", version: "15.0" }, { platformName: "ios", version: "17.4" }] };

test("facts come from the package, and Linux from the registry", () => {
  const facts = factsFrom({ ...module, linux: true }, manifest, "MIT License\n", release);
  assert.equal(facts.swift, "6.4");
  assert.equal(facts.license, "MIT");
  assert.deepEqual(facts.systems, ["iOS 17.4", "macOS 15", "Linux"]);
});

test("a module can work on fewer platforms than its package declares", () => {
  assert.deepEqual(factsFrom({ ...module, applePlatforms: ["macOS"] }, manifest, undefined, release).systems, ["macOS 15"]);
  assert.throws(() => factsFrom({ ...module, applePlatforms: ["tvOS"] }, manifest, undefined, release), /does not support tvOS/);
});

test("unknown licenses and platforms stop the build", () => {
  assert.throws(() => factsFrom(module, manifest, "Apache License", release), /unknown license/);
  assert.throws(() => factsFrom(module, { ...manifest, platforms: [{ platformName: "driverkit", version: "19.0" }] }, undefined, release), /unknown platform/);
});
