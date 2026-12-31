import assert from "node:assert/strict";
import { test } from "node:test";
import { codeToHtml } from "shiki";
import { codeFigure, codeTheme } from "./code.ts";

const render = (meta?: string) => codeToHtml("let a = 1", { lang: "text", theme: codeTheme, meta: meta ? { __raw: meta } : undefined, transformers: [codeFigure] });

test("a code block shows its filename above the code", async () => {
  assert.match(await render('title="Sources/App.swift"'), /^<figure class="code"><figcaption>Sources\/App\.swift<\/figcaption><pre.*<\/pre><\/figure>$/s);
});

test("a code block without a filename has no bar", async () => {
  assert.match(await render(), /^<figure class="code"><pre/);
});

test("an unknown option fails the build", async () => {
  await assert.rejects(async () => render("titel=App.swift"), /Unknown code block option: titel=App\.swift/);
});
