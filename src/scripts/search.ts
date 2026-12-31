import { exactFirst, type SearchResult } from "../data/search";

interface Pagefind {
  options(options: { baseUrl: string }): Promise<void>;
  search(query: string, options: { filters: object }): Promise<{ results: { data(): Promise<SearchResult> }[] }>;
}

const dialog = document.querySelector<HTMLDialogElement>("#site-search")!;
const input = document.querySelector<HTMLInputElement>("#search-input")!;
const status = document.querySelector<HTMLElement>("#search-status")!;
const results = document.querySelector<HTMLElement>("#search-results")!;
const { module, moduleName } = dialog.dataset;

// Assembly writes the index after Astro, so the address can't be a normal import.
const address = "/docs/pagefind/pagefind.js";
let loaded: Promise<Pagefind> | undefined;
const load = () => loaded ??= import(/* @vite-ignore */ address).then(async (pagefind: Pagefind) => {
  await pagefind.options({ baseUrl: "/docs/" });
  return pagefind;
}).catch((error) => { loaded = undefined; throw error; });

async function find(query: string, filters: object, limit: number): Promise<SearchResult[]> {
  const found = await (await load()).search(query, { filters });
  return exactFirst(await Promise.all(found.results.slice(0, 30).map((result) => result.data())), query).slice(0, limit);
}

function section(title: string, found: SearchResult[]): HTMLElement[] {
  if (!found.length) return [];
  const heading = document.createElement("h2");
  heading.textContent = title;
  const list = document.createElement("ul");
  for (const { url, excerpt, meta } of found) {
    const link = document.createElement("a");
    link.href = url;
    const name = document.createElement("strong");
    name.textContent = meta.title;
    const source = document.createElement("span");
    source.textContent = `${meta.module} · ${meta.kind}`;
    const text = document.createElement("p");
    // Pagefind escapes the text and adds only <mark> elements.
    text.innerHTML = excerpt;
    link.append(name, source, text);
    const item = document.createElement("li");
    item.append(link);
    list.append(item);
  }
  return [heading, list];
}

let latest = 0;
async function search(): Promise<void> {
  const query = input.value.trim();
  const current = ++latest;
  if (!query) { results.replaceChildren(); status.textContent = ""; return; }
  try {
    const [own, others] = await Promise.all([
      module ? find(query, { module }, 8) : [],
      find(query, module ? { not: { module } } : {}, module ? 8 : 16),
    ]);
    if (current !== latest) return;
    results.replaceChildren(...section(`In ${moduleName}`, own), ...section(module ? "Other modules" : "All modules", others));
    const count = own.length + others.length;
    status.textContent = count > 1 ? `Top ${count} results` : count ? "1 result" : `No results for “${query}”`;
  } catch {
    if (current !== latest) return;
    results.replaceChildren();
    status.textContent = "Search could not load. Check your connection and try again.";
  }
}

const open = () => { dialog.showModal(); input.select(); };
let delay: ReturnType<typeof setTimeout> | undefined;
input.addEventListener("input", () => { clearTimeout(delay); delay = setTimeout(search, 150); });
input.addEventListener("keydown", (event) => {
  // Enter would submit the form, which closes the dialog. It opens the first result instead.
  if (event.key !== "Enter") return;
  event.preventDefault();
  // The results can still be those of the text before the last keys.
  clearTimeout(delay);
  void search().then(() => results.querySelector("a")?.click());
});
document.querySelector("#search-button")?.addEventListener("click", open);
dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener("keydown", (event) => {
  const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
  if (!step) return;
  event.preventDefault();
  const stops = [input, ...results.querySelectorAll("a")];
  stops[Math.max(0, Math.min(stops.length - 1, stops.indexOf(document.activeElement as HTMLAnchorElement) + step))].focus();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || dialog.open) return;
  if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable]")) return;
  event.preventDefault();
  open();
});
