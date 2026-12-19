"""Validate the static build without contacting external services."""
import json
import os
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree as ET

dist = Path("dist")
site = os.getenv("SITE_URL", "https://blog.sunrise1024.top").rstrip("/")
base = os.getenv("BASE_PATH", "/").rstrip("/") + "/"
root = site + base
errors = set()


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
expected = {root + "posts/" + p.relative_to("src/content/posts").with_suffix("").as_posix() + "/"
            for p in Path("src/content/posts").rglob("*.md")}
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
