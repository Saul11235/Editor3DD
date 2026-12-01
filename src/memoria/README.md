# memoria

Modulo para recuperar y escribir informacion en el navegador usando `localStorage`.

## Archivos

- `memoria.js`: implementacion del modulo `Memoria`.

## API

- `Memoria.get(key, defaultValue)`: recupera un valor (parseado como JSON) o `defaultValue`.
- `Memoria.set(key, value)`: guarda un valor (serializado como JSON).
- `Memoria.remove(key)`: elimina una key.
- `Memoria.has(key)`: indica si existe.
- `Memoria.clear()`: elimina todas las keys con prefijo `editor3dd:`.
- `Memoria.disponible()`: indica si `localStorage` esta disponible.

Las keys se guardan con prefijo `editor3dd:` para no colisionar con otras apps.
