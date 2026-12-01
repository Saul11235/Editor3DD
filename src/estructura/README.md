# estructura

Modulo para crear, editar, serializar y ejecutar modelos Frame3DD.

## Archivos

- `estructura.js`: implementacion del modelo, CRUD, seleccion, cascada, parseo/serializacion y ejecucion Frame3DD.
- `sql.js`: wrapper legible de `initSqlJs` (usa `vendor/sql.js`).
- `README.md`: documentacion.
- `__tests__.js`: tests.

## Capacidades

- Crear modelos con nodos, reacciones, elementos, cargas, analisis dinamico, masas, condensacion y animacion.
- Generar codigo `.3dd` y leer codigo `.3dd`.
- Eliminar nodos/elementos/cargas con cascada y renumeracion.
- Seleccion por modo: nodos, elementos o cargas; consulta de seleccionados.
- Ejecutar Frame3DD en navegador y obtener salida cruda + parseo basico.

## Ejemplo

```js
var m = crearModelo("Ejemplo", "N,mm,ton");
var n1 = agregarNodo(m, 0, 0, 0, 0);
var n2 = agregarNodo(m, 100, 0, 0, 0);
agregarElemento(m, n1, n2, { Ax: 10, Asy: 1, Asz: 1, Jx: 1, Iy: 1, Iz: 1, E: 29000, G: 11500 });
var codigo = modeloACodigo3dd(m);
var modelo2 = codigo3ddAModelo(codigo);
```
