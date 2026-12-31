import { execFileSync } from "node:child_process";
import { access, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { buildRoot, root } from "./paths.ts";

const site = resolve(buildRoot, "site");
await access(resolve(site, "index.html"));
const remote = execFileSync("git", ["remote", "get-url", "origin"], { cwd: root, encoding: "utf8" }).trim();
// A separate repository keeps the generated files out of this one.
const repository = resolve(buildRoot, "publish.git");
const git = (...args: string[]) => execFileSync("git", [`--git-dir=${repository}`, `--work-tree=${site}`, ...args], { cwd: site, stdio: "inherit" });

await rm(repository, { recursive: true, force: true });
try {
  git("init", "--quiet", "--initial-branch=gh-pages");
  git("add", "--all", "--force");
  git("commit", "--quiet", "--message", "Publish documentation");
  // The branch only holds the current site, so each publish replaces its single commit.
  git("push", "--force", remote, "gh-pages");
} finally {
  await rm(repository, { recursive: true, force: true });
}
