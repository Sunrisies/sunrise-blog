import assert from "node:assert/strict";
// Exercise the actual built client without touching the public statistics API.
const { readFileSync } = await import("node:fs");
const { runInNewContext } = await import("node:vm");
const { setImmediate } = await import("node:timers/promises");
const first = JSON.parse(readFileSync("dist/search/index.json", "utf8"))[0];
const slug = first.u.split("/posts/")[1];
const html = readFileSync("dist/posts/" + slug + "index.html", "utf8");
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const client = scripts.find(s => s.includes("sunrise-viewed"));
assert.ok(client);
for (const [status, code, expected] of [[500, 500, false], [200, 400, false], [200, 200, true]]) {
  let saved = false;
  const views = {};
  const page = { dataset: { apiBase: "/test" }, getAttribute: () => "new" };
  runInNewContext(client, {
    document: { querySelector: selector => ({
      "[data-post-uuid]": page, "[data-article-views]": views,
    })[selector] },
    sessionStorage: { getItem() {}, setItem() { saved = true; } },
    fetch: async path => path.endsWith("/view")
      ? Response.json({ code }, { status })
      : Response.json({ data: { views: 2, csdn_views: 1 } }),
  });
  await setImmediate();
  assert.equal(saved, expected);
  assert.equal(views.textContent, "3 次观看");
}
const toc = scripts.find(s => s.includes("toc-list"));
let target;
runInNewContext(toc, {
  document: {
    documentElement: { scrollHeight: 1200 },
    querySelector: () => null,
    querySelectorAll: () => [{ getAttribute: () => "#1-安装插件" }],
    getElementById: id => { target = id; },
  },
  window: { addEventListener() {}, innerHeight: 900, scrollY: 0 },
});
assert.equal(target, "1-安装插件");

// A complete increment response and a fresh session hit both avoid the full article GET.
const cache = new Map();
const requests = [];
for (let visit = 0; visit < 2; visit++) {
  const views = {};
  runInNewContext(client, {
    document: { querySelector: selector => ({
      "[data-post-uuid]": { dataset: { apiBase: "/test" }, getAttribute: () => "new" },
      "[data-article-views]": views,
    })[selector] },
    sessionStorage: { getItem: key => cache.get(key), setItem: (key, value) => cache.set(key, value) },
    fetch: async path => {
      requests.push(path);
      return Response.json({ code: 200, data: { views: 5, csdn_views: 2 } });
    },
  });
  await setImmediate();
  assert.equal(views.textContent, "7 次观看");
}
assert.deepEqual(requests, ["/test/posts/new/view"]);
