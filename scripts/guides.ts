/** The file to edit to change a guide: the included Markdown file when the guide has no text of its own. */
export function sourceOfGuide(text: string, path: string): string {
  const body = text.replace(/^---\n.*?\n---\n/s, "").trim();
  return /^<!--\s*include:\s*(\S+\.md)\s*-->$/.exec(body)?.[1] ?? path;
}
