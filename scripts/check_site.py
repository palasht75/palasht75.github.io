"""Check static portfolio links and assets without third-party dependencies."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re

ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.ids = []
        self.links = []
        self.headings = 0
        self.errors = []
        self.feed(path.read_text())

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            self.ids.append(attrs["id"])
        if tag == "h1":
            self.headings += 1
        if tag == "img" and not attrs.get("alt"):
            self.errors.append("Image missing alternative text")
        if tag == "a" and attrs.get("target") == "_blank":
            if "noopener" not in attrs.get("rel", "").split():
                self.errors.append("New-tab link missing noopener")
        for attr in ("href", "src", "data-embed-src"):
            if attrs.get(attr):
                self.links.append(attrs[attr])
        if attrs.get("srcset"):
            self.links.extend(item.strip().split()[0] for item in attrs["srcset"].split(","))
        if tag == "meta" and attrs.get("property") == "og:image":
            self.links.append(attrs["content"])


pages = {path: Page(path) for path in ROOT.rglob("*.html") if ".git" not in path.parts}
errors = []
checked = 0
# These are the original videos and posts, recovered from the site's media page.
# Keep their direct links usable even if third-party embeds or scripts fail.
original_media = {
    "https://www.youtube.com/watch?v=tGOLaD2Zu2c",
    "https://www.youtube.com/watch?v=od_AkgvJqq4",
    "https://www.linkedin.com/feed/update/urn:li:share:7034522317976133633/",
    "https://www.linkedin.com/feed/update/urn:li:ugcPost:7028233620934844417/",
    "https://www.linkedin.com/feed/update/urn:li:activity:7030875831258267648/",
}
home = pages[ROOT / "index.html"]
for link in sorted(original_media - set(home.links)):
    errors.append(f"index.html: original media link missing: {link}")
for path, page in pages.items():
    label = str(path.relative_to(ROOT))
    errors.extend(f"{label}: {error}" for error in page.errors)
    duplicates = [key for key, count in Counter(page.ids).items() if count > 1]
    if duplicates:
        errors.append(f"{label}: duplicate IDs: {duplicates}")
    if path.name == "index.html" and path.parent == ROOT and page.headings != 1:
        errors.append(f"{label}: expected exactly one h1")
    for link in page.links:
        parsed = urlsplit(link)
        if parsed.scheme in ("mailto", "tel", "data"):
            continue
        if parsed.netloc and parsed.netloc != "palasht75.github.io":
            continue
        # Other repositories have Pages sites on the same GitHub Pages host.
        if parsed.netloc and not parsed.path.startswith(("/assets/", "/#")) and parsed.path != "/":
            continue
        if parsed.path:
            target = (ROOT / unquote(parsed.path).lstrip("/")) if parsed.path.startswith("/") else (path.parent / unquote(parsed.path))
            if target.is_dir():
                target = target / "index.html"
        else:
            target = path
        if not target.is_file():
            errors.append(f"{label}: missing local target {link}")
        elif parsed.fragment and target in pages and parsed.fragment not in pages[target].ids:
            errors.append(f"{label}: missing fragment {link}")
        checked += 1
for css in (ROOT / "assets").rglob("*.css"):
    for url in re.findall(r"url\(['\"]?([^)'\"]+)", css.read_text()):
        if url.startswith("/") and not (ROOT / url.lstrip("/")).is_file():
            errors.append(f"{css.relative_to(ROOT)}: missing asset {url}")
        checked += 1
if errors:
    raise SystemExit("\n".join(errors))
print(f"PASS: {len(pages)} HTML files; {checked} local links, fragments, and CSS assets; all 5 original media links preserved.")
