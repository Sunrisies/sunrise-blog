import { satteri } from "@astrojs/markdown-satteri";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { readPostLastmods } from "./scripts/sitemap-lastmod.mjs";

const base = (process.env.BASE_PATH || "/").replace(/\/+$/, "");
const prefixMarkdownUrls = {
  name: "base-path",
  element: {
    filter: ["img", "a"],
    visit(node) {
      const key = node.tagName === "img" ? "src" : "href";
      const url = node.properties?.[key];
      if (/^\/(?!\/)/.test(url)) {
        return { ...node, properties: { ...node.properties, [key]: base + url } };
      }
    },
  },
};

const postLastmods = readPostLastmods(base || "/");
const buildDay = new Date(`${new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date())}T00:00:00Z`);

export default defineConfig({
  site: process.env.SITE_URL || "https://blog.sunrise1024.top",
  base: base || "/",
  markdown: {
    processor: satteri({ hastPlugins: base ? [prefixMarkdownUrls] : [] }),
    // 明暗双主题：Shiki 在构建时同时写入 --shiki-light/--shiki-dark 两套 token 色，
    // 由 global.css 按 data-theme 选择其一，避免运行时 JS 重新渲染代码。
    shikiConfig: {
      themes: { light: "github-light-default", dark: "github-dark" },
      defaultColor: false,
    },
  },
  prefetch: { defaultStrategy: "hover", prefetchAll: false },
  trailingSlash: "always",
  integrations: [
    sitemap({
      filter: (page) => !["404", "search", "clipboard"].some(
        (route) => new URL(page).pathname === `${base}/${route}/`,
      ),
      // 文章用 updatedDate/pubDate（北京时间日历日），其它页面用构建日。
      serialize(item) {
        const path = new URL(item.url).pathname;
        const lastmod = postLastmods.get(path) ?? buildDay;
        return { ...item, lastmod };
      },
    }),
  ],
});
