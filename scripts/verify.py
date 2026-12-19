"""Validate the static build without contacting external services."""
import json
import os
import subprocess
import re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree as ET

dist = Path("dist")
site = os.getenv("SITE_URL", "https://blog.sunrise1024.top").rstrip("/")
base = os.getenv("BASE_PATH", "/").rstrip("/") + "/"
root = site + base
errors = set()
alt_issues = Counter()
placeholder = re.compile(r"^(?:在这里插入图片描述|请添加图片描述|alt text|图片说明|.*\.(?:png|jpe?g|webp|gif)|)$", re.I)


def check(url, source, page=root):
    target = urlsplit(urljoin(page, url))
    if target.netloc != urlsplit(site).netloc or target.scheme not in ("http", "https"):
        return
    path = unquote(target.path)
    if path.startswith(base):
        file = dist / path[len(base):]
        if file.is_dir():
            file /= "index.html"
        if file.is_file():
            return
    errors.add(f"{source}: {url}")


class Links(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key == "srcset" and value and not value.startswith("data:"):
                for candidate in value.split(","):
                    if candidate.strip():
                        check(candidate.split()[0], self.source, self.page)
            if key in ("href", "src", "data-index", "data-original", "data-build-url") and value:
                check(value, self.source, self.page)

        values = dict(attrs)
        if tag == "img" and "/images/posts/" in (values.get("data-original") or values.get("src") or ""):
            if placeholder.fullmatch((values.get("alt") or "").strip()):
                alt_issues[self.source.parent.name] += 1
        if tag == "img" and "data-original" in values:
            if not all(values.get(k) for k in ("width", "height", "loading", "decoding")):
                errors.add(f"Missing image dimensions or loading strategy: {self.source}")


stamp = json.loads((dist / "build.json").read_text(encoding="utf-8"))
if not stamp.get("date") or not stamp.get("text"):
    errors.add("Missing build timestamp")
noindex = set()
pages = list(dist.rglob("*.html"))
for file in pages:
    parser = Links()
    parser.source = file
    parser.page = root + file.relative_to(dist).as_posix()
    html = file.read_text(encoding="utf-8")
    if 'name="robots" content="noindex' in html:
        noindex.add(parser.page.removesuffix("index.html"))
    parser.feed(html)
    parser.close()

posts = json.loads((dist / "search/index.json").read_text(encoding="utf-8"))
source = json.loads(subprocess.check_output(["node", "scripts/content.mjs"]))
expected = {root + "posts/" + slug + "/" for slug in source["published"]}
for slug in source["drafts"]:
    for folder in ("posts", "article", "images/posts"):
        if (dist / folder / slug).exists():
            errors.add(f"Draft leaked into {folder}: {slug}")
if alt_issues:
    print(f"正文图片说明待完善：{sum(alt_issues.values())} 张，涉及 {len(alt_issues)} 篇文章")
    for slug, count in sorted(alt_issues.items()):
        print(f"  src/content/posts/{slug}.md ({count})")
search = [urljoin(root, p["u"]) for p in posts]
rss = ET.parse(dist / "rss.xml")
feed = [item.findtext("link") for item in rss.findall("./channel/item")]
for name, urls in [("search", search), ("rss", feed)]:
    if not expected or len(urls) != len(expected) or set(urls) != expected:
        errors.add(f"{name}: missing, duplicate or unexpected articles: {expected ^ set(urls)}")
    for url in urls:
        check(url, name)

locations = set()
for loc in ET.parse(dist / "sitemap-index.xml").iterfind(".//{*}loc"):
    if not loc.text.startswith(root):
        raise ValueError(loc.text)
    for entry in ET.parse(dist / loc.text[len(root):]).iterfind(".//{*}loc"):
        locations.add(entry.text)
        check(entry.text, "sitemap")
if not (expected | {root}) <= locations:
    errors.add(f"sitemap missing: {(expected | {root}) - locations}")
if locations & noindex:
    errors.add(f"noindex pages in sitemap: {locations & noindex}")
for url in search:
    slug = url[len(root + "posts/"):-1]
    legacy = dist / "article" / slug / "index.html"
    if f'href="{base}posts/{slug}/"' not in legacy.read_text(encoding="utf-8"):
        errors.add(f"Invalid legacy article redirect: {slug}")
if errors:
    raise SystemExit("\n".join(sorted(errors)))
print(f"Verified {len(pages)} HTML pages, {len(posts)} articles, search, RSS and sitemap.")
