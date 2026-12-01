# boton_entidad

Boton visual para representar entidades (nodos, elementos, cargas, apoyos).

## Archivos

- `boton_entidad.js`: implementacion de `BotonEntidad`.
- `README.md`: documentacion.

## Uso

```js
BotonEntidad("nodo", 1, { restringido: false });
BotonEntidad("elemento", 2);
BotonEntidad("carga", 3, { magnitud: 120 });
```

Colores obtenidos desde `src/color` (`getColor`).
