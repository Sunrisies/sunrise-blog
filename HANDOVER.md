# 交接文档 — sunrise-blog（朝阳的码农札记）

> 更新日期：2026-12-19
> 仓库：https://github.com/Sunrisies/sunrise-blog （public，主分支 `main`）
> 线上地址：https://blog.sunrise1024.top

---

## 0. 一句话现状

- Astro 7 静态博客，文章来源 `src/content/posts/*.md`（已从原 Nuxt 站迁移 97 篇）。
- 推送到 `main` 后由 GitHub Actions 自动构建并 rsync 到 Caddy 服务器 `175.27.135.250:/home/docker/caddy/www/sunrise-blog`。
- **⚠️ `blog.sunrise1024.top` 的 DNS 目前仍指向旧服务器 `122.51.231.16`**（旧 nginx + certbot 在提供当前线上访问）。Caddy 服务器上的静态文件和 Caddyfile 已就绪，但 Let's Encrypt 证书要等 DNS 切到 `175.27.135.250` 后才能签发。
- 在 DNS 切换前：Action 部署到 Caddy 服务器；`blog.sunrise1024.top` 实际访问的是旧服务器（如需线上立即生效要手动同步，见 §4）。

---

## 1. 换电脑后开始写文章

### 环境准备

1. 安装 Git、Node.js 24、pnpm 10（项目 `package.json` 已声明 `packageManager: pnpm@10.0.0`，可用 `corepack enable` 或 `npm i -g pnpm@10`）。
2. 配置 GitHub 登录：SSH key（推荐）或 `gh auth login`。
3. 克隆仓库：

```bash
git clone git@github.com:Sunrisies/sunrise-blog.git
cd sunrise-blog
pnpm install
pnpm dev          # 默认 http://localhost:4321
```

4. 常用命令：

```bash
pnpm dev          # 本地开发
pnpm check        # astro check 类型/内容校验
pnpm build        # 构建到 dist/
pnpm preview      # 预览构建产物
```

### 写一篇新文章

在 `src/content/posts/` 新建 `<slug>.md`（文件名即 URL：`/posts/<slug>/`，建议小写英文 + 连字符，不要用中文或空格）。

Frontmatter 模板（schema 见 `src/content.config.ts`）：

```md
---
title: "文章标题"
description: "文章摘要，会显示在列表和 SEO 描述里。"
pubDate: 2026-12-20
# updatedDate: 2026-12-21   # 可选，有更新时写
category: "前端工程"
tags: ["React", "TypeScript"]
# author: "zhuzhongqian"     # 可选
# cover: "/images/posts/my-post/cover.png"  # 可选，建议 png/jpg/webp
# readingTime: 8            # 可选，不写按正文自动估算
---
```

约定：

- **正文不要写 `# 一级标题`**（页面模板已经渲染标题，正文从 `##` 开始，否则会出现多个 H1）。
- 正文标准 Markdown；代码块正常写语言标识（` ```js `、` ```bash `、` ```rust ` 等，Shiki 不支持 ` ```Dockerfile ` 大写形式，用 ` ```dockerfile `）。
- Mermaid 图：

````md
```mermaid
graph LR
  A[客户端] --> B[服务端]
```
````

- 图片放到 `public/images/posts/<slug>/`，正文用根相对路径引用：
  `![说明](/images/posts/<slug>/cover.png)`
- 正文图片会自动加「点击查看大图」，代码块自动加复制按钮/语言标签。

### 发布

```bash
git add .
git commit -m "post: 新文章标题"
git push
```

推送到 `main` 后 GitHub Actions 自动执行：
`pnpm install --frozen-lockfile` → `pnpm run check` → `pnpm run build` → rsync 部署 → 校验 `https://blog.sunrise1024.top/` 返回 200。

查看部署状态：

```bash
gh run list --repo Sunrisies/sunrise-blog --limit 5
gh run view <run-id> --repo Sunrisies/sunrise-blog --log
```

也可以在 GitHub 仓库 Actions 页面手动触发 `workflow_dispatch`。

### 本地预览的一个坑（CORS）

文章浏览量、读者反馈、临时文件箱这三个功能，浏览器直接请求 `https://api.sunrise1024.top/api/v1`。后端 CORS 白名单目前只有：

- `https://blog.sunrise1024.top`
- `http://localhost:12002`

所以在 `http://localhost:4321` / `4322` 上本地预览时这三个功能会跨域失败（浏览量不显示、反馈提示提交失败、临时文件箱发不出去），**线上正常**。本地要测这三个功能请用：

```bash
pnpm dev --port 12002     # 本地端口 12002 在 CORS 白名单内
```

或者在后端环境变量 `ALLOWED_ORIGINS` 里加上你的本地 origin（改完要重启后端容器）。

---

## 2. 仓库结构与关键文件

```
src/
├─ consts.ts                 # 站点信息、API_BASE、BUILD_TIME（页脚「更新于」）
├─ content.config.ts         # 文章 frontmatter Zod schema
├─ content/posts/*.md        # 97 篇迁移文章（文件名为源站 uuid）
├─ data/navigationBar.json   # 导航中心 369 个站点（从原 Nuxt 站迁移）
├─ layouts/BaseLayout.astro  # <head> SEO/canonical/og/JSON-LD + 全局脚本
├─ components/
│  ├─ SiteHeader.astro       # 顶部导航（7 个入口 + 搜索/RSS/主题/移动端菜单）
│  ├─ SiteFooter.astro       # 页脚（导航/构建时间/备案号）
│  ├─ BackToTop.astro        # 一键回到顶部
│  ├─ PostList.astro         # 文章列表项
│  └─ PostsPage.astro        # 文章列表 + 分页
├─ pages/
│  ├─ index.astro            # 首页
│  ├─ posts/index.astro      # /posts/ 第 1 页（12 篇/页）
│  ├─ posts/page/[page].astro# /posts/page/2..9/
│  ├─ posts/[...slug].astro  # 文章详情（目录/相关文章/反馈/浏览量/前后篇）
│  ├─ archives.astro         # /archives/ 按年月归档
│  ├─ timeline.astro         # /timeline/ 时光轴 + 热力图
│  ├─ search/index.astro     # /search/ 静态全文搜索
│  ├─ navigationBar.astro    # /navigationBar/ 导航中心
│  ├─ clipboard.astro        # /clipboard/ 临时文件箱
│  ├─ tags/index.astro, tags/[tag].astro
│  ├─ about.astro, 404.astro
│  ├─ rss.xml.ts             # RSS 全文（marked 渲染）
│  └─ robots.txt.ts          # 动态 robots（跟随 SITE_URL）
├─ utils/{posts,tags,date,url}.ts
└─ styles/global.css         # 全站样式（含主题切换扩散动画、代码复制、大图预览等）
public/
├─ blog.js                   # 主题切换、回到顶部、代码复制/语言标签、图片大图预览、移动端菜单
├─ images/posts/<uuid>/      # 66 张正文图片（已本地化）
├─ images/default-avatar.webp, images/covers/category-305.svg
├─ og-cover.png              # 1200×630 默认分享图
├─ favicon.ico, favicon.svg, blog.webp
.github/workflows/deploy.yml # 构建 + rsync 自动部署
astro.config.mjs             # site 默认 https://blog.sunrise1024.top；sitemap
README.md / WRITING.md       # 项目说明 / 写文章指南
```

需要注意的行为：

- `src/consts.ts` 的 `SITE_URL` 与 `astro.config.mjs` 的 `site` 默认都是 `https://blog.sunrise1024.top`；可用环境变量 `SITE_URL` 覆盖。
- `BUILD_TIME` 在构建时生成，页脚显示「更新于 YYYY-MM-DD HH:mm」（北京时间），RSS 的 `<lastBuildDate>` 同源；`/blog.js?v=<构建毫秒时间戳>` 做缓存破坏。
- 文章 `category` 是源站多分类用逗号拼接的字符串（如 `"运维,数据库,mysql"`），没有拆成多值。
- 源站旧 URL 与新 URL 不同：`/article/<uuid>` → `/posts/<uuid>/`，`/blog/<n>` → `/posts/page/<n>/`（第 1 页 `/posts/`），`/tag/<name>` → `/tags/<slug>/`；**目前还没有做 301 重定向**（见 §5）。
- 浏览量/反馈/临时文件箱依赖 `https://api.sunrise1024.top/api/v1`（源站 Rust 后端，还在旧服务器 `122.51.231.16` 上运行）；如果以后换/停后端，需要同步改 `src/consts.ts` 的 `API_BASE` 以及 `src/pages/posts/[...slug].astro`、`src/pages/clipboard.astro` 里硬编码的地址。

---

## 3. 服务器与部署拓扑

### 3.1 DNS（DNSPod：`river.dnspod.net` / `daikon.dnspod.net`）

| 记录 | 当前值 | 说明 |
| --- | --- | --- |
| `sunrise1024.top`（A） | `175.27.135.250` | Caddy 网关；代理到旧 Nuxt `web_nuxt:3000`，**不要动** |
| `blog.sunrise1024.top`（A） | `122.51.231.16` ⚠️ | **待在 DNSPod 改成 `175.27.135.250`** |
| `api.sunrise1024.top`（A） | `122.51.231.16` | Rust 后端 API（保留） |
| `umami.sunrise1024.top`（A） | `122.51.231.16` | Umami 统计（保留） |

DNSPod 的凭据没有放在服务器或仓库里，需要登录 DNSPod 控制台手动改（或者把 API Token 交给代操作的人）。

### 3.2 Caddy 网关：`175.27.135.250`（hostname `VM-0-15-ubuntu`，SSH `root@175.27.135.250:22`）

- Caddy 跑在 Docker 容器 `caddy`（`caddy:latest`）里，占用 80/443。
- 宿主机 Caddyfile：`/home/docker/caddy/Caddyfile`（容器内挂载为 `/etc/caddy/Caddyfile`）。
- 静态站点目录：宿主机 `/home/docker/caddy/www/sunrise-blog`（容器内 `/home/www/sunrise-blog`，mount 为 `/home/docker/caddy/www:/home/www:ro`）。
- 已有 `blog.sunrise1024.top` 站点块（静态托管 + gzip/zstd + `/index.html` 301 + `/_astro/`、`/images/` 缓存头 + 404 页面）。
- 改完 Caddyfile 后必须重新加载：

```bash
docker exec caddy caddy validate --config /etc/caddy/Caddyfile
docker exec caddy caddy reload --config /etc/caddy/Caddyfile
# 若容器看不到文件变更（单文件 bind mount 的 inode 问题）执行：
docker restart caddy
```

- Caddy 自动申请 Let's Encrypt 证书；`blog` 证书当前因 DNS 仍指旧机而验证失败（日志里有 `acme` 报错，不影响其他站点）。DNS 切换到本机后执行一次 `docker exec caddy caddy reload --config /etc/caddy/Caddyfile` 触发重新申请。
- 同机还跑着旧 Nuxt（容器 `web_nuxt`，`restart=always`，Caddyfile 里 `sunrise1024.top` 反代它）、cesium/mavlink/tools 等站点；不要动这些。
- 备份：`/root/caddy-backup-20261218-160310` 等。

### 3.3 旧服务器：`122.51.231.16`（hostname `VM-4-17-ubuntu`，SSH `root@122.51.231.16:22`）

- nginx 是源码编译版本：`/usr/local/nginx/sbin/nginx`，主配置 `/usr/local/nginx/conf/nginx.conf`，站点配置 `/usr/local/nginx/conf/server/*.conf`。
  - `server/blog.conf`：当前线上 `blog.sunrise1024.top` 的静态托管（root `/home/www/sunrise-blog`，Let's Encrypt 证书 `/etc/letsencrypt/live/blog.sunrise1024.top/`）。
  - `server/nuxt.conf`：已恢复为原配置（反代 127.0.0.1:441），保留。
  - `/etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh`：证书续期后自动 reload nginx；`certbot.timer` 已启用。
  - 备份：`/home/www/backup/nginx-20261218-160019/`、`/home/www/sunrise-blog.prev`。
- Docker 容器：
  - `web-server`（Rust 后端，`api.sunrise1024.top`）**保持运行**——新站浏览量/反馈/临时文件箱依赖它。
  - `web_nuxt`（旧 Nuxt 前端）：已 `docker stop` 并 `restart=no`（回滚：`docker update --restart=always web_nuxt && docker start web_nuxt`）。
  - `postgres`、`emqx`、`umami-app`、nacos 等其他服务不要动。
- DNS 切到 Caddy 并验证后，可以把这台机上的 `blog.conf` 下线（例如改名/移到备份），并 `systemctl disable --now certbot.timer`（可选）；但 `api`/`umami` 的 nginx 配置和后端容器必须保留。

### 3.4 GitHub Actions 部署与密钥

- Workflow：`.github/workflows/deploy.yml`
  - 默认值：`SITE_URL=https://blog.sunrise1024.top`、`DEPLOY_HOST=175.27.135.250`、`DEPLOY_PORT=22`、`DEPLOY_USER=root`、`DEPLOY_PATH=/home/docker/caddy/www/sunrise-blog`。
  - 可用仓库 Variables 覆盖：`SITE_URL`、`BASE_PATH`、`DEPLOY_HOST`、`DEPLOY_PORT`、`DEPLOY_USER`、`DEPLOY_PATH`。
  - 必需 Secret：`DEPLOY_SSH_KEY`（SSH 私钥；已配置在仓库里）。
- 部署密钥：
  - 旧电脑本地文件：`C:\Users\hover\.ssh\sunrise_blog_deploy`（private）+ `.pub`；公钥已加入 Caddy 服务器和旧服务器的 `/root/.ssh/authorized_keys`。
  - **不要把私钥提交到仓库**；新电脑写文章只需要 GitHub 权限，不需要这把部署私钥。
  - 如需轮换密钥：`ssh-keygen -t ed25519 -f newkey -N ""` → 把 `.pub` 内容追加到上面服务器的 `/root/.ssh/authorized_keys` → `gh secret set DEPLOY_SSH_KEY --repo Sunrisies/sunrise-blog < newkey`。
- 部署流程：rsync 到服务器 `${DEPLOY_PATH}.next/` → 在服务器上 `chmod -R a+rX` → 删除 `.prev` 并把当前目录改名为 `.prev` → 把 `.next` 改名为当前目录 → curl 校验首页 200。
- 部署耗时提示：首次/每次完整部署约 18MB，从 GitHub runner 跨境上传约 8 分钟；如果先手动在服务器把当前目录硬链接成 `.next`（`rm -rf PATH.next && cp -al PATH PATH.next`），配合 rsync `--checksum` 只传变化文件，几十秒即可。目前这一步还没写进 workflow，可后续优化。

---

## 4. 当前线上状态（2026-12-19）

- 最新 commit：`af0c35f`（已推送，Action run `50464346498` success），Caddy 服务器上的静态文件已是该版本（页脚构建时间 `16:17`）。
- 由于 DNS 未切，当前 `https://blog.sunrise1024.top` 实际由旧服务器 `122.51.231.16` 的 nginx 提供；为了让新功能立即可见，已把同一份构建同步到旧服务器 `/home/www/sunrise-blog`（页脚时间 `16:08`）。
- 在 DNS 切换前，如果推送新文章：Action 只会更新 Caddy 服务器上的文件，`blog.sunrise1024.top` 看到的仍是旧服务器旧版本。所以**尽快改 DNS**；或者临时手动把新 `dist/` 同步到旧服务器 `/home/www/sunrise-blog`。

手动同步旧服务器的临时做法（旧电脑上）：

```bash
pnpm build
tar -C dist -czf /tmp/sunrise-blog-dist.tar.gz .
scp /tmp/sunrise-blog-dist.tar.gz root@122.51.231.16:/tmp/
ssh root@122.51.231.16 '
  set -e
  rm -rf /home/www/sunrise-blog.new && mkdir -p /home/www/sunrise-blog.new
  tar -xzf /tmp/sunrise-blog-dist.tar.gz -C /home/www/sunrise-blog.new
  chmod -R a+rX /home/www/sunrise-blog.new
  rm -rf /home/www/sunrise-blog.prev && mv /home/www/sunrise-blog /home/www/sunrise-blog.prev
  mv /home/www/sunrise-blog.new /home/www/sunrise-blog
'
```

---

## 5. 待办 / 已知缺口

1. **DNS 切换（必须）**：DNSPod 把 `blog` A 记录从 `122.51.231.16` 改成 `175.27.135.250`。改完：
   - `docker exec caddy caddy reload --config /etc/caddy/Caddyfile` 触发签证书；
   - 验证 `curl -I https://blog.sunrise1024.top/`（应看到 Caddy/HTTP 2、证书 Let's Encrypt 有效）；
   - 下线旧服务器 `server/blog.conf`（改名移到备份）、可选停 `certbot.timer`；保留 `api/umami` 和 `web-server`。
2. **旧 URL 301 兼容**：`/article/<uuid>` → `/posts/<uuid>/`、`/blog/<n>` → `/posts/page/<n>/`（1→`/posts/`）、`/tag/<name>` → `/tags/<slug>/`。可在 Caddy（和旧 nginx 过渡期）加 redirect；标签需注意 `vue.js`→`vue-js` 等 slug 映射。
3. **首页/列表增强**：首页目前只有 3 篇最近文章（原站 12 篇卡片，含摘要/标签/日期 + 侧栏资料卡/标签云/句子轮播）；文章列表暂无分类/标签筛选（原站有下拉筛选，9 篇/页，且分类是多值逗号串需要拆分）。
4. **代码块**：缺行号、超 18 行折叠、文件名标签（现已有复制 + 语言标签）。
5. **临时文件箱**：仅支持免登录文本与文本文件（原站登录后支持图片/音频/视频 ≤100MB）。
6. **本地预览 CORS**：见 §1 末尾。
7. **小项**：sitemap 目前包含 `noindex` 的 `/search/`、`/clipboard/`（可在 `astro.config.mjs` 的 `sitemap.filter` 排除）；相关文章/搜索卡片未显示浏览量；没有 `/admin` 后台（静态站，用 Git 管理内容）。
8. **`.backup/` 目录**：只在旧电脑本地存在（已被 `.gitignore` 忽略，不在 GitHub 上）。里面有源站原始 API JSON（`list100.json`、`articles/`）、迁移前旧演示文章、`import-manifest.json`、旧 nginx 配置备份等；需要可单独拷贝。换电脑不依赖它，仓库里已包含全部 97 篇文章和图片。

---

## 6. 常用排查命令

```bash
# 本地
pnpm check && pnpm build
git status && git log --oneline -5

# CI
gh run list --repo Sunrisies/sunrise-blog --limit 5
gh run view <id> --repo Sunrisies/sunrise-blog --log

# 线上
curl -sI https://blog.sunrise1024.top/
curl -s https://blog.sunrise1024.top/robots.txt
echo | openssl s_client -connect blog.sunrise1024.top:443 -servername blog.sunrise1024.top 2>/dev/null | openssl x509 -noout -subject -issuer -dates

# Caddy 服务器
ssh -p 22 root@175.27.135.250 'docker ps --format "{{.Names}} {{.Status}}"; docker exec caddy caddy validate --config /etc/caddy/Caddyfile'
ssh -p 22 root@175.27.135.250 'grep -A10 "^blog.sunrise1024.top" /home/docker/caddy/Caddyfile'

# 旧服务器
ssh root@122.51.231.16 '/usr/local/nginx/sbin/nginx -t; ls -la /usr/local/nginx/conf/server/; docker ps --format "{{.Names}} {{.Status}}"'
```
