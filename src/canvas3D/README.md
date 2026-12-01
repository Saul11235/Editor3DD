# canvas3D

Clase para vistas dinamicas 3D (canvas HTML5).

## Archivos

- `canvas3D.js`: implementacion de la clase `Canvas3D`.
- `README.md`: documentacion.
- `__tests__.js`: tests basicos.

## Capacidades

- Comandos internos (`registrarComando`, `ejecutarComando`).
- Capas/colores desde `src/color` (`getColor`).
- Elementos: puntos, lineas, poligonos (relleno/hatch), vectores, textos.
- Vistas ortogonal y perspectiva conica.
- Animacion por desplazamiento de coordenadas.
- Atajos de teclado y menu contextual (anticlick).
- Widgets apilables en esquinas/lados.
- Limite de etiquetas visibles.
- Prueba de cubo 3D.

## Ejemplo

```js
var container = document.createElement("div");
document.body.appendChild(container);
var canvas = new Canvas3D(container, { ancho: 200, alto: 150 });
var s = 1;
var verts = [[-s,-s,-s],[s,-s,-s],[s,s,-s],[-s,s,-s],[-s,-s,s],[s,-s,s],[s,s,s],[-s,s,s]];
var edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
edges.forEach(function (e) { canvas.agregarLinea(verts[e[0]], verts[e[1]], "#ffffff"); });
canvas.renderizar();
```
