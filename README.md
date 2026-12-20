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

## 静态资源与缓存

使用 `pnpm build` 生成发布目录。开发预览使用原图和按需加载的 Mermaid，生产预览使用 `pnpm build && pnpm preview`。

- 文章正文中的本地 PNG、JPEG 和 WebP 由 Sharp 生成响应式图片。原始文件仍用于点击放大和 RSS。不会改动 public 中的文件。
- 构建机有 Chrome 或 Chromium 时，自动生成明暗两套 Mermaid SVG。可以用 `CHROME_PATH` 指定浏览器路径，或设为 `off` 使用客户端渲染。无浏览器或渲染失败时保留客户端渲染。
- 转换缓存位于 `node_modules/.cache/sunrise/`，GitHub Actions 会跨构建复用。脚本和样式由 Astro 生成带内容哈希的文件名，部署时间单独写入 `build.json`。
- 代码高亮使用 Shiki 明暗双主题（`github-light-default` / `github-dark`）：构建时在 HTML 写入两套 CSS 变量，切换主题由 `data-theme` 选择，无需运行时重新渲染。
- 每篇文章在 `dist/og/<id>.png` 生成 1200×630 的专属分享图（标题、分类、日期），发布后由 `og:image` / `twitter:image` 引用；生成失败时该文件缺失，社交平台会回退到默认 `og-cover.png`。
- 站点地图 `<lastmod>` 取文章的 `updatedDate`（未更新则用 `pubDate`），按北京时间日历日转换为 UTC 当天零点；其余页面用构建当天。
- 文章列表、相关推荐和相邻文章链接启用 Astro 悬停预取。浏览器原生处理导航和页面切换动画。

## 写作与阅读

使用 `pnpm new "文章标题" [英文短名]` 创建草稿。详见 [写作指南](./WRITING.md)。本站是公开仓库，网站隐藏草稿不能阻止 GitHub 展示已提交的源码。

超过 18 行的代码默认折叠，复制按钮始终复制完整代码。离开文章时，浏览器将阅读位置保存在本机。再次打开时可点击“继续上次阅读”，带章节锚点的链接优先定位章节。浏览量在同一标签页内缓存 5 分钟。

键盘用户可以用页面左上角的“跳到主要内容”跳过导航；大图预览打开后焦点会圈定在关闭按钮上，Esc 可关闭并回到原图。浏览量、反馈与构建时间请求均设 8 秒超时，后端无响应时不会长时间占用页面。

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

## 验证与部署

使用 Node.js 24、pnpm 10 和 Python 3.9+。运行 `pnpm test` 完成类型检查、构建和产物验证。
`pnpm verify` 单独检查已有的 dist，包括内部链接、搜索、RSS、Sitemap 和临时目录中的发布回滚测试。
测试子目录可运行 `BASE_PATH=/blog/ pnpm test`。

推送到 main 后，Actions 只构建一次并验证产物。SSH 连接在上传和切换时复用。rsync 按校验和复用服务器上的未变文件，压缩传输更新。上传阶段失败会尝试清理本次临时目录。手动触发 workflow 时额外测试子目录。
默认主机为 `175.27.135.250:22`，账号为 `blog-deploy`，站点路径为
`/home/docker/caddy/www/sunrise-blog`。可通过 Variables 覆盖 `SITE_URL`、`BASE_PATH`、
`DEPLOY_HOST`、`DEPLOY_PORT`、`DEPLOY_PATH`。

### 旧部署首次迁移

**旧版 root 密钥和普通站点目录不能直接用于新流程。** 需要服务器管理员先完成以下操作。

1. 创建无 sudo 权限的部署账号，安装 rsync 和 Python 3。使用全新的 SSH 密钥对，将公钥放入该账号的 authorized_keys，私钥保存到仓库 Secret `DEPLOY_SSH_KEY`。确认旧密钥不再使用后撤销其 root 授权。
2. 通过服务器控制台核对 `/etc/ssh/ssh_host_ed25519_key.pub` 与 `.github/deploy_known_hosts` 的密钥。更换主机或端口时，用 Variable `DEPLOY_KNOWN_HOSTS` 提供核验过的完整 known_hosts 记录。
3. 备份现有站点。按下图将现有内容复制为初始版本，仅将 `sunrise-blog.releases` 及其内容授权部署账号写入。父目录和站点入口仍由管理员管理。使用相对软链接，确保 Caddy 容器能读取整个目录树。确认初始版本首页可读后，再将旧站点目录移到备份位置并安装入口链接。

```text
www/
  sunrise-blog -> sunrise-blog.releases/current
  sunrise-blog.releases/
    current -> release-0-0
    release-0-0/
      index.html
      ...
```

4. 手动运行 workflow，确认站点入口下的 `version.txt` 与提交 SHA 一致。发布脚本会在切换前后验证版本和关键文件，切换后验证失败会恢复旧链接。成功后 `previous` 指向上一版。若需手动回退，在 releases 目录执行 `ln -s "$(readlink previous)" .rollback && mv -Tf .rollback current`（GNU mv）。

部署后还会通过 HTTPS 对比线上 `version.txt` 与此次提交 SHA，并逐字节核对首页。公网检查失败会标记工作流失败，避免因短时网络问题误回滚。

## 写文章

请看 [WRITING.md](./WRITING.md)。

核心流程：在 `src/content/posts/` 新建 Markdown 文件，写好 frontmatter 和正文，
提交并 push 到 `main`，GitHub Actions 会自动构建并部署。

## 旧链接

线上使用 [deploy/legacy.caddy](./deploy/legacy.caddy) 中的规则，将旧文章、分页和历史标签地址以 HTTP 301 跳转至新路径，保留查询参数。规则部署在博客的 Caddy 站点块内。文章发布会同步静态跳转页，Caddy 按文件是否存在识别有效路径。普通文章发布无需重载 Caddy。

仅托管 dist 时由静态 HTML 兼容旧链接。迁移服务器时由管理员将上述规则放入博客站点块，验证后重载。增加特殊标签别名或更改 BASE_PATH 时需同步检查网关规则。部署账号没有网关配置写权限。

## 静态发布与原有接口

发布只需 dist 中的静态文件。新文章直接用 Markdown 文件名作为地址，无需创建数据库记录。已有 UUID 文章和临时文件箱继续使用 `PUBLIC_API_BASE`（默认 `https://api.sunrise1024.top/api/v1`）。如已有对应记录，可在文章 frontmatter 设置 `backendUuid` 关联原接口。没有关联的文章不发送统计请求，也不显示反馈表单。
