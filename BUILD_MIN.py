#!/usr/bin/env python3
"""Genera Editor3DD.html minificado usando base_html/base.html."""

import base64
import os
import sys

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SRC_DIR = os.path.join(BASE_DIR, "src")
BASE_HTML_DIR = os.path.join(BASE_DIR, "base_html")
TEMPLATE_PATH = os.path.join(BASE_HTML_DIR, "base.html")
BASE_CSS_PATH = os.path.join(BASE_HTML_DIR, "base.css")
OUTPUT_EMBEDDED = os.path.join(BASE_DIR, "Editor3DD.html")

JS_PRIORITY = {
    "react.production.min.js": 0,
    "react-dom.production.min.js": 1,
}

js_files = []
css_files = []
wasm_files = []
for root, _, files in os.walk(SRC_DIR):
    for f in files:
        full = os.path.join(root, f)
        rel = os.path.relpath(full, SRC_DIR).replace(os.sep, "/")
        if f.endswith(".js"):
            js_files.append((rel, full))
        elif f.endswith(".css"):
            css_files.append((rel, full))
        elif f.endswith(".wasm"):
            wasm_files.append((rel, full))


def js_key(item):
    rel = item[0]
    name = os.path.basename(rel)
    if name == "__tests__.js":
        return (1000, rel)
    if rel.startswith("vendor/"):
        prio = JS_PRIORITY.get(name, 50)
    elif rel.startswith("kernel/"):
        prio = 5 if name == "kernel.js" else 6
    elif rel.startswith("kernell/"):
        prio = 5
    elif rel.startswith("gui/"):
        prio = 10
    elif rel == "lang/lang.js":
        prio = 20
    elif rel.startswith("lang/"):
        prio = 21
    elif rel == "app.js":
        prio = 100
    else:
        prio = 60
    return (prio, rel)


js_files.sort(key=js_key)
css_files.sort(key=lambda item: (0 if item[0].startswith("vendor/") else 50, item[0]))
wasm_files.sort(key=lambda item: item[0])


def minify_js(code):
    result = []
    i = 0
    n = len(code)
    while i < n:
        c = code[i]
        if c in ("'", '"', "`"):
            quote = c
            result.append(c)
            i += 1
            while i < n:
                ch = code[i]
                result.append(ch)
                if ch == "\\":
                    if i + 1 < n:
                        result.append(code[i + 1])
                        i += 2
                        continue
                    i += 1
                    continue
                if ch == quote:
                    i += 1
                    break
                i += 1
            continue
        if c == "/" and i + 1 < n and code[i + 1] == "/":
            while i < n and code[i] != "\n":
                i += 1
            continue
        if c == "/" and i + 1 < n and code[i + 1] == "*":
            i += 2
            while i + 1 < n and not (code[i] == "*" and code[i + 1] == "/"):
                i += 1
            i += 2
            continue
        if c in (" ", "\t", "\r", "\n"):
            if result and result[-1] != " ":
                result.append(" ")
            i += 1
            while i < n and code[i] in (" ", "\t", "\r", "\n"):
                i += 1
            continue
        result.append(c)
        i += 1
    return "".join(result).strip()


def minify_css(code):
    result = []
    i = 0
    n = len(code)
    while i < n:
        if code[i] == "/" and i + 1 < n and code[i + 1] == "*":
            i += 2
            while i + 1 < n and not (code[i] == "*" and code[i + 1] == "/"):
                i += 1
            i += 2
            continue
        result.append(code[i])
        i += 1
    return " ".join("".join(result).split())


def favicon_embedded():
    path = os.path.join(BASE_DIR, "recursos", "svg", "favicon.svg")
    if not os.path.exists(path):
        return ""
    with open(path, "rb") as fh:
        encoded = base64.b64encode(fh.read()).decode("ascii")
    return '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,' + encoded + '">'


def build_min():
    with open(TEMPLATE_PATH, "r", encoding="utf-8") as fh:
        template = fh.read()

    css_chunks = []
    for _, full in css_files:
        with open(full, "r", encoding="utf-8") as fh:
            css_chunks.append(minify_css(fh.read()))
    with open(BASE_CSS_PATH, "r", encoding="utf-8") as fh:
        css_chunks.append(minify_css(fh.read()))
    css_block = "<style>" + "".join(css_chunks) + "</style>"

    js_chunks = []
    for _, full in js_files:
        with open(full, "r", encoding="utf-8") as fh:
            js_chunks.append(minify_js(fh.read()))
    js_block = "<script>" + "".join(js_chunks) + "</script>"

    wasm_block = ""
    if wasm_files:
        wasm_entries = []
        for rel, full in wasm_files:
            with open(full, "rb") as fh:
                encoded = base64.b64encode(fh.read()).decode("ascii")
            wasm_entries.append('"' + rel + '": "data:application/wasm;base64,' + encoded + '"')
        wasm_block = "<script>window.__WASM__=window.__WASM__||{};Object.assign(window.__WASM__,{" + ",".join(wasm_entries) + "});</script>"

    html = template
    html = html.replace("{{TITLE}}", "Editor3DD")
    html = html.replace("{{FAVICON}}", favicon_embedded())
    html = html.replace("{{CSS}}", css_block)
    html = html.replace("{{JS}}", js_block)
    html = html.replace("{{WASM}}", wasm_block)

    with open(OUTPUT_EMBEDDED, "w", encoding="utf-8") as out:
        out.write(html)


def main():
    original_size = os.path.getsize(OUTPUT_EMBEDDED) if os.path.exists(OUTPUT_EMBEDDED) else 0
    build_min()
    new_size = os.path.getsize(OUTPUT_EMBEDDED)
    print("Built minified " + OUTPUT_EMBEDDED)
    print("JS files: " + str(len(js_files)) + " | CSS files: " + str(len(css_files)) + " | WASM files: " + str(len(wasm_files)))
    print("Size before: " + str(original_size) + " bytes | after: " + str(new_size) + " bytes")


if __name__ == "__main__":
    main()
