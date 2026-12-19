# 朝阳的码农札记

基于 Astro + TypeScript + Markdown 的个人技术博客（全栈开发、Web 技术、云原生与 DevOps）。

## 技术栈

- Astro 7（静态生成）
- TypeScript
- Markdown + Content Collections（Zod 校验 frontmatter）
- 原生 CSS（浅色 / 深色主题）
- 原生 View Transitions + CSS 入场动画
- GitHub Actions 自动部署到自己的服务器（https://blog.sunrise1024.top）

> 换电脑/交接请看 [HANDOVER.md](./HANDOVER.md)。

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
- `/posts/` 文章列表（每页 12 篇，分页为 `/posts/page/<n>/`）
- `/posts/<slug>/` 文章详情（目录、相关文章、反馈、浏览量、代码复制、图片预览）
- `/archives/` 按年 / 月归档
- `/timeline/` 时光轴与更新热力图
- `/search/` 站内搜索（静态索引）
- `/navigationBar/` 导航中心
- `/clipboard/` 临时文件箱
- `/tags/` 标签页
- `/tags/<tag>/` 标签筛选页
- `/about/` 关于页
- `/rss.xml` RSS

## 部署

推送到 `main` 后会触发 `.github/workflows/deploy.yml`：

1. `pnpm install --frozen-lockfile`
2. `pnpm run check`
3. `pnpm run build`（`SITE_URL` 默认 `https://blog.sunrise1024.top`）
4. rsync 同步 `dist/` 到服务器 `/home/docker/caddy/www/sunrise-blog`，并在服务器上原子切换目录（保留上一版为 `.prev`）
5. 校验线上首页返回 200

需要在 GitHub 仓库的 **Settings → Secrets and variables → Actions** 中配置：

- Secret：`DEPLOY_SSH_KEY`（部署私钥，对应公钥已加入服务器 `root` 的 `authorized_keys`）

可选 Variables（不填则用默认值）：`SITE_URL`、`BASE_PATH`、`DEPLOY_HOST`（`175.27.135.250`）、`DEPLOY_PORT`（`22`）、`DEPLOY_USER`（`root`）、`DEPLOY_PATH`（`/home/docker/caddy/www/sunrise-blog`）。

## 写文章

请看 [WRITING.md](./WRITING.md)。

核心流程：在 `src/content/posts/` 新建 Markdown 文件，写好 frontmatter 和正文，
提交并 push 到 `main`，GitHub Actions 会自动构建并部署。
