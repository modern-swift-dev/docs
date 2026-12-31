import assert from "node:assert/strict";
import { test } from "node:test";
import type { DocumentationModule } from "./modules.ts";
import { navigationFor, shortTitle } from "./navigation.ts";

const module: DocumentationModule = { id: "skein-swift", name: "Skein", description: "", category: "Storage", mode: "separate", api: [
  { target: "Skein", path: "api/skein", flags: [] },
] };
const guide = (route: string, title: string, extra = {}) => ({ id: `skein-swift/${route}`, title, ...extra });
const article = (title: string, target = "Skein") => ({ target, title, url: `/${title}/` });

test("labels leave out the module name", () => {
  for (const [title, label] of [
    ["Getting started | Skein", "Getting started"], ["Getting started with Skein", "Getting started"], ["Skein examples", "Examples"],
    ["Migrating to Skein 2 | Skein", "Migrating to Skein 2"], ["Skein API | Documentation", "API"], ["Skein", "Skein"], ["Use Skein in an app", "Use Skein in an app"], ["Use SkeinSwiftUI", "Use SkeinSwiftUI"],
  ]) assert.equal(shortTitle(title, module), label);
});

test("pages without a group appear in a sensible one, and groups keep a fixed order", () => {
  const items = navigationFor(module, [guide("documentation/caching/index", "Caching"), guide("examples/index", "Examples"), guide("index", "Skein")],
    [article("Lifetimes"), article("Bindings"), article("Migrating from 1")]);
  assert.deepEqual(items.map(({ group, label }) => `${group}: ${label}`), [
    "Start: Overview", "Start: Examples", "Learn: Lifetimes", "Learn: Bindings", "Guides: Caching", "Guides: Migrating from 1", "Reference: Skein",
  ]);
});

test("a guide chooses its group and position", () => {
  const items = navigationFor(module, [guide("a/index", "Alpha", { group: "Learn", order: 2 }), guide("b/index", "Beta", { group: "Learn", order: 1 })], []);
  assert.deepEqual(items.map(({ label }) => label), ["Beta", "Alpha", "Skein"]);
});

test("a moved page is not listed", () => {
  const items = navigationFor(module, [guide("index", "Skein"), guide("examples/index", "Examples", { moved: true })], []);
  assert.deepEqual(items.map(({ label }) => label), ["Overview", "Skein"]);
});

test("articles that share a label name their source", () => {
  const items = navigationFor(module, [guide("documentation/getting-started/index", "Getting started")], [article("Getting started"), article("Testing"), article("Testing", "SkeinSwiftUI")]);
  assert.deepEqual(items.map(({ label }) => label), ["Getting started", "Getting started (DocC)", "Testing (Skein)", "Testing (SkeinSwiftUI)", "Skein"]);
});
