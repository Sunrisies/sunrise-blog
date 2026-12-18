import type { CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"posts">;

export function sortPosts(posts: Post[]): Post[] {
  return [...posts].sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

export function calculateReadingTime(body?: string): number {
  const text = (body ?? "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/[#>*_\-]/g, " ");
  const chineseCount = (text.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const englishCount = (text.replace(/[\u4e00-\u9fff]/g, " ").match(/[A-Za-z0-9]+/g) ?? []).length;
  const minutes = Math.ceil((chineseCount + englishCount * 1.5) / 300);
  return Math.max(1, minutes);
}

export function getReadingTime(post: Post): number {
  return post.data.readingTime ?? calculateReadingTime(post.body);
}

export function getPostPath(post: Post): string {
  return `/posts/${post.id}/`;
}
