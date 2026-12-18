# 朝阳的码农札记

基于 Astro + TypeScript + Markdown 的个人技术博客（全栈开发、Web 技术、云原生与 DevOps）。

## 技术栈

- Astro 7（静态生成）
- TypeScript
- Markdown + Content Collections（Zod 校验 frontmatter）
- 原生 CSS（浅色 / 深色主题）
- 原生 View Transitions + CSS 入场动画
- GitHub Actions 自动部署到 GitHub Pages

## 开发

```bash
pnpm install
pnpm dev
pnpm check
pnpm build
pnpm preview
```

## 页面

- `/` 首页
- `/posts/` 文章列表（按年份归档）
- `/posts/<slug>/` 文章详情
- `/tags/` 标签页
- `/tags/<tag>/` 标签筛选页
- `/about/` 关于页
- `/rss.xml` RSS

## 写文章

请看 [WRITING.md](./WRITING.md)。

核心流程：在 `src/content/posts/` 新建 Markdown 文件，写好 frontmatter 和正文，
提交并 push 到 `main`，GitHub Actions 会自动构建并部署。
