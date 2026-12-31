import { defineConfig } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import tailwindcss from "@tailwindcss/vite";
import { codeFigure, codeTheme } from "./src/data/code.ts";

export default defineConfig({
  site: "https://modern-swift-dev.github.io",
  base: "/docs",
  outDir: "./.build/guides",
  trailingSlash: "always",
  redirects: {
    "/swift-snapshot-testing/api/customdump/documentation/customdump": "/docs/swift-snapshot-testing/api/moderncustomdump/documentation/moderncustomdump/",
  },
  markdown: {
    shikiConfig: { theme: codeTheme, transformers: [codeFigure] },
    processor: satteri({
      hastPlugins: [{
        // A wide table scrolls on its own, so the keyboard has to reach it.
        name: "focusable-tables",
        element: { filter: ["table"], visit: (table, context) => context.setProperty(table, "tabIndex", 0) },
      }],
    }),
  },
  vite: { plugins: [tailwindcss()] },
});
