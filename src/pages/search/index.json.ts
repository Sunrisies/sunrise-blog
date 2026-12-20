import { getPosts } from "../../utils/collection";
import { formatIsoDate } from "../../utils/date";
import { getPostPath, getReadingTime, sortPosts } from "../../utils/posts";
import { withBase } from "../../utils/url";

export async function GET() {
  const allPosts = sortPosts(await getPosts());
  const plainText = (markdown: string) =>
    markdown
      .replace(/^[ \t]*(?:[-*+]|\d+[.)])\s+/gm, "")
      .replace(/^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\1\s*$/gm, " ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/!\[[^\]]*\]\[[^\]]*\]/g, " ")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]*)\]\[[^\]]*\]/g, "$1")
      .replace(/^[ \t]*\[[^\]]+\]:\s*\S+.*$/gm, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/^[ \t]*#{1,6}\s+/gm, "")
      .replace(/^[ \t]*>\s?/gm, "")
      .replace(/^\s*\|?(?:\s*:?-+:?\s*\|)+\s*$/gm, " ")
      .replace(/\|/g, " ")
      .replace(/^[ \t]*(?:[-*_]\s*){3,}$/gm, " ")
      .replace(/`([^`]*)`/g, "$1")
      .replace(/\*{2,}([^*\n]+?)\*{2,}/g, "$1")
      .replace(/\*{2,}/g, "")
      .replace(/(\*\*|__)(.+?)\1/g, "$2")
      .replace(/~~(.+?)~~/g, "$1")
      .replace(/(^|[^\w*])\*(?!\s)([^*]+?)\*(?!\w)/g, "$1$2")
      .replace(/(^|[^\w_])_(?!\s)([^_]+?)_(?!\w)/g, "$1$2")
      .replace(/`/g, "")
      .replace(/\\([\\`*_{}[\]()#+\-.!])/g, "$1")
      .replace(/&nbsp;/gi, " ")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/&amp;/gi, "&")
      .replace(/\s+/g, " ")
      .trim();

  const index = allPosts.map((post) => ({
    t: post.data.title,
    d: post.data.description,
    c: post.data.category,
    tags: post.data.tags,
    date: formatIsoDate(post.data.pubDate),
    rt: getReadingTime(post),
    u: withBase(getPostPath(post)),
    x: plainText(post.body ?? ""),
  }));
  return Response.json(index);
}
