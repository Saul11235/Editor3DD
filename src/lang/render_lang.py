"""Renderiza src/lang/lang.tsv en src/lang/lang.js."""

import argparse
import json
import os
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
except Exception:
    pass

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_TSV = os.path.join(SCRIPT_DIR, "lang.tsv")
DEFAULT_JS = os.path.join(SCRIPT_DIR, "lang.js")

METADATA_KEYS = {"data1", "data2", "data3"}


def read_rows(path):
    with open(path, "r", encoding="utf-8") as f:
        return [line.rstrip("\n").split("\t") for line in f if line.strip() != ""]


def metadata_rows(rows):
    codes_row = None
    names_row = None
    rtl_row = None
    for row in rows:
        if not row:
            continue
        key = row[0]
        if key in ("data1", "00-1"):
            codes_row = row
        elif key in ("data2", "00-2"):
            names_row = row
        elif key in ("data3", "00-3"):
            rtl_row = row
    if codes_row is None:
        codes_row = rows[0] if rows else []
    if names_row is None:
        names_row = rows[1] if len(rows) > 1 else []
    if rtl_row is None:
        rtl_row = rows[2] if len(rows) > 2 else []
    return codes_row, names_row, rtl_row


def data_rows(rows):
    return [row for row in rows if row]


def parse(rows):
    if len(rows) < 3:
        raise ValueError("lang.tsv debe tener al menos 3 filas de metadatos")
    codes_row, names_row, rtl_row = metadata_rows(rows)
    codes = codes_row[1:]
    names = names_row[1:]
    rtl = []
    for value in rtl_row[1:]:
        value = value.strip()
        rtl.append(int(value) if value in ("0", "1") else 0)
    if not (len(codes) == len(names) == len(rtl)):
        raise ValueError("Los metadatos de idioma tienen distinto numero de columnas")
    n = len(codes)
    entries = {}
    for row in data_rows(rows):
        key = row[0]
        values = row[1:]
        while len(values) < n:
            values.append("")
        values = values[:n]
        entries[key] = values
    return codes, names, rtl, entries


def render(tsv_path=DEFAULT_TSV, js_path=DEFAULT_JS):
    rows = read_rows(tsv_path)
    codes, names, rtl, entries = parse(rows)
    data = {
        "meta": {
            "codes": codes,
            "names": names,
            "rtl": rtl,
            "preferred": 0,
        },
        "entries": entries,
    }
    content = "// NO MANIPULAR DIRECTAMENTE, USAR LOS SCRIPTS\n"
    content += "const lang = " + json.dumps(data, ensure_ascii=False) + ";\n"
    with open(js_path, "w", encoding="utf-8") as f:
        f.write(content)
    return js_path


def main():
    parser = argparse.ArgumentParser(description="Renderiza lang.tsv a lang.js")
    parser.add_argument("--tsv", default=DEFAULT_TSV, help="Ruta al archivo TSV")
    parser.add_argument("--out", default=DEFAULT_JS, help="Ruta de salida JS")
    args = parser.parse_args()
    print(render(args.tsv, args.out))


if __name__ == "__main__":
    main()
