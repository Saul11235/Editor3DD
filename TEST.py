import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE_DIR = Path(__file__).resolve().parent
BUILD_SCRIPT = BASE_DIR / "BUILD.py"
PORT = 8000


def main():
    parser = argparse.ArgumentParser(description="Ejecuta los tests de Editor3DD en Chromium.")
    parser.add_argument("--dev", action="store_true", help="Usa Editor3DD_dev.html en lugar de Editor3DD.html")
    args = parser.parse_args()

    html_name = "Editor3DD_dev.html" if args.dev else "Editor3DD.html"
    html_file = BASE_DIR / html_name
    url = f"http://localhost:{PORT}/{html_name}"

    subprocess.run([sys.executable, str(BUILD_SCRIPT)], cwd=str(BASE_DIR), check=True)

    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(PORT)],
        cwd=str(BASE_DIR),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    try:
        time.sleep(2)

        with sync_playwright() as p:
            browser = p.chromium.launch(channel="chrome", headless=True)
            console_messages = []
            page_errors = []
            page = browser.new_page()
            page.on("console", lambda msg: console_messages.append(
                f"[{msg.type}] {msg.text}  ({msg.location.get('url', '')}:{msg.location.get('lineNumber', '')})"
            ))
            page.on("pageerror", lambda err: page_errors.append(str(err)))
            page.goto(url, wait_until="networkidle")
            page.wait_for_timeout(2000)

            page.evaluate("ejecutar_tests();")
            page.wait_for_timeout(3000)

            fail_info = page.evaluate("test_fail();")
            info = page.evaluate("info_tests();")
            test_info_data = page.evaluate("test_info();")

            print("=== RESULTADOS TESTS ===")
            print("HTML:", html_name)
            print("test_fail:", fail_info)
            print("info_tests:", info)
            print("test_info (cantidad):", len(test_info_data) if isinstance(test_info_data, list) else test_info_data)

            if page_errors:
                print("\n=== ERRORES DE PAGINA ===")
                for err in page_errors:
                    print(err)

            print("\n=== CONSOLA (ultimas 40 lineas) ===")
            for msg in console_messages[-40:]:
                print(msg)

            browser.close()
    finally:
        server.terminate()
        server.wait()


if __name__ == "__main__":
    main()
