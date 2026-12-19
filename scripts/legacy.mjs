// Static hosts use the HTML fallback. Caddy can serve the same map as HTTP 301s.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tagToSlug } from "../src/utils/tags.ts";

const posts = JSON.parse(readFileSync("dist/search/index.json", "utf8"));
const base = (process.env.BASE_PATH || "/").replace(/\/+$/, "");
if (!/^(?:\/[\w-]+)*$/.test(base)) throw new Error("Invalid BASE_PATH");
const routes = new Map();
function redirect(from, to) {
  if (!from.split("/").every(s => /^[\p{L}\p{N}_.+ -]+$/u.test(s) && !/^\.+$/.test(s))) return;
  if (!/^\/[\p{L}\p{N}_/-]+\/$/u.test(to) || !existsSync(`dist${to}index.html`)) {
    throw new Error(`Invalid redirect target: ${to}`);
  }
  if (routes.has(from) && routes.get(from) !== to) throw new Error(`Ambiguous redirect: ${from}`);
  routes.set(from, to);
}

for (const post of posts) {
  const slug = post.u.slice(base.length + "/posts/".length, -1);
  redirect("article/" + slug, "/posts/" + slug + "/");
  for (const tag of post.tags) {
    const slug = tagToSlug(tag);
    redirect("tag/" + tag, "/tags/" + slug + "/");
    redirect("tag/" + slug, "/tags/" + slug + "/");
  }
}
redirect("blog/1", "/posts/");
for (let n = 2; existsSync(`dist/posts/page/${n}/index.html`); n++) {
  redirect("blog/" + n, `/posts/page/${n}/`);
}
// Keep the former lowercase c++ link until a real C tag occupies it.
if (routes.has("tag/c++") && !existsSync("dist/tags/c")) redirect("tags/c", "/tags/cpp/");

const rules = [];
for (const [from, to] of routes) {
  const target = base + to;
  const dir = "dist/" + from;
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + "/index.html", `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>页面已迁移</title><meta name="robots" content="noindex"><link rel="canonical" href="${target}"><script>location.replace("${target}"+location.search+location.hash)</script><meta http-equiv="refresh" content="0;url=${target}"><a href="${target}">前往新地址</a></html>`);
  for (const suffix of ["", "/"]) rules.push(`redir "${base}/${from}${suffix}" "${target}" 301`);
}
writeFileSync(".astro/legacy.caddy", rules.join("\n") + "\n");
console.log(`Generated ${routes.size} legacy redirects`);
