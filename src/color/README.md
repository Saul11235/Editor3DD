# color

Recursos de color del Editor3DD para los dibujos del plano.

## Estructura

- `color.tsv`: tabla de colores por tema (oscuro/claro).
- `render_color.py`: genera `color.js` desde `color.tsv`.
- `manipular_color.py`: manipula `color.tsv` y regenera `color.js`.
- `getColor.js`: define `getColor(key)` segun el tema activo (`ModoOscuro` o `colorTheme`).
- `color.js`: no se edita manualmente.

## Temas

- Columna 1: oscuro.
- Columna 2: claro.

`getColor(key)` usa `Kernel.vars("colorTheme")` si existe; si no, usa `ModoOscuro`.
