import { satteri } from "@astrojs/markdown-satteri";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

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

export default defineConfig({
  site: process.env.SITE_URL || "https://blog.sunrise1024.top",
  base: base || "/",
  markdown: { processor: satteri({ hastPlugins: base ? [prefixMarkdownUrls] : [] }) },
  prefetch: { defaultStrategy: "hover", prefetchAll: false },
  trailingSlash: "always",
  integrations: [
    sitemap({
      filter: (page) => !["404", "search", "clipboard"].some(
        (route) => new URL(page).pathname === `${base}/${route}/`,
      ),
    }),
  ],
});
