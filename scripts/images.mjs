// Optimize rendered Markdown only. Original URLs still work for RSS and zoom.
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve, sep } from "node:path";
import sharp from "sharp";

const cache = "node_modules/.cache/sunrise/images";
const base = (process.env.BASE_PATH || "/").replace(/\/+$/, "");
const root = resolve("dist/images/posts");
const posts = JSON.parse(await readFile("dist/search/index.json", "utf8"));
const variants = new Map();
const output = "dist/_astro";
await mkdir(cache, { recursive: true });
await mkdir(output, { recursive: true });
let encoded = 0;

async function optimize(file) {
  const bytes = await readFile(file);
  const image = sharp(bytes);
  const meta = await image.metadata();
  if (meta.pages > 1 || !meta.width || !meta.height) return null;
  const { width, height } = meta.autoOrient;
  const hash = createHash("sha256").update("webp-v1-q86:" + sharp.versions.sharp).update(bytes).digest("hex").slice(0, 20);
  const sources = [];
  for (const size of new Set([Math.min(width, 640), Math.min(width, 1536)])) {
    const name = `post-${hash}-${size}.webp`;
    const path = `${cache}/${name}`;
    if (!existsSync(path)) {
      const buf = await image.clone().autoOrient().resize({ width: size }).webp({ quality: 86 }).toBuffer();
      await writeFile(path, buf);
      encoded++;
    }
    if ((await stat(path)).size >= bytes.length) {
      // Flat-color screenshots can be far smaller without quantization or scaling.
      if (size === Math.min(width, 1536)) {
        const lossless = `post-${hash}-lossless.webp`;
        const originalSize = `${cache}/${lossless}`;
        if (!existsSync(originalSize)) {
          await image.clone().autoOrient().webp({ lossless: true }).toFile(originalSize);
          encoded++;
        }
        if ((await stat(originalSize)).size < bytes.length) {
          await copyFile(originalSize, `${output}/${lossless}`);
          sources.push({ url: `${base}/_astro/${lossless}`, size: width });
        }
      }
      continue;
    }
    await copyFile(path, `${output}/${name}`);
    sources.push({ url: `${base}/_astro/${name}`, size });
  }
  return { width, height, sources };
}

async function render(post) {
  const path = "dist" + post.u.slice(base.length) + "index.html";
  const html = await readFile(path, "utf8");
  const parts = [];
  let offset = 0;
  let first = true;
  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = match[0];
    const src = tag.match(/\ssrc="([^"]+)"/)?.[1];
    if (!src?.startsWith(base + "/images/posts/") || !/\.(png|jpe?g|webp)$/i.test(src) || /\ssrcset=/.test(tag)) continue;
    const file = resolve("dist", "." + decodeURIComponent(src.slice(base.length)));
    if (!file.startsWith(root + sep)) throw new Error("Unexpected image path: " + file);
    if (!variants.has(file)) variants.set(file, optimize(file));
    const asset = await variants.get(file);
    if (!asset) continue;
    const { width, height, sources } = asset;
    const attrs = [];
    if (!/\s(width|height)=/.test(tag)) attrs.push(`width="${width}" height="${height}"`);
    if (!/\sloading=/.test(tag)) attrs.push(`loading="${first ? "eager" : "lazy"}"`);
    if (!/\sdecoding=/.test(tag)) attrs.push('decoding="async"');
    first = false;
    let replacement = tag;
    if (sources.length) {
      attrs.push(`data-original="${src}"`);
      const largest = sources.at(-1);
      if (largest.size >= Math.min(width, 1536)) {
        replacement = tag.replace(`src="${src}"`, `src="${largest.url}"`);
      }
      const candidates = sources.map(s => `${s.url} ${s.size}w`);
      if (largest.size < Math.min(width, 1536)) candidates.push(`${src} ${width}w`);
      if (candidates.length > 1) attrs.push(`srcset="${candidates.join(", ")}" sizes="(max-width: 768px) 94vw, 760px"`);
    }
    parts.push(html.slice(offset, match.index), replacement.replace("<img ", `<img ${attrs.join(" ")} `));
    offset = match.index + tag.length;
  }
  if (offset) await writeFile(path, parts.join("") + html.slice(offset));
}

const queue = [...posts];
await Promise.all(Array.from({ length: 3 }, async () => {
  while (queue.length) await render(queue.pop());
}));
console.log(`Processed ${variants.size} images, encoded ${encoded} new variants`);
