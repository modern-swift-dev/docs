import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { test } from "node:test";
import { checkLinks } from "./links.ts";

test("links to DocC pages need documentation behind them", async (t) => {
  const root = await mkdtemp(resolve(tmpdir(), "docs-links-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const write = async (path: string, content: string) => {
    await mkdir(dirname(resolve(root, path)), { recursive: true });
    await writeFile(resolve(root, path), content);
  };
  const shell = '<title>Documentation</title><script>var baseUrl = "/docs/example/api/"</script>';
  const guide = '<h1 id="top">Guide</h1><a href="/docs/example/api/documentation/example/">Good</a><a href="/docs/example/api/">Dead</a><a href="/docs/missing/">Missing</a>';
  for (const directory of ["guides", "site"]) await write(`${directory}/index.html`, guide);
  await write("site/example/api/index.html", shell);
  await write("site/example/api/documentation/example/index.html", shell);
  await write("site/example/api/data/documentation/example.json", "{}");

  const { failures } = await checkLinks(root);
  assert.deepEqual(failures, ["index.html: /docs/example/api/", "index.html: /docs/missing/"]);
});
