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

直接使用 PNG、JPEG 或 WebP 即可。发布构建会自动选择较小的图片版本，并给每篇文章首张本地图片之后的图片开启懒加载。点击正文图片可查看原图。建议填写有意义的图片说明。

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
git add src/content/posts/ public/images/posts/
git commit -m "post: 新文章标题"
git push
```

推送到 main 后，Actions 验证正式路径的构建、搜索、链接、统计和回滚，然后用 blog-deploy 账号发布，通过 HTTPS 校验线上提交号和首页。可在 [Actions](https://github.com/Sunrisies/sunrise-blog/actions/workflows/deploy.yml) 查看进度。日常写作不需要登录服务器。

## 浏览量与反馈

- 已迁移的 UUID 文件名继续使用原后端。若要将文件名改为英文短名，请在 frontmatter 写入原始 `backendUuid`，保留统计关联。
- 新文章使用小写英文和连字符命名，保存并推送即可发布。没有原后端记录时，浏览量和反馈控件不会显示。
