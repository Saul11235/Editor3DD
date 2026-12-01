# Editor3DD

Editor 3D web (HTML/CSS/JS) con kernel de variables y comandos, interfaz React sobre Bulma, soporte multilingue (ESP/ENG/Arabic RTL) y modulos de analisis estructural (Frame3DD) y SQL (sql.js).

## Estructura

- `src/`: codigo fuente.
- `base_html/`: plantilla y CSS final para builds embebidos.
- `recursos/`: recursos fuente (SVG, JS, modelos `.3dd`) y scripts de generacion.
- `test_DOM/`: automatizacion DOM con Playwright.
- `BUILD.py`: genera `Editor3DD.html` y `Editor3DD_dev.html`.
- `BUILD_MIN.py`: genera `Editor3DD.html` minificado.
- `TEST.py`: ejecuta tests en Chromium (`--dev` para modo dev).
- `index.html`: landing page.
- `LICENSE`: GNU AGPL v3.

## Build

```bash
python BUILD.py
python BUILD_MIN.py
```

## Tests

```bash
python TEST.py
python TEST.py --dev
```

## Desarrollo

Abrir `Editor3DD_dev.html` o servir la raiz con un servidor HTTP.
