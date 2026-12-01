#!/usr/bin/env python3
"""Ordena alfabeticamente las claves (filas) de src/lang/lang.tsv."""

import os
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
except Exception:
    pass

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
TSV_PATH = os.path.join(SCRIPT_DIR, "lang.tsv")

METADATA_KEYS = {"data1", "00-1", "data2", "00-2", "data3", "00-3"}


def read_rows(path=TSV_PATH):
    with open(path, "r", encoding="utf-8") as f:
        return [line.rstrip("\n").split("\t") for line in f if line.strip() != ""]


def write_rows(rows, path=TSV_PATH):
    with open(path, "w", encoding="utf-8", newline="") as f:
        for row in rows:
            f.write("\t".join(row) + "\n")


def main():
    rows = read_rows()
    metadata = []
    seen_meta = set()
    data = []
    for row in rows:
        if row and row[0] in METADATA_KEYS and row[0] not in seen_meta:
            seen_meta.add(row[0])
            metadata.append(row)
        else:
            data.append(row)
    data.sort(key=lambda r: r[0] if r else "")
    write_rows(metadata + data)
    print(f"Ordenado: {TSV_PATH}")


if __name__ == "__main__":
    main()
