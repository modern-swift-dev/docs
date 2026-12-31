import type { ShikiTransformer } from "shiki";

/** The colors of all code blocks. */
export const codeTheme = "github-dark-default";

/** Puts a code block in a figure, with the filename that the guide gives it: ```swift title="Package.swift" */
export const codeFigure: ShikiTransformer = {
  name: "code-figure",
  root(root) {
    const meta = this.options.meta?.__raw?.trim();
    const title = meta ? /^title="([^"]+)"$/.exec(meta)?.[1] : undefined;
    if (meta && !title) throw new Error(`Unknown code block option: ${meta}. Use title="<filename>".`);
    const pre = root.children[0];
    if (pre?.type !== "element") return;
    root.children = [{
      type: "element",
      tagName: "figure",
      properties: { class: "code" },
      children: [
        ...(title ? [{ type: "element" as const, tagName: "figcaption", properties: {}, children: [{ type: "text" as const, value: title }] }] : []),
        pre,
      ],
    }];
  },
};
