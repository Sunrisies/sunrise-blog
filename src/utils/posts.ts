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

export function getBackendUuid(post: Post): string | undefined {
  return post.data.backendUuid ?? (/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(post.id) ? post.id : undefined);
}

// Build the inverted index once per collection. Keep date order for equal scores.
export function getRelatedPosts(posts: Post[]) {
  const index = new Map<string, Post[]>();
  const keys = (post: Post) => [`category:${post.data.category}`, ...post.data.tags.map(tag => `tag:${tag}`)];
  for (const post of posts) {
    for (const key of keys(post)) {
      if (!index.has(key)) index.set(key, []);
      index.get(key)!.push(post);
    }
  }
  return (post: Post) => {
    const scores = new Map<Post, number>();
    for (const key of keys(post)) {
      for (const other of index.get(key) ?? []) {
        if (other === post) continue;
        scores.set(other, (scores.get(other) ?? 0) + (key.startsWith("tag:") ? 3 : 1));
      }
    }
    return [...scores.keys()].sort((a, b) => scores.get(b)! - scores.get(a)!
      || b.data.pubDate.getTime() - a.data.pubDate.getTime()).slice(0, 4);
  };
}
