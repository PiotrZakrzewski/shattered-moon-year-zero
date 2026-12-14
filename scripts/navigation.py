"""Synchronise the static sidebar on the existing pages, including offline copies."""
from html import escape
from pathlib import Path
import re

DOCS = Path(__file__).resolve().parents[1] / "docs"
GROUPS = {
    "Start here": {"index": "Introduction", "human-timeline": "Timeline",
                   "concept-art": "Concept art"},
    "Atlas": {"locations": "Places & routes", "maps": "Surface map"},
    "Environment": {"geography": "Surface conditions", "astronomy": "Debris & orbits"},
    "Life on Dione": {"society": "Society & belief", "economy": "Economy & transport",
                      "technology-and-science": "Power & engines"},
}

def sidebar(current):
    items = ['''<aside class="guide">
  <div class="guide-bar">
    <a class="brand" href="index.html">
      <svg viewBox="0 0 52 52" width="46" height="46" fill="currentColor" aria-hidden="true">
        <path d="M37 9A19 19 0 0 0 8 31l11-3 5-10 5 1zM14 39a19 19 0 0 0 30-19l-10 4-5 10-5-1z"/>
        <path d="m38 12 4 3-6 4-3-1zm-13 9 5 2-4 5-4-1zm-12 9 4 2-6 4zM43 6l4 2-5 2z"/>
        <ellipse cx="26" cy="26" rx="28" ry="7" transform="rotate(-34 26 26)" fill="none" stroke="currentColor" stroke-width="1.25"/>
      </svg>
      <span>Shattered Moon<small>Year Zero</small></span>
    </a>
    <button class="find" type="button" aria-label="Find a topic" aria-haspopup="dialog" hidden>
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="m13 13 5 5"/></svg>
      <span>Find a topic</span><kbd>/</kbd>
    </button>
    <button type="button" class="menu" aria-controls="chapters" aria-expanded="false" hidden>Menu</button>
  </div>
  <nav id="chapters" aria-label="Guide">''']
    for group, pages in GROUPS.items():
        items.append(f'    <div><h2>{escape(group)}</h2>')
        for page, title in pages.items():
            state = ' aria-current="page"' if current == page else ''
            items.append(f'      <a href="{page}.html"{state}>{escape(title)}</a>')
        items.append('    </div>')
    return '\n'.join(items + ['  </nav>', '</aside>'])

if __name__ == "__main__":
    for path in DOCS.glob("*.html"):
        source = path.read_text(encoding="utf-8")
        updated = re.sub(r'<aside class="guide">.*?</aside>', sidebar(path.stem), source,
                         count=1, flags=re.S)
        if updated != source:
            path.write_text(updated, encoding="utf-8")
