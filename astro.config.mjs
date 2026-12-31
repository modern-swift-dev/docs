import { defineConfig } from "astro/config";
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
  markdown: { shikiConfig: { theme: codeTheme, transformers: [codeFigure] } },
  vite: { plugins: [tailwindcss()] },
});
