import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const browser = process.env.CHROME_PATH === "off" ? undefined : [
  process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
].find(path => path && existsSync(path));

const cache = "node_modules/.cache/sunrise/diagrams";
const library = "node_modules/mermaid/dist/mermaid.min.js";

async function render(block, hash) {
  const dir = await mkdtemp(join(tmpdir(), "sunrise-diagram-"));
  try {
    const page = join(dir, "render.html");
    // Read Shiki's escaped code as text, never interpolate Markdown into JavaScript.
    await writeFile(page, `<!doctype html><meta charset="utf-8">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src file: 'unsafe-inline'">
      <script src="${pathToFileURL(library)}"></script>
      <template>${block}</template><output></output>
      <script>
        const code = document.querySelector("template").content.textContent;
        mermaid.initialize({ startOnLoad: false });
        (async () => {
          const images = {};
          for (const theme of ["neutral", "dark"]) {
            mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme,
              deterministicIds: true, deterministicIDSeed: "${hash}", flowchart: { htmlLabels: false } });
            const { svg } = await mermaid.render("diagram-" + theme, code);
            const el = new DOMParser().parseFromString(svg, "text/html").querySelector("svg");
            images[theme] = new XMLSerializer().serializeToString(el);
          }
          document.querySelector("output").textContent = encodeURIComponent(JSON.stringify(images));
        })();
      </script>`);
    const dom = execFileSync(browser, [
      "--headless", "--disable-gpu", "--disable-background-networking", "--no-first-run",
      "--user-data-dir=" + join(dir, "profile"), "--virtual-time-budget=10000",
      "--dump-dom", pathToFileURL(page).href,
    ], { timeout: 30000, encoding: "utf8", maxBuffer: 8 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
    const data = dom.match(/<output>([^<]+)<\/output>/)?.[1];
    if (!data) throw new Error("Mermaid SVG generation failed");
    const images = JSON.parse(decodeURIComponent(data));
    for (const theme of ["neutral", "dark"]) {
      await writeFile(`${cache}/${hash}-${theme}.svg`, images[theme]);
    }
  } finally {
    await rm(dir, { recursive: true, force: true, maxRetries: 3 });
  }
}

export async function diagrams(base) {
  await mkdir(cache, { recursive: true });
  const posts = JSON.parse(await readFile("dist/search/index.json", "utf8"));
  const version = JSON.parse(readFileSync("node_modules/mermaid/package.json", "utf8")).version;
  for (const post of posts) {
    const file = "dist" + post.u.slice(base.length) + "index.html";
    const html = await readFile(file, "utf8");
    let result = html;
    for (const [block] of html.matchAll(/<pre\b[^>]*data-language="mermaid"[^>]*>[\s\S]*?<\/pre>/g)) {
      const hash = createHash("sha256").update("diagram-v1:" + version + block).digest("hex").slice(0, 20);
      const themes = ["neutral", "dark"];
      if (!themes.every(t => existsSync(`${cache}/${hash}-${t}.svg`))) await render(block, hash);
      for (const theme of themes) {
        const name = `${hash}-${theme}.svg`;
        await copyFile(cache + "/" + name, "dist/_astro/" + name);
      }
      const images = themes.map(t => `<img class="diagram-${t}" src="${base}/_astro/${hash}-${t}.svg" alt="流程图">`).join("");
      result = result.replace(block, () => `<figure class="mermaid-figure">${images}</figure>`);
    }
    if (html !== result) await writeFile(file, result);
  }
}
