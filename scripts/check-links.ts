import { checkLinks } from "./links.ts";
import { buildRoot } from "./paths.ts";

const { count, failures } = await checkLinks(buildRoot);
if (failures.length) throw new Error(`${failures.length} broken local links:\n${failures.slice(0, 40).join("\n")}`);
console.log(`Checked local links in ${count} HTML files`);
