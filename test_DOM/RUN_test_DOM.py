import json
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE_DIR = Path(__file__).resolve().parent
REPO_DIR = BASE_DIR.parent
BUILD_SCRIPT = REPO_DIR / "BUILD.py"
ARTIFACTS_DIR = BASE_DIR / "artifacts"
RENDERS_DIR = BASE_DIR / "renders"
INSTRUCTIONS_FILE = BASE_DIR / "instrucciones.json"
LOG_FILE = BASE_DIR / "logs.json"
PORT = 8000
HTML_NAME = "Editor3DD.html"


def load_instructions():
    with INSTRUCTIONS_FILE.open("r", encoding="utf-8") as f:
        return json.load(f)


def ensure_dirs():
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    RENDERS_DIR.mkdir(parents=True, exist_ok=True)


def run_step(page, step, delay_ms, log, state):
    action = step.get("action")
    started = time.time()

    try:
        if action == "wait":
            ms = int(step.get("ms", delay_ms))
            page.wait_for_timeout(ms)

        elif action == "click":
            if "selector" in step:
                page.click(step["selector"])
            else:
                page.mouse.click(int(step["x"]), int(step["y"]))

        elif action == "input":
            text = step.get("text", "")
            if "selector" in step:
                page.fill(step["selector"], text)
            else:
                page.keyboard.type(text)

        elif action == "key":
            page.keyboard.press(step.get("key", ""))

        elif action == "hover":
            if "selector" in step:
                page.hover(step["selector"])
            else:
                page.mouse.move(int(step["x"]), int(step["y"]))

        elif action == "scroll":
            page.mouse.wheel(int(step.get("dx", 0)), int(step.get("dy", 0)))

        elif action == "slide":
            # Desliza el mouse desde un punto a otro (simula slide/drag).
            steps_count = int(step.get("steps", 10))
            x1 = int(step.get("x1", step.get("from_x", 0)))
            y1 = int(step.get("y1", step.get("from_y", 0)))
            x2 = int(step.get("x2", step.get("to_x", 0)))
            y2 = int(step.get("y2", step.get("to_y", 0)))
            page.mouse.move(x1, y1)
            page.mouse.down()
            for i in range(1, steps_count + 1):
                t = i / steps_count
                page.mouse.move(int(x1 + (x2 - x1) * t), int(y1 + (y2 - y1) * t))
                page.wait_for_timeout(10)
            page.mouse.up()

        elif action == "swap":
            # Intercambia el contenido de dos elementos.
            selector_a = step.get("selector_a", step.get("a"))
            selector_b = step.get("selector_b", step.get("b"))
            if not selector_a or not selector_b:
                raise ValueError("swap requiere selector_a y selector_b")
            page.evaluate(
                """(a, b) => {
                    const elA = document.querySelector(a);
                    const elB = document.querySelector(b);
                    if (!elA || !elB) return false;
                    const tmp = elA.innerHTML;
                    elA.innerHTML = elB.innerHTML;
                    elB.innerHTML = tmp;
                    return true;
                }""",
                selector_a,
                selector_b,
            )

        elif action == "gesture":
            gesture_type = step.get("type", "")
            if gesture_type == "swipe_left":
                x = int(step.get("x", 200))
                y = int(step.get("y", 200))
                page.mouse.move(x, y)
                page.mouse.down()
                for i in range(1, 11):
                    page.mouse.move(x - i * 20, y)
                    page.wait_for_timeout(10)
                page.mouse.up()
            elif gesture_type == "swipe_right":
                x = int(step.get("x", 200))
                y = int(step.get("y", 200))
                page.mouse.move(x, y)
                page.mouse.down()
                for i in range(1, 11):
                    page.mouse.move(x + i * 20, y)
                    page.wait_for_timeout(10)
                page.mouse.up()
            elif gesture_type == "swipe_up":
                x = int(step.get("x", 200))
                y = int(step.get("y", 200))
                page.mouse.move(x, y)
                page.mouse.down()
                for i in range(1, 11):
                    page.mouse.move(x, y - i * 20)
                    page.wait_for_timeout(10)
                page.mouse.up()
            elif gesture_type == "swipe_down":
                x = int(step.get("x", 200))
                y = int(step.get("y", 200))
                page.mouse.move(x, y)
                page.mouse.down()
                for i in range(1, 11):
                    page.mouse.move(x, y + i * 20)
                    page.wait_for_timeout(10)
                page.mouse.up()
            elif gesture_type == "tap":
                page.mouse.click(int(step.get("x", 0)), int(step.get("y", 0)))
            else:
                raise ValueError(f"Gesto no soportado: {gesture_type}")

        elif action == "js":
            code = step.get("code", "")
            if code.strip().startswith("return "):
                code = "(function(){ " + code + " })()"
            result = page.evaluate(code)
            log.append({"action": action, "result": result})

        elif action == "render":
            render_type = step.get("type", "png")
            if render_type == "png":
                state["render_count"] += 1
                render_path = RENDERS_DIR / f"render_{state['render_count']:03d}.png"
                page.screenshot(path=str(render_path), full_page=True)
                log.append({"action": action, "status": "ok", "file": str(render_path)})
            else:
                raise ValueError(f"Tipo de render no soportado: {render_type}")

        elif action == "getDOM":
            dom_type = step.get("type", "html")
            if dom_type == "html":
                state["dom_count"] += 1
                dom_path = RENDERS_DIR / f"dom_{state['dom_count']:03d}.html"
                # Solo los elementos generados en body, sin scripts ni React.
                body_html = page.evaluate(
                    "(() => { const c = document.body.cloneNode(true); c.querySelectorAll('script').forEach(s => s.remove()); return c.innerHTML; })()"
                )
                dom_path.write_text(body_html, encoding="utf-8")
                log.append({"action": action, "status": "ok", "file": str(dom_path)})
            else:
                raise ValueError(f"Tipo de DOM no soportado: {dom_type}")

        else:
            raise ValueError(f"Accion desconocida: {action}")

        elapsed = round((time.time() - started) * 1000, 2)
        if action not in ("js", "render", "getDOM"):
            log.append({"action": action, "status": "ok", "ms": elapsed})

    except Exception as exc:
        log.append({"action": action, "status": "error", "error": str(exc)})
        raise

    page.wait_for_timeout(delay_ms)


def main():
    ensure_dirs()

    # Ejecuta BUILD.py con ruta absoluta.
    subprocess.run([sys.executable, str(BUILD_SCRIPT)], cwd=str(REPO_DIR), check=True)

    instructions = load_instructions()
    url = instructions.get("url", f"http://localhost:{PORT}/{HTML_NAME}")
    viewport = instructions.get("viewport", {"width": 1280, "height": 720})
    delay_ms = int(instructions.get("delay_ms", 300))
    steps = instructions.get("steps", [])

    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(PORT)],
        cwd=str(REPO_DIR),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    console_messages = []
    step_log = []
    state = {"render_count": 0, "dom_count": 0}

    try:
        time.sleep(2)

        with sync_playwright() as p:
            browser = p.chromium.launch(channel="chrome", headless=True)
            page = browser.new_page(viewport=viewport)
            page.on("console", lambda msg: console_messages.append(f"[{msg.type}] {msg.text}"))

            page.goto(url, wait_until="networkidle")
            page.wait_for_timeout(1000)

            for index, step in enumerate(steps, start=1):
                print(f"[{index}/{len(steps)}] Ejecutando: {step.get('action')}")
                run_step(page, step, delay_ms, step_log, state)

            try:
                page.evaluate("ejecutar_tests();")
                page.wait_for_timeout(3000)
                fail_info = page.evaluate("test_fail();")
                info = page.evaluate("info_tests();")
                test_info_data = page.evaluate("test_info();")
            except Exception as exc:
                fail_info = {"error": str(exc)}
                info = {"error": str(exc)}
                test_info_data = []

            browser.close()

        result = {
            "url": url,
            "viewport": viewport,
            "steps": step_log,
            "console": console_messages[-50:],
            "test_fail": fail_info,
            "info_tests": info,
            "test_info_count": len(test_info_data) if isinstance(test_info_data, list) else test_info_data,
            "artifacts": {
                "renders_dir": str(RENDERS_DIR),
                "render_files": [str(p) for p in sorted(RENDERS_DIR.glob("render_*.png"))],
                "dom_files": [str(p) for p in sorted(RENDERS_DIR.glob("dom_*.html"))],
            },
        }

        with LOG_FILE.open("w", encoding="utf-8") as f:
            json.dump(result, f, ensure_ascii=False, indent=2)

        print("\n=== RESULTADO ===")
        print(json.dumps(result["test_fail"], ensure_ascii=False, indent=2))
        print("Artefactos:", result["artifacts"])
        print("Log:", LOG_FILE)

    finally:
        server.terminate()
        server.wait()


if __name__ == "__main__":
    main()
