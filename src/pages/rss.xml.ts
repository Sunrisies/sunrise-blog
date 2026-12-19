import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { marked } from "marked";
import { getPostPath, sortPosts } from "../utils/posts";
import { withBase } from "../utils/url";
import { SITE_AUTHOR, SITE_DESCRIPTION, SITE_OG_IMAGE, SITE_TAGLINE, SITE_TITLE, SITE_URL } from "../consts";

const escapeXml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

const toAbsoluteHtml = (html: string, siteUrl: string) =>
  html
    .replace(/(src|href)="\/(?!\/)/g, `$1="${siteUrl}${withBase("/")}`)
    .replaceAll("]]>", "]]]]><![CDATA[>");

export const GET: APIRoute = async ({ site }) => {
  const posts = sortPosts(await getCollection("posts"));
  const siteUrl = (site?.toString() ?? SITE_URL).replace(/\/$/, "");
  const lastChange = Math.max(0, ...posts.flatMap(({ data }) => [
    data.pubDate.getTime(), data.updatedDate?.getTime() ?? 0,
  ]));
  const items = posts
    .map((post) => {
      const link = `${siteUrl}${withBase(getPostPath(post))}`;
      const bodyHtml = post.body ? String(marked.parse(post.body)) : "";
      const contentHtml =
        toAbsoluteHtml(bodyHtml, siteUrl) ||
        `<p>${escapeXml(post.data.description)}</p>`;
      return `    <item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <pubDate>${post.data.pubDate.toUTCString()}</pubDate>
      <description>${escapeXml(post.data.description)}</description>
      <category>${escapeXml(post.data.tags.join(", "))}</category>
      <content:encoded><![CDATA[${contentHtml}]]></content:encoded>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${SITE_TITLE}</title>
    <link>${siteUrl}${withBase("/")}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>zh-CN</language>
    <managingEditor>${SITE_AUTHOR.email} (${SITE_AUTHOR.name})</managingEditor>
    ${lastChange ? `<lastBuildDate>${new Date(lastChange).toUTCString()}</lastBuildDate>` : ""}
    <image>
      <url>${siteUrl}${withBase(SITE_OG_IMAGE)}</url>
      <title>${SITE_TITLE} | ${SITE_TAGLINE}</title>
      <link>${siteUrl}${withBase("/")}</link>
    </image>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
