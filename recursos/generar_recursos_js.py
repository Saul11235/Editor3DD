#!/usr/bin/env python3
"""Genera src/recursos/recursos.js a partir de recursos/js, recursos/svg y recursos/3dd."""

import argparse
import json
import os
import re
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
except Exception:
    pass

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_OUT = os.path.join(SCRIPT_DIR, "..", "src", "recursos", "recursos.js")

FOLDERS = {
    "js": (".js", "recursos_js"),
    "svg": (".svg", "recursos_svg"),
    "3dd": (".3dd", "recursos_3dd"),
}


def minify_svg(text):
    text = text.strip()
    text = re.sub(r"\s+", " ", text)
    return text


def read_folder(folder, extension):
    base = os.path.join(SCRIPT_DIR, folder)
    result = {}
    if not os.path.isdir(base):
        return result
    for name in sorted(os.listdir(base)):
        path = os.path.join(base, name)
        if not os.path.isfile(path):
            continue
        if not name.lower().endswith(extension):
            continue
        with open(path, "r", encoding="utf-8") as fh:
            content = fh.read()
        if extension == ".svg":
            content = minify_svg(content)
        result[name] = content
    return result


def render(out_path=DEFAULT_OUT):
    data = {}
    for folder, (extension, variable) in FOLDERS.items():
        data[variable] = read_folder(folder, extension)

    lines = [
        "// NO MANIPULAR DIRECTAMENTE",
        "// ESTE ARCHIVO SE GENERA CON generar_recursos_js.py",
    ]
    for folder, (extension, variable) in FOLDERS.items():
        lines.append("const " + variable + " = " + json.dumps(data[variable], ensure_ascii=False, separators=(",", ":")) + ";")

    out_path = os.path.abspath(out_path)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as out:
        out.write("\n".join(lines) + "\n")
    return out_path


def main():
    parser = argparse.ArgumentParser(description="Genera recursos.js desde recursos/js, svg y 3dd")
    parser.add_argument("--out", default=DEFAULT_OUT, help="Ruta de salida JS")
    args = parser.parse_args()
    print(render(args.out))


if __name__ == "__main__":
    main()
