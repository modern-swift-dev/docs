import { z } from "astro/zod";

/** What a module's release says about itself. Content preparation writes these to `module.json`. */
export const factsSchema = z.object({
  version: z.string(),
  releaseDate: z.string(),
  releaseURL: z.url(),
  swift: z.string(),
  /** Supported systems, such as "iOS 18" or "Linux". */
  systems: z.array(z.string()),
  license: z.literal("MIT").optional(),
});

export type ModuleFacts = z.infer<typeof factsSchema>;
