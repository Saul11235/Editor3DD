// Boton de entidad para tablas y vistas.

function BotonEntidad() {
  var tipo = "nodo";
  var numero = 1;
  var opciones = {};
  if (typeof arguments[0] === "string") {
    tipo = arguments[0];
    if (typeof arguments[1] !== "undefined") numero = arguments[1];
    if (arguments[2] && typeof arguments[2] === "object") opciones = arguments[2];
  } else if (arguments[0] && typeof arguments[0] === "object") {
    var props = arguments[0];
    tipo = props.tipo || props.type || tipo;
    numero = (typeof props.numero !== "undefined") ? props.numero : (typeof props.id !== "undefined" ? props.id : numero);
    opciones = props;
  }

  tipo = String(tipo).toLowerCase();
  var id = (typeof opciones.id !== "undefined") ? opciones.id : numero;
  var etiqueta = (typeof opciones.etiqueta === "string") ? opciones.etiqueta : (tipo.charAt(0).toUpperCase() + String(numero));
  var restringido = (opciones.restringido === true);
  var magnitud = (typeof opciones.magnitud === "number") ? opciones.magnitud : null;
  var color = opciones.color || null;
  if (!color && typeof getColor === "function") {
    if (tipo === "nodo") color = getColor("nodo");
    else if (tipo === "elemento") color = getColor("elemento");
    else if (tipo === "carga") color = getColor("carga");
    else if (tipo === "apoyo" || tipo === "restriccion") color = getColor("apoyo");
    else color = getColor("elemento");
  }
  if (!color) color = "#94a3b8";

  var onClick = (typeof opciones.onClick === "function") ? opciones.onClick : null;

  function icono() {
    if (tipo === "nodo") {
      if (restringido) {
        return React.createElement("svg", { width: 16, height: 16, viewBox: "0 0 16 16" },
          React.createElement("circle", { cx: 8, cy: 8, r: 6, fill: color, stroke: color, strokeWidth: 1 }),
          React.createElement("line", { x1: 4, y1: 4, x2: 12, y2: 12, stroke: "#fff", strokeWidth: 1.5 }),
          React.createElement("line", { x1: 12, y1: 4, x2: 4, y2: 12, stroke: "#fff", strokeWidth: 1.5 })
        );
      }
      return React.createElement("svg", { width: 16, height: 16, viewBox: "0 0 16 16" },
        React.createElement("circle", { cx: 8, cy: 8, r: 6, fill: "none", stroke: color, strokeWidth: 2 })
      );
    }
    if (tipo === "elemento") {
      return React.createElement("svg", { width: 20, height: 12, viewBox: "0 0 20 12" },
        React.createElement("line", { x1: 2, y1: 6, x2: 18, y2: 6, stroke: color, strokeWidth: 2, strokeLinecap: "round" })
      );
    }
    if (tipo === "carga") {
      var len = (typeof magnitud === "number") ? Math.max(8, Math.min(24, Math.abs(magnitud))) : 16;
      return React.createElement("svg", { width: 24, height: 16, viewBox: "0 0 24 16" },
        React.createElement("line", { x1: 2, y1: 8, x2: 2 + len, y2: 8, stroke: color, strokeWidth: 2, strokeLinecap: "round" }),
        React.createElement("polygon", { points: (2 + len) + ",8 " + (2 + len - 4) + ",5 " + (2 + len - 4) + ",11", fill: color })
      );
    }
    if (tipo === "apoyo" || tipo === "restriccion") {
      return React.createElement("svg", { width: 16, height: 16, viewBox: "0 0 16 16" },
        React.createElement("polygon", { points: "8,2 14,14 2,14", fill: "none", stroke: color, strokeWidth: 2 })
      );
    }
    return React.createElement("svg", { width: 16, height: 16, viewBox: "0 0 16 16" },
      React.createElement("rect", { x: 3, y: 3, width: 10, height: 10, fill: "none", stroke: color, strokeWidth: 2 })
    );
  }

  var className = "button is-small" + (opciones.className ? " " + opciones.className : "");
  var children = [icono(), React.createElement("span", { style: { marginLeft: "0.35rem" } }, etiqueta)];

  return React.createElement("button", {
    type: "button",
    className: className,
    style: Object.assign({ display: "inline-flex", alignItems: "center", padding: "0.2rem 0.4rem" }, opciones.style || {}),
    onClick: onClick,
    "aria-label": etiqueta
  }, children);
}

if (typeof window !== "undefined") {
  window.BotonEntidad = BotonEntidad;
  window["boton-entidad"] = BotonEntidad;
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = BotonEntidad;
}
