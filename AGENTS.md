# AGENTS.md — sunrise-blog（朝阳的码农札记）

## 会话记忆协议（任何 agent 进入本项目先执行）
- 开始工作前先读本目录 `STATE.md`（当前进度/决策/待办/下一步），据此接续，不要 resume/重放旧会话（冷恢复会耗尽额度）。
- 完整协议见 `PROJECT_MEMORY.md`；工作结束前把状态、待办、下一步写回 `STATE.md`，关键决策即时更新。
- 敏感信息（账号/密码/密钥）不得写入记忆文件；以用户当前指令为准。

Astro 7 静态博客，文章来源 `src/content/posts/*.md`（已从原 Nuxt 站迁移约 97 篇）。

## 常用命令
- `pnpm dev`：本地开发（默认 http://localhost:4321）
- `pnpm check`：类型与内容校验
- `pnpm build` / `pnpm preview`：构建与预览
- 需 Node.js 24、pnpm 10（package.json 声明 packageManager: pnpm@10.0.0）

## 部署
- 推送到 main 后由 GitHub Actions 自动构建并 rsync 到 Caddy 服务器。
- 仓库：github.com/Sunrisies/sunrise-blog；线上：https://blog.sunrise1024.top
- 独立部署账号 blog-deploy，每次部署通过 HTTPS 核对线上提交号。

## 关键约定
- 发布新文章：在 `src/content/posts/` 下新建 Markdown 后推送即可。
- 详细环境准备、迁移背景与交接说明见 `HANDOVER.md`；写作规范见 `WRITING.md`。
- 当前状态与待办见 `STATE.md`；敏感信息不得写入记忆文件。
