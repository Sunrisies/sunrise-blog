import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const posts = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/posts" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.string().default("随笔"),
    tags: z.array(z.string()).default([]),
    author: z.string().optional(),
    cover: z.string().optional(),
    readingTime: z.number().optional(),
  }),
});

export const collections = { posts };
