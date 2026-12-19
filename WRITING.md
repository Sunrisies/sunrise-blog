# 写文章指南

## 1. 新建文章

推荐在项目根目录创建草稿，第二个参数是可选的英文短名。

```bash
pnpm new "Vue 3 响应式原理" vue-reactivity
pnpm dev
```

命令创建 `src/content/posts/vue-reactivity.md` 和 `public/images/posts/vue-reactivity/`，不会覆盖已有文章。省略短名时自动生成。打开本地开发站点的 `/posts/vue-reactivity/` 即可预览。

发布前填写摘要，将 `draft: true` 改为 `draft: false`。草稿不会进入生产页面、搜索、RSS、站点地图或旧链接。请将草稿图片放在专属同名目录，生产构建会排除该目录。其他文章不要引用草稿图片。

**仓库公开。** 草稿只在网站上隐藏。请勿提交不希望公开的文字或图片。

也可以在 `src/content/posts/` 下手动新建一个 `.md` 文件：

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
draft: true
category: "前端工程"
tags: ["React", "TypeScript", "组件库"]
# readingTime: 8
# backendUuid: "已有后端记录的 UUID，普通新文章请省略"
---

正文从这里开始，使用 Markdown 编写。
```

字段说明：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 文章标题 |
| `description` | 是 | 文章摘要 |
| `pubDate` | 是 | 发布日期，格式 `YYYY-MM-DD` |
| `draft` | 否 | 默认 false，设为 true 只在开发模式展示 |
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

直接使用 PNG、JPEG 或 WebP 即可。发布构建会自动选择较小的图片版本，并给每篇文章首张本地图片之后的图片开启懒加载。点击正文图片可查看原图。建议填写有意义的图片说明。`pnpm verify` 会列出使用空说明、文件名或占位文字的文章。提示不阻止发布。

修改已发布的文章时，请同步更新 `updatedDate`，以便 RSS 反映最近一次内容变更。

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
git add src/content/posts/vue-reactivity.md
# 有图片时一并提交对应的目录
# git add public/images/posts/vue-reactivity/
git diff --cached --stat
git commit -m "post: 新文章标题"
git push
```

推送到 main 后，Actions 验证正式路径的构建、搜索、链接、统计和回滚，然后用 blog-deploy 账号发布，通过 HTTPS 校验线上提交号和首页。可在 [Actions](https://github.com/Sunrisies/sunrise-blog/actions/workflows/deploy.yml) 查看进度。日常写作不需要登录服务器。

## 浏览量与反馈

- 已迁移的 UUID 文件名继续使用原后端。若要将文件名改为英文短名，请在 frontmatter 写入原始 `backendUuid`，保留统计关联。
- 新文章使用小写英文和连字符命名，保存并推送即可发布。没有原后端记录时，浏览量和反馈控件不会显示。
