import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const projects = defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
    schema: z.object({
        title: z.string(),
        tecnologies: z.object({
            normal: z.array(z.string()),
            important: z.array(z.string())
        }),
        repoUrl: z.string(),
        demo: z.string().optional(),
    })
})

export const collections = {projects}
