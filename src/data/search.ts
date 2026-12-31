/** Part of what Pagefind returns for a result. */
export interface SearchResult { url: string; excerpt: string; meta: { title: string; module: string; kind: string }; }

/** Moves results whose title or last name part equals the query to the front, and keeps the order otherwise. */
export function exactFirst(results: SearchResult[], query: string): SearchResult[] {
  const wanted = query.trim().toLowerCase();
  const distance = ({ meta: { title } }: SearchResult) => {
    const name = title.toLowerCase();
    if (name === wanted) return 0;
    const base = name.replace(/\(.*$/, "");
    return base === wanted || base.split(".").at(-1) === wanted ? 1 : 2;
  };
  return results.toSorted((left, right) => distance(left) - distance(right));
}
