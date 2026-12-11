"""Add the top bar (Name / Learning tools / course / tool), set the tab title, the page
language and the meta description on every course tool page listed under "courses" in
lib/data/projects.json.

    python3 scripts/tools/add-bars.py

Run it after adding, renaming or rebuilding a tool. It is safe to run repeatedly.
"""
import html
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
cfg = json.load(open(os.path.join(ROOT, "lib", "data", "projects.json"), encoding="utf-8"))
SITE_NAME = re.search(r"name:\s*'([^']+)'", open(os.path.join(ROOT, "lib", "site.js"), encoding="utf-8").read()).group(1)
E = html.escape

BAR_START, BAR_END = "<!-- site-bar:start -->", "<!-- site-bar:end -->"
OLD_BARS = [("<!-- study-bar:start -->", "<!-- study-bar:end -->"), (BAR_START, BAR_END)]
BAR_CSS = """<style>
#site-bar{all:initial;display:flex;flex-wrap:wrap;gap:2px 6px;align-items:baseline;box-sizing:border-box;width:100%;position:relative;z-index:60;
 font:450 13px/1.4 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#5b6776;background:#fff;border-bottom:1px solid #e5e7eb;
 padding:7px max(16px,env(safe-area-inset-right,0px)) 7px max(16px,env(safe-area-inset-left,0px))}
#site-bar a{all:unset;cursor:pointer;color:#5b6776}
#site-bar a:hover{color:#0068c9;text-decoration:underline}
#site-bar a:focus-visible{outline:2px solid #0068c9;outline-offset:2px;border-radius:2px}
#site-bar b{all:unset;color:#111;font-weight:600}
#site-bar i{all:unset;color:#b0b7c3}
@media (pointer:coarse){#site-bar{padding-block:0}#site-bar a{display:inline-block;padding-block:12px}}
@media (prefers-color-scheme:dark){#site-bar{color:#9aa5b4;background:#111;border-bottom-color:#2a2f36}#site-bar a{color:#9aa5b4}#site-bar a:hover{color:#6cb6ff}#site-bar b{color:#f3f4f6}#site-bar i{color:#4b5563}}
</style>"""


def bar(course, item):
    sep = "<i>/</i>"
    crumbs = [f'<a href="/">{E(SITE_NAME)}</a>', sep, '<a href="/projects/learning">Learning tools</a>', sep,
              f'<span>{E(course["code"])}</span>', sep, f'<b>{E(item["name"])}</b>']
    return f'{BAR_START}\n{BAR_CSS}\n<nav id="site-bar" aria-label="Site">{" ".join(crumbs)}</nav>\n{BAR_END}'


def add_bar(course, item):
    path = os.path.join(ROOT, "public", "tools", item["slug"], "index.html")
    page = open(path, encoding="utf-8").read()
    for start, end in OLD_BARS:
        page = re.sub(r"\n?" + re.escape(start) + r".*?" + re.escape(end) + r"\n?", "", page, flags=re.S)
    title = f'{item["name"]} · {course["code"]} – {SITE_NAME}'
    page, n = re.subn(r"<title>.*?</title>", lambda m: f"<title>{E(title)}</title>", page, count=1, flags=re.S)
    if not n:
        raise SystemExit(f"{path}: no <title> tag")
    page = re.sub(r"<html(?![^>]*\blang=)", '<html lang="en"', page, count=1, flags=re.I)
    desc = f'<meta name="description" content="{E(item["desc"])}">'
    page = re.sub(r'\n?<meta name="description"[^>]*>', "", page)
    # in <head>, where crawlers read it (some tool pages keep their <title> in the body)
    page = page.replace("</head>", "\n" + desc + "</head>", 1) if "</head>" in page else page.replace("</title>", "</title>\n" + desc, 1)
    # a page's own "Skip to content" link stays the first thing a keyboard user reaches
    page, n = re.subn(r'(<a\b[^>]*class="skip"[^>]*>.*?</a>)', lambda m: m.group(1) + "\n" + bar(course, item) + "\n", page, count=1, flags=re.S)
    if not n:
        page, n = re.subn(r"(<body[^>]*>)", lambda m: m.group(1) + "\n" + bar(course, item) + "\n", page, count=1, flags=re.I)
    if not n:
        raise SystemExit(f"{path}: no <body> tag")
    open(path, "w", encoding="utf-8").write(page)
    print("bar", item["slug"])


for c in cfg["courses"]:
    for it in c["items"]:
        if "slug" in it:
            add_bar(c, it)
