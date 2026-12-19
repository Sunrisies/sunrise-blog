# 写文章指南

## 1. 新建文章

在 `src/content/posts/` 下新建一个 `.md` 文件：

```text
src/content/posts/my-new-article.md
```

文件名就是文章 URL 的 slug，建议使用小写英文和连字符，例如：

```text
react-video-player.md  →  /posts/react-video-player/
```

## 2. Frontmatter 模板

复制下面的模板到文章最顶部：

```md
---
title: "文章标题"
description: "文章摘要，会显示在文章列表中，也会用于 SEO 描述。"
pubDate: 2026-08-18
category: "前端工程"
tags: ["React", "TypeScript", "组件库"]
# readingTime: 8
---

正文从这里开始，使用 Markdown 编写。
```

字段说明：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 文章标题 |
| `description` | 是 | 文章摘要 |
| `pubDate` | 是 | 发布日期，格式 `YYYY-MM-DD` |
| `category` | 否 | 文章分类，默认 `随笔` |
| `tags` | 否 | 标签数组，可自动生成标签页和标签筛选页 |
| `readingTime` | 否 | 预计阅读时间（分钟）；不写时按正文自动估算 |

`readingTime` 可以不写。系统会根据中文字符和英文单词数量自动估算，至少为 1 分钟；
如果希望固定显示时间，再手写 `readingTime: 8` 即可。

## 3. 正文写法

正文就是标准 Markdown：

```md
## 二级标题

普通段落文字。

- 列表项一
- 列表项二

> 引用内容

```ts
const hello = "world";
```

行内代码使用 \`code\`。
```

图片放到 `public/images/posts/文章slug/`，正文中这样引用：

```md
![图片说明](/images/posts/my-new-article/cover.png)
```

## 4. 预览与发布

本地预览：

```bash
pnpm install
pnpm dev
```

本地检查与构建：

```bash
pnpm check
pnpm build
```

发布文章：

```bash
git add .
git commit -m "post: 新文章标题"
git push
```

推送到 `main` 后，GitHub Actions 会自动执行：

1. 安装依赖
2. 运行 `pnpm run check`
3. 运行 `pnpm run build`（`SITE_URL` 默认 `https://blog.sunrise1024.top`）
4. rsync 同步 `dist/` 到服务器 `/home/docker/caddy/www/sunrise-blog` 并原子切换目录
5. 校验线上首页返回 200

部署目标默认为 `root@175.27.135.250:22`，所需 Secret 为 `DEPLOY_SSH_KEY`（部署私钥）。
如需修改目标或站点地址，在仓库 **Settings → Variables → Actions** 中设置：

```text
SITE_URL = https://blog.sunrise1024.top
BASE_PATH = /
DEPLOY_HOST = 175.27.135.250
DEPLOY_PORT = 22
DEPLOY_USER = root
DEPLOY_PATH = /home/docker/caddy/www/sunrise-blog
```
