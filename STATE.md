# 项目状态 (STATE.md)

## 项目目标
sunrise-blog 个人博客：Astro 静态站，推送 main 后由 GitHub Actions 构建、校验并增量发布到 Caddy 服务器（https://blog.sunrise1024.top）。

## 当前进度
- 部署链路稳定：本地 HEAD 与线上 version.txt 一致（2026-12-20 03:14Z 发布核对通过，详见下方发布记录）。
- 已完成一轮优化评估，并按用户选择修复了其中 3 项（已随 79d1d9e 发布上线）：
  1. 日期时区：`src/utils/date.ts` 改为 Asia/Shanghai 日历日（新增 `getPostDateParts/formatIsoDate/getPostMonth`），同步改造 `archives.astro`、`timeline.astro`（热力图 dayKey）、`index.astro`、搜索索引 date；97 篇文章显示日期、归档分组、时光轴逐项核对 0 偏差。
  2. 搜索摘要清洗：`src/pages/search/index.json.ts` 的 `plainText` 去掉围栏代码块（含列表内缩进/`* ```json` 写法）、标题/列表/引用/表格/链接/强调/多余反引号等 Markdown 标记；索引 raw 404KB→257KB，gzip 146KB→96KB，残留标记 0。
     已知：`a7b2eb53-...`（上传docker镜像到腾讯云）正文只有一段 shell 代码，`x` 为空，搜索摘要自动回退 description。
  3. 图片 alt：15 篇文章 57 张占位 alt 全部替换为按 OCR + 上下文撰写的具体描述；构建后 66 张正文图占位 alt 为 0（verify.py 不再报警）。其中 `4ddc9dc0-...`（xml2js）的配图原图本身是 CSDN“图片转存失败”提示，需作者后续换图。
- 第二轮优化（本轮 worker 完成，已随 79d1d9e 发布上线）：

### 已完成（5 项任务）
1. **代码高亮改为 Shiki 明暗双主题**（`astro.config.mjs` + `src/styles/global.css`）：
   - Shiki 在构建时写入 `--shiki-light/-dark` 两套 token 色（`defaultColor:false`），CSS 按 `data-theme` 选择；删掉 `color: inherit !important`，改用 `var(--shiki-code, inherit)`。
   - 选 `github-light-default` / `github-dark`：浅色正文 13.49:1、关键字 4.57:1（过 AA），深色正文 14.46:1、关键字 6.94:1；两套主题正文/注释均达可读对比度。无运行时 JS 重渲染。
2. **每篇文章专属 OG 分享图**（新增 `scripts/og.mjs`，`scripts/build.mjs` 挂载，`posts/[...slug].astro` 输出）：
   - 构建时用 sharp(librsvg) 把 SVG 栅格化为 1200×630 PNG（`dist/og/<id>.png`），纯本地生成、无常驻服务、无新依赖；文章 `og:image`/`twitter:image`/JSON-LD `image` 指向专属图，非文章页仍用默认 `og-cover.png`。
   - 不用原 remote cover（2.2MB 远程 jpg，社交平台抓取不可控）；生成失败时文件缺失，社交平台自然回退默认图。97 篇全部生成成功（共 2.4MB，平均 24KB/张）。
3. **Sitemap 补 lastmod**（新增 `scripts/sitemap-lastmod.mjs`，`astro.config.mjs` 的 `serialize`）：
   - 文章用 `updatedDate`（无则 `pubDate`），按北京时间日历日转换为 UTC 当天零点；其余页面用构建当天。已核对 `4a0935e3-...` 为 2026-11-16（其 updatedDate），与 frontmatter 一致。
4. **无障碍与稳健性**：
   - `--muted`/`--faint` 改深：浅色 4.89:1 / 6.13:1（AA 通过，含 bg-soft 5.76:1），深色 6.39:1 / 7.30:1。
   - BaseLayout 加 skip-link（`#main-content`，`tabindex="-1"`）；lightbox 打开后 Tab/Shift+Tab 焦点圈定在关闭按钮，Esc 关闭并还原焦点；补 `:focus-visible` 样式。
   - 浏览量/反馈/构建时间 fetch 加 8 秒 AbortController 超时；兼容 VM 测试环境（无 AbortController 时跳过 signal）。
   - Cache-Control 建议只写进 `deploy/legacy.caddy` 注释与 `README.md`，**未动线上 Caddy**。
5. **标签体系**（`src/utils/tags.ts`）：`TAG_DESCRIPTIONS` 键名与实际 61 个标签大小写对齐（全小写，含 `c++`/`node.js`/`vue.js`/`tcp/ip` 等），补齐全部 61 条描述，去掉通用文案回退；`TAG_SLUGS` 合并重复大小写键，行为不变。

### 校验结果（本轮，每项改完都跑）
- `pnpm check`：0 errors / 0 warnings（1 条 ts hint：fetchWithTimeout 可改 async，非错误）。
- `pnpm build`：176 页，约 10.6s user / 2.0s 构建，生成 97 张 OG 图、66 图优化、174 旧链接跳转；产物 dist 21M→27M（主要是 OG 图 2.4M + 重复构建缓存），CSS 29.2KB→29.8KB，JS 未变。
- `pnpm verify`：350 HTML 页、97 文章、search/RSS/sitemap 全部通过；3 个单测 OK。

### 未做（留给 owner 决定/后续）
- 标签合并建议（不擅自合并）：`vue.js`(6) 与 `vuejs`(1) 语义重复；`安卓`(2) 与 `android`(1) 重复；`javascript`(32) 与 `ecmascript`(1) 部分重叠；`容器`(1)/`docker`(4) 与 `腾讯云`(1) 可归入大类；39 个单篇标签多为专名，建议保留或由作者按主题归并。
- 内容侧：`4ddc9dc0-...` 配图是“图片转存失败”截图；`817f5dfa-...` 中 de1535 与 575d45 是同一张截图重复使用。
- 大图预览仍加载原图（最大 1.35MB）；`/navigationBar/` 235KB raw；RSS 551KB raw；HTML 无显式 Cache-Control（需线上 Caddy 配合，见 `deploy/legacy.caddy` 注释）；文章 URL 仍为 UUID。
- OG 图使用文章标题+分类+日期的通用卡片，未用 remote cover 原图（避免外链不可控）；若 owner 希望用封面原图需另议。

## 关键决策
- GitHub CLI 令牌失效，Actions 使用独立部署账号 blog-deploy + 原有部署密钥；每次部署用 HTTPS 核对线上提交号与首页。
- 资源缓存由 Caddy 负责：`/_astro/*` 30 天 immutable，`/images/posts/*` 7 天，文本资源 gzip；本轮仅写建议，不动线上。
- 构建时 `scripts/images.mjs` 生成 WebP 多尺寸 srcset，`scripts/diagrams.mjs` 生成明暗两套 Mermaid SVG；原图保留供 RSS 与大图预览。
- 日期统一按北京时间（Asia/Shanghai）日历日展示、归档、统计热力图；RSS 的 pubDate 仍用标准 UTC 时间瞬间，不转换。
- 代码高亮选双主题而非纯色：现有 HTML 已内联 Shiki token，恢复配色几乎零额外体积；纯色主题会丢失语法信息且需改 HTML/样式更多，性价比低。
- OG 图选构建时本地生成专属卡片而非抓取 remote cover：纯静态、无新服务/依赖，避免外链 2.2MB 远程图不可控。

## 待办（未完成项，待用户确认）
- 标签合并（见上建议，需 owner 决定）。
- 内容侧两张配图问题（需作者换图）。
- 大图预览原图过大、navigationBar 单页/RSS 偏大、HTML Cache-Control（需 Caddy）、文章 URL UUID。

## 发布记录（2026-12-20）
- 代码提交：`79d1d9e3036b3978b7f28282026c2f25f227adde`（Add Shiki light/dark themes, per-post OG images, sitemap lastmod and a11y fixes），34 文件 / +560 -99；推送 2026-12-20T03:10:17Z；Actions run `50574149402` success（job 03:10:42→03:12:55Z，约 133s），公网 version.txt 轮询约 138s 更新。
- 文档提交：`c8e3d50dc38b0f04312772fa31d75cacaf9f8348`（docs: record release results in STATE.md），推送 03:13:37Z；Actions run `50574450182` success（03:13:43→03:14:30Z，约 47s），03:14Z 核对线上版本已更新，与本地 HEAD 一致。
- 发布前自检：`pnpm check` 0 errors（1 hint）、`pnpm build` 176 页/97 OG 图/174 旧链接、`pnpm verify` 350 页+3 单测、`git diff --check` 全过；无 .env/dist/node_modules/临时文件入库。未跟踪的 AGENTS.md/PROJECT_MEMORY.md/STATE.md（项目文档）与 scripts/og.mjs、scripts/sitemap-lastmod.mjs（构建脚本）一并提交。
- 线上核对全通过：version.txt==本地 HEAD；首页/文章页 200；文章 og:image/twitter:image/JSON-LD 指向 `/og/<id>.png`，OG 图 200 `image/png` 1200×630；HTML 内联 `--shiki-light/-dark` 且 CSS 按 `[data-theme]` 选择；sitemap-index 与 sitemap-0 均 200，sitemap-0 有 173 个 lastmod；`/blog/1/` 301→`/posts/`。

## 下一步
1. 发布链路与线上均已一致，无待发布改动。
2. 若继续优化：标签合并需 owner 拍板；Cache-Control 需 owner 同意后改线上 Caddy。
3. 发布文章用 `pnpm new "标题" [英文短名]`。

## 重要文件
- 工作目录：`/Volumes/Mac/project/sunrise-blog`
- 文章目录：`src/content/posts/`；图片：`public/images/posts/<slug>/`
- 样式：`src/styles/global.css`；全局脚本：`src/scripts/blog.js`；日期工具：`src/utils/date.ts`
- 构建：`scripts/build.mjs`（串联 Astro、OG、图片、旧链接）；OG：`scripts/og.mjs`；sitemap 日期：`scripts/sitemap-lastmod.mjs`；校验：`scripts/verify.py`
- GitHub 仓库：Sunrisies/sunrise-blog
