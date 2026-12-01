import base64
import os
import sys

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SRC_DIR = os.path.join(BASE_DIR, "src")
BASE_HTML_DIR = os.path.join(BASE_DIR, "base_html")
TEMPLATE_PATH = os.path.join(BASE_HTML_DIR, "base.html")
BASE_CSS_PATH = os.path.join(BASE_HTML_DIR, "base.css")
OUTPUT_EMBEDDED = os.path.join(BASE_DIR, "Editor3DD.html")
OUTPUT_DEV = os.path.join(BASE_DIR, "Editor3DD_dev.html")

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


def read_template():
    with open(TEMPLATE_PATH, "r", encoding="utf-8") as fh:
        return fh.read()


def base_css():
    with open(BASE_CSS_PATH, "r", encoding="utf-8") as fh:
        return fh.read()


def favicon_embedded():
    path = os.path.join(BASE_DIR, "recursos", "svg", "favicon.svg")
    if not os.path.exists(path):
        return ""
    with open(path, "rb") as fh:
        encoded = base64.b64encode(fh.read()).decode("ascii")
    return '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,' + encoded + '">'


def favicon_dev():
    path = os.path.join(BASE_DIR, "recursos", "svg", "favicon.svg")
    if not os.path.exists(path):
        return ""
    return '<link rel="icon" type="image/svg+xml" href="recursos/svg/favicon.svg">'


def build_embedded():
    template = read_template()

    css_chunks = []
    for _, full in css_files:
        with open(full, "r", encoding="utf-8") as fh:
            css_chunks.append(fh.read())
    css_chunks.append(base_css())
    css_block = "<style>\n" + "\n".join(css_chunks) + "\n</style>"

    js_chunks = []
    for _, full in js_files:
        with open(full, "r", encoding="utf-8") as fh:
            code = fh.read()
        js_chunks.append("<script>\n" + code + "\n</script>")
    js_block = "\n".join(js_chunks)

    wasm_block = ""
    if wasm_files:
        wasm_entries = []
        for rel, full in wasm_files:
            with open(full, "rb") as fh:
                encoded = base64.b64encode(fh.read()).decode("ascii")
            wasm_entries.append('"' + rel + '": "data:application/wasm;base64,' + encoded + '"')
        wasm_block = "<script>\nwindow.__WASM__ = window.__WASM__ || {};\nObject.assign(window.__WASM__, {" + ", ".join(wasm_entries) + "});\n</script>"

    html = template
    html = html.replace("{{TITLE}}", "Editor3DD")
    html = html.replace("{{FAVICON}}", favicon_embedded())
    html = html.replace("{{CSS}}", css_block)
    html = html.replace("{{JS}}", js_block)
    html = html.replace("{{WASM}}", wasm_block)

    with open(OUTPUT_EMBEDDED, "w", encoding="utf-8") as out:
        out.write(html)


def build_dev():
    template = read_template()

    css_links = []
    for rel, _ in css_files:
        css_links.append('<link rel="stylesheet" href="src/' + rel + '">')
    css_links.append('<link rel="stylesheet" href="base_html/base.css">')
    css_block = "\n".join(css_links)

    js_scripts = []
    for rel, _ in js_files:
        js_scripts.append('<script src="src/' + rel + '"></script>')
    js_block = "\n".join(js_scripts)

    wasm_links = []
    for rel, _ in wasm_files:
        wasm_links.append('<link rel="preload" as="fetch" href="src/' + rel + '" type="application/wasm">')
    wasm_block = "\n".join(wasm_links)

    html = template
    html = html.replace("{{TITLE}}", "Editor3DD Dev")
    html = html.replace("{{FAVICON}}", favicon_dev())
    html = html.replace("{{CSS}}", css_block)
    html = html.replace("{{JS}}", js_block)
    html = html.replace("{{WASM}}", wasm_block)

    with open(OUTPUT_DEV, "w", encoding="utf-8") as out:
        out.write(html)


def main():
    build_embedded()
    build_dev()
    print("Built " + OUTPUT_EMBEDDED + " and " + OUTPUT_DEV)
    print("JS files: " + str(len(js_files)) + " | CSS files: " + str(len(css_files)) + " | WASM files: " + str(len(wasm_files)))
    for rel, _ in js_files:
        print("  JS:", rel)
    for rel, _ in css_files:
        print("  CSS:", rel)
    for rel, _ in wasm_files:
        print("  WASM:", rel)


if __name__ == "__main__":
    main()
