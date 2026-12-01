# src

Codigo fuente del Editor3DD.

## Modulos

- `app.js`: punto de entrada; ejecuta `first_run()`.
- `canvas3D/`: clase para vistas dinamicas 3D (canvas HTML5).
- `color/`: recursos de color para dibujos del plano (temas oscuro/claro).
- `comandos/`: comandos registrados en el Kernel.
- `estructura/`: modelo Frame3DD (CRUD, seleccion, parseo/serializacion, ejecucion WASM).
- `first_run/`: inicializacion del programa.
- `getStr/`: wrapper de `getStr` que respeta `get_str`.
- `gui_acciones/`: acciones de interfaz y vistas.
- `gui_maker/`: utilidades para crear widgets React.
- `gui_widgets/`: widgets React.
- `kernel/`: kernel (variables y comandos).
- `lang/`: recursos de idioma.
- `memoria/`: modulo para recuperar/escribir informacion en el navegador (localStorage).
- `recursos/`: recursos generados (JS, SVG, 3DD).
- `tests/`: sistema de tests.
- `vendor/`: dependencias minificadas (React, Bulma, Frame3DD, sql.js).
- `version/`: version de la aplicacion.
- `widget_ver.js`: widget de version.

## Notas

- `custom-bulma.css` fue eliminado; los estilos se manejan con Bulma y estilos inline.
- `gui_recursos/` fue eliminado; los recursos se generan en `recursos/`.
- `prueba_tests.js` y `demo.html` fueron eliminados.

Ver README.md en cada carpeta para mas detalle.
