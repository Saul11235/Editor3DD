# test_DOM

Automatizacion DOM con Playwright para Editor3DD.

## Archivos

- `RUN_test_DOM.py`: script principal.
- `instrucciones.json`: unico archivo de entrada con acciones ordenadas.
- `renders/render_001.png`, `render_002.png`, ...: capturas del viewport (una por accion `render`).
- `renders/dom_001.html`, `dom_002.html`, ...: DOM generado en body, sin scripts ni React (diagnostico).
- `logs.json`: trazabilidad y resultados de tests.
- `README.md`: documentacion de acciones.

## Acciones soportadas en instrucciones.json

- `wait`: espera en milisegundos.
  - Ejemplo: `{"action": "wait", "ms": 500}`
- `click`: click por coordenadas o selector.
  - Por coordenadas: `{"action": "click", "x": 10, "y": 20}`
  - Por selector: `{"action": "click", "selector": "#boton"}`
- `input`: escribe texto.
  - Con selector: `{"action": "input", "selector": "#campo", "text": "hola"}`
  - Sin selector: escribe en el elemento enfocado.
- `key`: pulsa una tecla.
  - Ejemplo: `{"action": "key", "key": "Enter"}`
- `hover`: mueve el mouse.
  - Por coordenadas: `{"action": "hover", "x": 10, "y": 20}`
  - Por selector: `{"action": "hover", "selector": "#elemento"}`
- `scroll`: desplaza la pagina.
  - Ejemplo: `{"action": "scroll", "dx": 0, "dy": 300}`
- `slide`: desliza el mouse de un punto a otro.
  - Ejemplo: `{"action": "slide", "x1": 10, "y1": 10, "x2": 80, "y2": 80, "steps": 8}`
- `swap`: intercambia el contenido de dos elementos.
  - Ejemplo: `{"action": "swap", "selector_a": "#a", "selector_b": "#b"}`
- `gesture`: simula gestos tactiles.
  - Tipos: `swipe_left`, `swipe_right`, `swipe_up`, `swipe_down`, `tap`.
  - Ejemplo: `{"action": "gesture", "type": "swipe_right", "x": 120, "y": 200}`
- `js`: ejecuta JavaScript en la consola del navegador.
  - Ejemplo: `{"action": "js", "code": "ejecutar_tests();"}`
- `render`: guarda captura PNG.
  - Ejemplo: `{"action": "render", "type": "png"}`
- `getDOM`: guarda el DOM HTML.
  - Ejemplo: `{"action": "getDOM", "type": "html"}`

## Configuracion general

- `url`: URL a abrir.
- `viewport`: tamaño del viewport (`width`, `height`).
- `delay_ms`: delay entre acciones.
- `steps`: lista ordenada de acciones.

## Ejecucion

```bash
python test_DOM/RUN_test_DOM.py
```

El script ejecuta `BUILD.py` con rutas absolutas, monta `Editor3DD.html` y guarda resultados en `test_DOM/logs.json` y artefactos en `test_DOM/renders/`.

Nota: `render.html` solo contiene los elementos generados en `body` (sin scripts ni React), es una herramienta de diagnostico.
