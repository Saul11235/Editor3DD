#!/usr/bin/env python3
"""Manipula src/lang/color.tsv y puede regenerar lang.js."""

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
TSV_PATH = os.path.join(SCRIPT_DIR, "color.tsv")

sys.path.insert(0, SCRIPT_DIR)
import render_color


def read_rows(path=TSV_PATH):
    with open(path, "r", encoding="utf-8") as f:
        return [line.rstrip("\n").split("\t") for line in f if line.strip() != ""]


def write_rows(rows, path=TSV_PATH):
    with open(path, "w", encoding="utf-8", newline="") as f:
        for row in rows:
            f.write("\t".join(row) + "\n")


METADATA_KEYS = {"data1", "00-1", "data2", "00-2", "data3", "00-3"}


def _metadata_row(rows, keys):
    for row in rows:
        if row and row[0] in keys:
            return row
    return None


def meta(rows):
    codes_row = _metadata_row(rows, {"data1", "00-1"})
    names_row = _metadata_row(rows, {"data2", "00-2"})
    rtl_row = _metadata_row(rows, {"data3", "00-3"})
    if codes_row is None:
        codes_row = rows[0] if rows else []
    if names_row is None:
        names_row = rows[1] if len(rows) > 1 else []
    if rtl_row is None:
        rtl_row = rows[2] if len(rows) > 2 else []
    codes = codes_row[1:]
    names = names_row[1:]
    rtl = rtl_row[1:]
    return codes, names, rtl


def language_count(rows):
    codes, _, _ = meta(rows)
    return len(codes)


def data_rows(rows):
    return [r for r in rows if r]


def cmd_stats(args):
    rows = read_rows()
    codes, names, rtl = meta(rows)
    n = len(codes)
    keys = data_rows(rows)
    total_cells = 0
    blank_total = 0
    blank_by_lang = [0] * n
    missing_keys = []
    for row in keys:
        key = row[0]
        values = row[1:]
        if len(values) < n and key not in missing_keys:
            missing_keys.append(key)
        for i in range(n):
            value = values[i].strip() if i < len(values) else ""
            total_cells += 1
            if value == "":
                blank_total += 1
                blank_by_lang[i] += 1
                if key not in missing_keys:
                    missing_keys.append(key)
    result = {
        "languages": n,
        "language_codes": codes,
        "language_names": names,
        "preferred_language": names[0] if names else None,
        "preferred_column": 2,
        "words (keys)": len(keys),
        "total_cells": total_cells,
        "blank_cells": blank_total,
        "languages_with_blanks": [
            {"code": codes[i], "name": names[i], "blanks": blank_by_lang[i]}
            for i in range(n)
            if blank_by_lang[i] > 0
        ],
        "keys_with_missing_words": missing_keys,
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))


def cmd_check(args):
    rows = read_rows()
    codes, names, rtl = meta(rows)
    n = len(codes)
    keys = data_rows(rows)
    issues = []

    seen = set()
    duplicates = []
    for row in keys:
        if row[0] in seen:
            duplicates.append(row[0])
        seen.add(row[0])
    if duplicates:
        issues.append({"type": "duplicate_keys", "keys": duplicates})

    mismatches = []
    for row in keys:
        if len(row) != n + 1:
            mismatches.append({"key": row[0] if row else "<empty>", "columns": len(row), "expected": n + 1})
    if mismatches:
        issues.append({"type": "column_count_mismatch", "rows": mismatches})

    missing_keys = []
    blank_by_lang = [0] * n
    for row in keys:
        key = row[0]
        values = row[1:]
        missing = False
        for i in range(n):
            value = values[i].strip() if i < len(values) else ""
            if value == "":
                missing = True
                blank_by_lang[i] += 1
        if missing or len(values) < n:
            missing_keys.append(key)
    if missing_keys:
        issues.append({"type": "keys_with_missing_words", "keys": missing_keys})
    langs_with_blanks = [
        {"code": codes[i], "name": names[i], "blanks": blank_by_lang[i]}
        for i in range(n)
        if blank_by_lang[i] > 0
    ]
    if langs_with_blanks:
        issues.append({"type": "languages_with_blanks", "languages": langs_with_blanks})

    print(json.dumps({"ok": len(issues) == 0, "issues": issues}, ensure_ascii=False, indent=2))


def cmd_set(args):
    rows = read_rows()
    n = language_count(rows)
    if args.col < 1 or args.col > n:
        raise SystemExit(f"--col debe estar entre 1 y {n}")
    target = None
    for row in data_rows(rows):
      if row and row[0] == args.key:
        target = row
        break
    if target is None:
        target = [args.key] + [""] * n
        rows.append(target)
    while len(target) < n + 1:
        target.append("")
    target[args.col] = args.value
    write_rows(rows)
    print(f"OK: '{args.key}' columna {args.col} = '{args.value}'")


def cmd_add_key(args):
    rows = read_rows()
    n = language_count(rows)
    for row in data_rows(rows):
      if row and row[0] == args.key:
        raise SystemExit(f"La key ya existe: {args.key}")
    values = list(args.values or [])
    if getattr(args, "value", None):
        values.extend(args.value)
    if getattr(args, "values_str", None):
        values.extend([v for v in args.values_str.split(",")])
    while len(values) < n:
        values.append("")
    values = values[:n]
    rows.append([args.key] + values)
    write_rows(rows)
    print(f"OK: key añadida '{args.key}'")


def cmd_add_lang(args):
    rows = read_rows()
    codes, names, rtl = meta(rows)
    if args.code in codes:
        raise SystemExit(f"El idioma ya existe: {args.code}")
    rtl_value = "1" if args.rtl else "0"
    rows[0].append(args.code)
    rows[1].append(args.name)
    rows[2].append(rtl_value)
    for row in data_rows(rows):
      row.append("")
    write_rows(rows)
    print(f"OK: idioma añadido '{args.code}' ({args.name})")


def cmd_remove_key(args):
    if args.key in METADATA_KEYS:
        raise SystemExit(f"No se puede eliminar una key de metadatos: {args.key}")
    rows = read_rows()
    data = [r for r in data_rows(rows) if not (r and r[0] == args.key)]
    seen_meta = set()
    metadata = []
    for r in rows:
        if r and r[0] in METADATA_KEYS and r[0] not in seen_meta:
            seen_meta.add(r[0])
            metadata.append(r)
    new_rows = metadata + data
    if len(new_rows) == len(rows):
        raise SystemExit(f"Key no encontrada: {args.key}")
    write_rows(new_rows)
    print(f"OK: key eliminada '{args.key}'")


def cmd_render(args):
    out = render_color.render()
    print(f"Renderizado: {out}")


def build_parser():
    parser = argparse.ArgumentParser(description="Manipula color.tsv")
    sub = parser.add_subparsers(dest="command", required=True)

    p = sub.add_parser("stats", help="Muestra estadisticas de idiomas y palabras")
    p.set_defaults(func=cmd_stats)

    p = sub.add_parser("check", help="Detecta problemas en color.tsv")
    p.set_defaults(func=cmd_check)

    p = sub.add_parser("set", help="Establece el valor de una key en una columna de idioma")
    p.add_argument("--key", required=True, help="Key a modificar")
    p.add_argument("--col", type=int, required=True, help="Columna de idioma (1-based)")
    p.add_argument("--value", dest="value", required=True, help="Nuevo valor")
    p.set_defaults(func=cmd_set)

    p = sub.add_parser("add-key", help="Añade una nueva key")
    p.add_argument("key", help="Nombre de la key")
    p.add_argument("values", nargs="*", help="Valores por idioma (posicionales)")
    p.add_argument("--value", action="append", dest="value", help="Valor por idioma (repetible)")
    p.add_argument("--values", dest="values_str", help="Valores separados por coma")
    p.set_defaults(func=cmd_add_key)

    p = sub.add_parser("add-lang", help="Añade un nuevo idioma")
    p.add_argument("code", help="Codigo del idioma")
    p.add_argument("name", help="Nombre del idioma")
    p.add_argument("--rtl", type=int, choices=[0, 1], default=0, help="1=RTL, 0=LTR")
    p.set_defaults(func=cmd_add_lang)

    p = sub.add_parser("remove-key", help="Elimina una key")
    p.add_argument("key", help="Key a eliminar")
    p.set_defaults(func=cmd_remove_key)

    p = sub.add_parser("render", help="Regenera lang.js desde color.tsv")
    p.set_defaults(func=cmd_render)

    return parser


def main():
    parser = build_parser()
    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
