import assert from "node:assert/strict";
import { test } from "node:test";
import { sourceOfGuide } from "./guides.ts";

const front = '---\ntitle: "A"\n---\n\n';
const path = "Documentation/Site/a/index.md";

test("a guide that only includes a Markdown file is edited in that file", () => {
  assert.equal(sourceOfGuide(`${front}<!-- include: docs/a.md -->\n`, path), "docs/a.md");
});

test("a guide with text of its own is edited in place", () => {
  assert.equal(sourceOfGuide(`${front}# A\n\n<!-- include: docs/a.md -->\n`, path), path);
  assert.equal(sourceOfGuide(`${front}<!-- include: Examples/main.swift -->\n`, path), path);
});
