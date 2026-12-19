import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { setImmediate } from "node:timers/promises";

const html = readFileSync("dist/search/index.html", "utf8");
const script = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
  .find(([, code]) => code.includes("search-results"))[1];
const posts = JSON.parse(readFileSync("dist/search/index.json", "utf8"));
const index = html.match(/data-index="([^"]+)"/)[1];
const records = Array.from({ length: 60 }, () => ({
  ...posts[0], x: "x".repeat(12500) + " searchTestToken <script>",
}));
let submit;
let requests = 0;
const input = { addEventListener() {} };
const results = { replaceChildren() { this.innerHTML = ""; } };
const elements = {
  "search-form": { dataset: { index }, addEventListener(_, handler) { submit = handler; } },
  "search-input": input,
  "search-status": {},
  "search-results": results,
};
runInNewContext(script, {
  document: { getElementById: id => elements[id] },
  window: { location: new URL("https://example.org/search/"), history: { replaceState() {} } },
  URL, URLSearchParams,
  fetch: async url => {
    requests++;
    assert.equal(url, index);
    return { ok: true, json: () => records };
  },
});
assert.equal(requests, 0);
for (const query of ["missing", "searchTestToken"]) {
  input.value = query;
  submit({ preventDefault() {} });
}
await setImmediate();
assert.equal(requests, 1);
assert.equal(results.innerHTML.match(/class="search-result"/g)?.length, 60);
assert.ok(results.innerHTML.includes(`href="${posts[0].u}"`));
assert.ok(results.innerHTML.includes("&lt;script&gt;"));
