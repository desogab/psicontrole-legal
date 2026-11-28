from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree


ROOT = Path(__file__).resolve().parent.parent
ORIGIN = "https://psicontrole.app.br"
LOCALES = ("pt-BR", "en", "es-ES", "es-419")
PAGE_TYPES = ("", "privacy.html", "terms.html")
NAMESPACES = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "h": "http://www.w3.org/1999/xhtml"}


class Page(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.language = None
        self.canonical = None
        self.alternates = {}
        self.language_links = {}
        self.selected_language_links = []
        self.ids = set()
        self.references = []
        self.effective_dates = []
        self.section_shape = []
        self.feed(file.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        self.references.extend(attrs[key] for key in ("href", "src", "poster") if attrs.get(key))
        if "srcset" in attrs:
            self.references.extend(candidate.split()[0] for candidate in attrs["srcset"].split(",") if candidate.strip())
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if tag == "html":
            self.language = attrs.get("lang")
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs.get("href")
        if tag == "link" and attrs.get("rel") == "alternate" and attrs.get("hreflang"):
            self.alternates[attrs["hreflang"]] = attrs.get("href")
        if tag == "a" and attrs.get("lang") and attrs.get("href"):
            self.language_links.setdefault(attrs["lang"], set()).add(attrs["href"])
            if attrs.get("aria-current") == "page":
                self.selected_language_links.append(attrs["lang"])
        if tag == "time" and attrs.get("datetime"):
            self.effective_dates.append(attrs["datetime"])
        if tag in ("h2", "h3") or "legal-section" in attrs.get("class", "").split():
            self.section_shape.append(tag)


def route_file(route):
    path = ROOT / unquote(route).lstrip("/")
    return path / "index.html" if path.is_dir() else path


def validate():
    alternates = {kind: {lang: f"{ORIGIN}/{lang}/{kind}" for lang in LOCALES} for kind in PAGE_TYPES}
    sitemap = ElementTree.parse(ROOT / "sitemap.xml")
    entries = {
        entry.findtext("s:loc", namespaces=NAMESPACES): {
            link.attrib["hreflang"]: link.attrib["href"] for link in entry.findall("h:link", NAMESPACES)
        }
        for entry in sitemap.findall("s:url", NAMESPACES)
    }
    expected_sitemap = {url: translations for translations in alternates.values() for url in translations.values()}
    errors = []
    pages = {}
    signatures = {}
    reference_count = 0

    def expect(condition, message):
        if not condition:
            errors.append(message)

    expect(entries == expected_sitemap, "sitemap.xml: expected all localized URLs and reciprocal hreflang links")
    for url in [ORIGIN + "/", *expected_sitemap]:
        pages[route_file(urlsplit(url).path)] = Page(route_file(urlsplit(url).path))

    for url in [ORIGIN + "/", *expected_sitemap]:
        route = urlsplit(url).path
        source = route_file(route)
        page = pages[source]
        for reference in page.references:
            target = urlsplit(urljoin(url, reference))
            if target.netloc != urlsplit(ORIGIN).netloc:
                continue
            reference_count += 1
            file = route_file(target.path)
            expect(file.is_file(), f"{route}: missing target {reference}")
            if file in pages and target.fragment:
                expect(unquote(target.fragment) in pages[file].ids, f"{route}: missing fragment {reference}")

        if route == "/":
            continue
        _, lang, kind = route.split("/", 2)
        expect(page.language == lang and page.canonical == url, f"{route}: wrong lang or canonical URL")
        expect(page.alternates == alternates[kind], f"{route}: incorrect hreflang links")
        expect(page.selected_language_links == [lang], f"{route}: current language must be marked on one link")
        for translation, expected_url in alternates[kind].items():
            targets = {urljoin(url, link) for link in page.language_links.get(translation, ())}
            expect(expected_url in targets, f"{route}: missing link for {translation}")
        if kind:
            try:
                [effective_date] = page.effective_dates
                date.fromisoformat(effective_date)
            except ValueError:
                errors.append(f"{route}: expected one valid effective date")
            signatures.setdefault(kind, []).append((page.section_shape, page.effective_dates))

    for kind, localized in signatures.items():
        expect(all(signature == localized[0] for signature in localized), f"{kind}: sections or dates differ by locale")
    expect(signatures["privacy.html"][0][1] == signatures["terms.html"][0][1], "privacy and terms effective dates differ")

    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Checked {len(pages)} pages, {reference_count} internal references, and {len(entries)} sitemap entries.")


if __name__ == "__main__":
    validate()
