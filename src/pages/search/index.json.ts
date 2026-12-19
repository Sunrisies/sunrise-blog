import { getCollection } from "astro:content";
import { getPostPath, getReadingTime, sortPosts } from "../../utils/posts";
import { withBase } from "../../utils/url";

export async function GET() {
  const allPosts = sortPosts(await getCollection("posts"));
  const plainText = (markdown: string) =>
    markdown
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\s+/g, " ")
      .trim();

  const index = allPosts.map((post) => ({
    t: post.data.title,
    d: post.data.description,
    c: post.data.category,
    tags: post.data.tags,
    date: post.data.pubDate.toISOString().slice(0, 10),
    rt: getReadingTime(post),
    u: withBase(getPostPath(post)),
    x: plainText(post.body ?? ""),
  }));
  return Response.json(index);
}
