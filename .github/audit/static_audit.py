"""Inspeção do snapshot: sem serviços externos ou dados de visitantes."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
from collections import Counter
import xml.etree.ElementTree as ET
import json, os

ROOT = Path.cwd().resolve()
SITE = "https://joaopaulof182-lang.github.io"
OUT = ROOT / "audit-results"
OUT.mkdir(exist_ok=True)
ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
issues = []
pages = []
def issue(page, severity, check, detail):
    issues.append(dict(page=page, severity=severity, check=check, detail=detail))
class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags = []
    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))
    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

def local_path(url):
    u = urlsplit(url)
    path = unquote(u.path).lstrip("/")
    f = (ROOT / path).resolve()
    if not f.is_relative_to(ROOT):
        return None
    if f.is_dir() or u.path.endswith("/"):
        f = f / "index.html"
    return f

root = ET.parse("sitemap.xml").getroot()
urls = [(e.text or "").strip() for e in root.findall("s:url/s:loc", ns)]
if not urls:
    issue("sitemap.xml", "erro", "sitemap", "Nenhuma URL encontrada")
for u, n in Counter(urls).items():
    if n > 1: issue("sitemap.xml", "erro", "URL duplicada", u)
for url in sorted(set(urls)):
    if urlsplit(url).netloc != urlsplit(SITE).netloc or urlsplit(url).scheme != "https":
        issue("sitemap.xml", "erro", "origem", url)
        continue
    file = local_path(url)
    if not file or not file.is_file():
        issue(url, "erro", "arquivo inexistente", url)
        continue
    page = Page()
    page.feed(file.read_text(encoding="utf-8"))
    tags = page.tags
    h1 = sum(t == "h1" for t, a in tags)
    if h1 != 1: issue(url, "aviso", "H1", str(h1))
    if not any(t == "html" and a.get("lang") for t, a in tags): issue(url, "erro", "idioma", "lang ausente")
    if not any(t == "meta" and a.get("name") == "viewport" for t, a in tags): issue(url, "erro", "viewport", "ausente")
    if not any(t == "meta" and a.get("name") == "description" and a.get("content") for t, a in tags): issue(url, "aviso", "description", "ausente")
    canon = [a.get("href") for t, a in tags if t == "link" and a.get("rel") == "canonical"]
    if canon != [url]: issue(url, "erro", "canonical", str(canon))
    if any(t == "meta" and a.get("name") == "robots" and "noindex" in (a.get("content") or "").lower() for t, a in tags): issue(url, "erro", "noindex", "URL indexável no sitemap")
    ids = Counter(a["id"] for t, a in tags if a.get("id"))
    for i, n in ids.items():
        if n > 1: issue(url, "erro", "ID duplicado", i)
    for tag, a in tags:
        if tag == "img":
            if "alt" not in a: issue(url, "erro", "alt ausente", a.get("src", ""))
            if not (a.get("width") and a.get("height")): issue(url, "aviso", "dimensões da imagem", a.get("src", ""))
        attr = "href" if tag in ("a", "link") else "src" if tag in ("script", "img") else None
        if attr and a.get(attr):
            target = urljoin(url, a[attr])
            v = urlsplit(target)
            if v.scheme in ("http", "https") and v.netloc == urlsplit(SITE).netloc:
                path = local_path(target)
                if not path or not path.is_file():
                    issue(url, "erro", "link interno", a[attr])
    pages.append(dict(url=url, bytes=file.stat().st_size, h1=h1))
report = dict(commit=os.environ.get("GITHUB_SHA","local"), pages=pages, issues=issues)
(OUT / "static.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
for i in issues:
    print(i["severity"], i["page"], i["check"], i["detail"])
print(f"{len(pages)} páginas; {len(issues)} ocorrências")
