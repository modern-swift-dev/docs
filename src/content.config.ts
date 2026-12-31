import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import { factsSchema } from "./data/facts";
import { sidebarGroups } from "./data/navigation";

const guides = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./.build/content",
    generateId: ({ entry }) => entry.replace(/\.md$/, ""),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    group: z.enum(sidebarGroups).optional(),
    order: z.number().optional(),
    /** The content is on other pages now. The page only keeps its address and anchors. */
    moved: z.literal(true).optional(),
    /** The file to edit, in the module's repository. Content preparation adds it. */
    source: z.string(),
  }).strict(),
});

const facts = defineCollection({
  loader: glob({
    pattern: "*/module.json",
    base: "./.build/content",
    generateId: ({ entry }) => entry.replace(/\/module\.json$/, ""),
  }),
  schema: factsSchema,
});

export const collections = { guides, facts };
