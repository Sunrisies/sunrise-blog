import { getCollection } from "astro:content";

export function getPosts() {
  return getCollection("posts", ({ data }) => import.meta.env.DEV || !data.draft);
}
