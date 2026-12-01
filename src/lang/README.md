# lang

Recursos de idioma del Editor3DD.

## Estructura

- `lang.tsv`: tabla de traducciones en formato TSV (tab-separated values).
  - Fila `data1`: codigos de idioma (ESP, ENG, العربية).
  - Fila `data2`: nombres de idioma.
  - Fila `data3`: direccion de lectura (1=se lee de izquierda a derecha/LTR, 0=se lee de derecha a izquierda/RTL).
  - Filas restantes: claves de texto y sus traducciones por idioma.

## Scripts

- `render_lang.py`: genera `lang.js` desde `lang.tsv`.
  - `python render_lang.py`
- `manipular.py`: manipula `lang.tsv` y puede regenerar `lang.js`.
- `getStr_lang.js`: define `getStr_lang(key)`, que devuelve el texto para la key segun el idioma activo. También se expone como `lang.getStr_lang` y `window.getStr_lang`.

### Comandos de manipular.py

- Estadisticas:
  - `python manipular.py stats`
- Diagnostico:
  - `python manipular.py check`
- Establecer una celda (columna de idioma 1-based; la columna 1 es la key):
  - `python manipular.py set --key "Tema-1" --col 2 --value "Light"`
- Añadir key:
  - `python manipular.py add-key "Tema-3" "Claro3" "Light3" "فاتح3"`
  - o `python manipular.py add-key "Tema-3" --value "Claro3" --value "Light3" --value "فاتح3"`
- Añadir idioma:
  - `python manipular.py add-lang "FRA" "Français" --rtl 0`
- Eliminar key:
  - `python manipular.py remove-key "Tema-3"`
- Regenerar JS:
  - `python manipular.py render`

Notas:
- La columna 1 es la key; las siguientes columnas son idiomas.
- El idioma preferido por defecto es la columna 2 (Español).
- `lang.js` no debe editarse manualmente; regenerarlo con `render`.
- `lang.js` queda embebido por `BUILD.py` (es `.js` bajo `src`).
