import { apiURL, type APIReference, type DocumentationModule } from "./modules.ts";

export const sidebarGroups = ["Start", "Learn", "Guides", "Reference"] as const;
export type SidebarGroup = (typeof sidebarGroups)[number];

/** A page written in Markdown. `id` is its route with the module, such as `skein-swift/examples/index`. */
export interface GuidePage { id: string; title: string; group?: SidebarGroup; order?: number; moved?: true; }

/** An article of a DocC catalog. */
export interface Article { target: string; title: string; url: string; }

export interface NavigationItem { label: string; url: string; group: SidebarGroup; kind: "guide" | "docc"; }

const startRoutes = ["index", "documentation/getting-started/index", "documentation/index", "examples/index"];

export const guideURL = (id: string) => `/docs/${id.replace(/\/index$/, "")}/`;

/** The title without a module name at its start or end, which the sidebar already shows. */
export function shortTitle(title: string, module: DocumentationModule): string {
  const name = module.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const short = title
    .replace(new RegExp(`\\s*[|·]\\s*(?:${name}|Documentation)$`, "i"), "")
    .replace(new RegExp(`^${name}\\s+|\\s+(?:with|for)\\s+${name}$`, "i"), "")
    .trim();
  return short ? short[0].toUpperCase() + short.slice(1) : title;
}

function groupOfGuide(route: string, module: DocumentationModule): SidebarGroup {
  if (startRoutes.includes(route)) return "Start";
  return module.api.some((api) => route === `${api.path}/index`) ? "Reference" : "Guides";
}

function groupOfArticle(title: string): SidebarGroup {
  if (/^getting started/i.test(title)) return "Start";
  return /migrat/i.test(title) ? "Guides" : "Learn";
}

/** All pages of a module in sidebar order, except moved ones: guides of a group first, then its articles in the order of their catalog. */
export function navigationFor(module: DocumentationModule, guides: GuidePage[], articles: Article[]): NavigationItem[] {
  const pages = guides.filter((guide) => !guide.moved).map((guide) => {
    const route = guide.id.slice(module.id.length + 1);
    const start = startRoutes.indexOf(route);
    return {
      label: route === "index" ? "Overview" : shortTitle(guide.title, module),
      url: guideURL(guide.id),
      group: guide.group ?? groupOfGuide(route, module),
      kind: "guide" as const,
      order: guide.order ?? (start < 0 ? Infinity : start),
    };
  }).sort((left, right) => (left.order === right.order ? left.label.localeCompare(right.label) : left.order - right.order));

  const named = articles.map((article) => ({ ...article, label: shortTitle(article.title, module) }));
  const labelFor = ({ label, target }: { label: string; target: string }) => {
    if (pages.some((page) => page.label === label)) return `${label} (DocC)`;
    return named.filter((article) => article.label === label).length > 1 ? `${label} (${target})` : label;
  };
  const items: NavigationItem[] = [
    ...pages.map(({ order: _, ...page }) => page),
    ...named.map((article) => ({
      label: labelFor(article),
      url: article.url,
      group: groupOfArticle(article.title),
      kind: "docc" as const,
    })),
    ...module.api.map((api: APIReference) => ({ label: api.target, url: apiURL(module, api), group: "Reference" as const, kind: "docc" as const })),
  ];
  return sidebarGroups.flatMap((group) => items.filter((item) => item.group === group));
}
