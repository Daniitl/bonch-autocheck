#!/usr/bin/env python3
"""Optional bundler: inlines ./css/*.css and ./js/*.js back into a single dist/index.html.

Use this only if your Android/iOS host loads HTML via loadDataWithBaseURL() from a single string
instead of loading index.html from assets/. Standard assets/ multi-file loading works out of the box.
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist" / "index.html"


def build() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")

    css_chunks = []
    def replace_css(match: re.Match) -> str:
        rel = match.group(1)
        css_chunks.append(f"/* === {rel} === */\n" + (ROOT / rel).read_text(encoding="utf-8"))
        return ""

    html = re.sub(r'[ \t]*<link\s+rel="stylesheet"\s+href="\./(css/[^"]+)"\s*/?>\r?\n?', replace_css, html)
    if css_chunks:
        style_block = "  <style>\n" + "\n".join(css_chunks) + "  </style>\n</head>"
        html = html.replace("</head>", style_block, 1)

    js_chunks = []
    def replace_js(match: re.Match) -> str:
        rel = match.group(1)
        code = (ROOT / rel).read_text(encoding="utf-8")
        code = re.sub(r"^'use strict';\s*", "", code)
        js_chunks.append(f"/* === {rel} === */\n" + code)
        return ""

    html = re.sub(r'[ \t]*<script\s+src="\./(js/[^"]+)"></script>\r?\n?', replace_js, html)
    if js_chunks:
        script_block = "  <script>\n(function () {\n'use strict';\n" + "\n".join(js_chunks) + "\n})();\n  </script>\n</body>"
        html = html.replace("</body>", script_block, 1)

    DIST.parent.mkdir(parents=True, exist_ok=True)
    DIST.write_text(html, encoding="utf-8")
    print(f"Built single-file bundle: {DIST} ({DIST.stat().st_size:,} bytes)")


if __name__ == "__main__":
    build()
