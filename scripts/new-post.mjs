import { mkdirSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";

const [title, customSlug, ...extra] = process.argv.slice(2);
if (!title?.trim() || extra.length) {
  console.error('用法：pnpm new "文章标题" [英文短名]');
  process.exit(1);
}

const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai" }).format(new Date());
const slug = customSlug ?? (title.trim().match(/^[a-z0-9 ]+$/i)
  ? title.trim().toLowerCase().replace(/ +/g, "-")
  : `post-${date}-${randomUUID().slice(0, 8)}`);
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug === "page") {
  throw new Error("短名只能使用小写英文、数字和中间连字符，且不能为 page");
}

const file = `src/content/posts/${slug}.md`;
const images = `public/images/posts/${slug}`;
mkdirSync("src/content/posts", { recursive: true });
writeFileSync(file, `---
title: ${JSON.stringify(title.trim())}
description: "请填写文章摘要"
pubDate: ${date}
draft: true
category: "随笔"
tags: []
---

`, { flag: "wx" });
mkdirSync(images, { recursive: true });
console.log(`已创建草稿 ${file}\n图片目录 ${images}\n本地预览 /posts/${slug}/\n发布前填写摘要并将 draft 改为 false。`);
