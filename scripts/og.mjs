// 构建前为每篇文章生成专属 OG 分享图（1200×630），纯本地、无常驻服务、无新依赖。
// sharp(librsvg) 直接把 SVG 栅格化为 PNG，宿主有中文字体即可正确排版；
// 生成失败时页面会按文件存在性回退到默认 og-cover.png。
import { globSync } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { parse } from "yaml";
import sharp from "sharp";

const base = (process.env.BASE_PATH || "/").replace(/\/+$/, "");
const output = "dist/og";
const site = (process.env.SITE_URL || "https://blog.sunrise1024.top").replace(/\/+$/, "");
await mkdir(output, { recursive: true });

const escapeXml = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[ch]);
const wrap = (text, max) => {
  const lines = [];
  let line = "";
  for (const ch of text) {
    if ([...line].length >= max) {
      lines.push(line);
      line = ch;
    } else {
      line += ch;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
};

const card = (title, date, subtitle) => {
  const lines = wrap(title, 17);
  const titleSvg = lines.map((line, i) =>
    `<text x="80" y="${278 + i * 70}" fill="#faf8f3" font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="54" font-weight="600">${escapeXml(line)}</text>`
  ).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#1b1815"/><stop offset="1" stop-color="#0d0d0c"/>
  </linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <circle cx="1080" cy="80" r="260" fill="#dc6b3f" opacity="0.09"/>
  <text x="80" y="100" fill="#f08a5d" font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="26" letter-spacing="4">朝阳的码农札记</text>
  <text x="80" y="152" fill="#9e988e" font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="20">${escapeXml(date)} · ${escapeXml(subtitle)}</text>
  ${titleSvg}
  <text x="80" y="582" fill="#9e988e" font-family="PingFang SC, Microsoft YaHei, sans-serif" font-size="20">${escapeXml(site)}</text>
</svg>`;
};

const dateText = (value) => String(value ?? "").slice(0, 10).replaceAll("-", ".");
let generated = 0;
let skipped = 0;
for (const path of globSync("**/*.md", { cwd: "src/content/posts" })) {
  const slug = path.replace(/\.md$/, "").replaceAll("\\", "/");
  const file = await readFile(join("src/content/posts", path), "utf8");
  const header = file.match(/^\uFEFF?---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\n|$)/);
  if (!header) continue;
  const data = parse(header[1]);
  if (data.draft === true) {
    skipped++;
    continue;
  }
  const svg = card(data.title || slug, dateText(data.pubDate), `${data.category || "技术随笔"}`);
  try {
    await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toFile(join(output, `${slug}.png`));
    generated++;
  } catch (error) {
    console.warn(`[og] ${slug} 生成失败，回退默认图：${error.message}`);
  }
}
console.log(`Generated ${generated} OG images (${skipped} drafts skipped) at ${base}/og/`);
