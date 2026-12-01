# rich_span

Componente React que renderiza una serie de keys o literales.

## Uso

```js
RichSpan([
  "cerrar",
  { key: "extra-comandos", bold: true },
  { text: "Texto literal", className: "has-text-link" },
  { key: "extra-variables", href: "https://example.com" },
  { key: "extra-tests", command: "COMANDO-EJEMPLO", bold: true },
]);
```

## Archivos

- `rich_span.js`: implementacion del componente.
- `README.md`: esta documentacion.
