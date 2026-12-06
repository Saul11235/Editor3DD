# unidades

Modulo de conversion de unidades.

Funciones globales:
- `get_dimensiones()` -> lista de dimensiones.
- `get_unidades(dimension)` -> lista de unidades de esa dimension.
- `get_dimension(unidad)` -> dimension de una unidad.
- `convertir(valor, de, a)` -> conversion (soporta temperaturas no lineales).

## Ejemplo

```js
get_unidades("longitud"); // ["m","mm","cm",...]
convertir(3, "m", "mm"); // 3000
convertir(0, "C", "F"); // 32
```