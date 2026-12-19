// Independent cross-check against the Markdown files, including drafts.
import { globSync, readFileSync, rmSync } from "node:fs";
import { parse } from "yaml";
import { join } from "node:path";

const directory = "src/content/posts";
const published = [];
const drafts = [];
const titles = new Map();
for (const path of globSync("**/*.md", { cwd: directory })) {
  const slug = path.replace(/\.md$/, "").replaceAll("\\", "/");
  const file = readFileSync(join(directory, path), "utf8");
  const header = file.match(/^\uFEFF?---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\n|$)/);
  if (!header) throw new Error(`Missing frontmatter: ${path}`);
  const data = parse(header[1]);
  if (data.draft === true) {
    drafts.push(slug);
    continue;
  }
  if (data.description === "请填写文章摘要") throw new Error(`${path} 发布前请填写文章摘要`);
  if (titles.has(data.title)) console.warn(`重复标题：${path} 与 ${titles.get(data.title)}`);
  titles.set(data.title, path);
  published.push(slug);
}

if (process.argv.includes("--exclude-drafts")) {
  for (const slug of drafts) {
    if (published.some(p => p.startsWith(slug + "/"))) throw new Error(`草稿与已发布图片目录冲突：${slug}`);
    rmSync(join("dist/images/posts", slug), { recursive: true, force: true });
  }
} else {
  console.log(JSON.stringify({ published, drafts }));
}
