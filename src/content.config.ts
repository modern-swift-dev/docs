import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import { factsSchema } from "./data/facts";

const guides = defineCollection({
  loader: glob({
    pattern: "**/*.md",
    base: "./.build/content",
    generateId: ({ entry }) => entry.replace(/\.md$/, ""),
  }),
  schema: z.object({ title: z.string(), description: z.string() }),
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
