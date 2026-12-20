// Sitemap <lastmod>：从 Markdown frontmatter 读取文章日期（北京时间日历日口径），
// 同时给站点其它页面一个稳定值（当前构建日的北京时间零点）。
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const SHANGHAI = "Asia/Shanghai";
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: SHANGHAI, year: "numeric", month: "2-digit", day: "2-digit",
});
const isoDate = (value) => {
  const parts = dateFormatter.formatToParts(new Date(value));
  const part = (type) => parts.find((p) => p.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
};

/** 文章 URL（不含 base）→ lastmod Date（北京时间日历日 = UTC 当天零点） */
export function readPostLastmods(base = "/") {
  const map = new Map();
  const dir = "src/content/posts";
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".md"))) {
    const text = readFileSync(join(dir, file), "utf8");
    const header = text.match(/^\uFEFF?---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\n|$)/);
    if (!header) continue;
    const data = parse(header[1]);
    if (data.draft === true || !data.pubDate) continue;
    const date = isoDate(data.updatedDate ?? data.pubDate);
    const slug = file.replace(/\.md$/, "");
    map.set(`${base.replace(/\/$/, "")}/posts/${slug}/`, new Date(`${date}T00:00:00Z`));
  }
  return map;
}
