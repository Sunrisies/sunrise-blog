import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const posts = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/posts" }),
  schema: z.object({
    draft: z.boolean().default(false),
    backendUuid: z.uuid().optional(),
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.string().trim().min(1).default("随笔"),
    tags: z.array(z.string().trim().min(1)).refine(tags => new Set(tags).size === tags.length, "标签重复").default([]),
    author: z.string().trim().min(1).optional(),
    cover: z.string().trim().min(1).optional(),
    readingTime: z.number().positive().optional(),
  }),
});

export const collections = { posts };
