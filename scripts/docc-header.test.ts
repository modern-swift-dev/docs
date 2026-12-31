import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { modules } from "../src/data/modules.ts";
import { addHeader } from "./docc-header.ts";

test("every DocC page gets a header that links to its module and the home page", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "docc-header-"));
  context.after(() => rm(root, { recursive: true }));
  await mkdir(join(root, "documentation/skein"), { recursive: true });
  const files = [join(root, "index.html"), join(root, "documentation/skein/index.html")];
  for (const file of files) await writeFile(file, '<body data-color-scheme="auto"><div id="app"></div></body>');
  await addHeader(root, modules.find(({ id }) => id === "skein-swift")!);
  for (const file of files) {
    assert.match(await readFile(file, "utf8"), /<body data-color-scheme="auto"><template id="custom-header">.*href="\/docs\/".*href="\/docs\/skein-swift\/".*<\/template><div id="app">/s);
  }
});

test("an unknown page format stops the build", async (context) => {
  const root = await mkdtemp(join(tmpdir(), "docc-header-"));
  context.after(() => rm(root, { recursive: true }));
  await writeFile(join(root, "index.html"), "<body>");
  await assert.rejects(addHeader(root, modules[0]), /page format has changed/);
});
